const axios = require('axios');
const AIInteractionLog = require('../models/AIInteractionLog');

class AIService {
  constructor() {
    this.provider = process.env.AI_PROVIDER || 'gemini'; // 'gemini', 'openai', or 'heuristic'
    this.geminiApiKey = process.env.GEMINI_API_KEY || '';
    this.openaiApiKey = process.env.OPENAI_API_KEY || '';
    this.model = process.env.AI_MODEL || 'gemini-1.5-flash';
  }

  getProviderStatus() {
    const hasGemini = Boolean(this.geminiApiKey);
    const hasOpenAI = Boolean(this.openaiApiKey);
    const activeProvider = hasGemini ? 'Google Gemini API' : (hasOpenAI ? 'OpenAI API' : 'Intelligent Heuristic / Rule-based NLP');

    return {
      activeProvider,
      isLiveLLM: hasGemini || hasOpenAI,
      hasGemini,
      hasOpenAI,
      configuredModel: this.model,
      guidance: (!hasGemini && !hasOpenAI)
        ? 'Running in explainable local heuristic mode. Set GEMINI_API_KEY or OPENAI_API_KEY in server/.env for live cloud generative AI.'
        : 'Live AI API connected and active.',
    };
  }

  /**
   * Log AI interaction for auditing and analytics
   */
  async logInteraction(userId, role, type, prompt, response, latencyMs, providerName) {
    try {
      if (userId) {
        await AIInteractionLog.create({
          user: userId,
          role,
          type,
          prompt,
          response,
          provider: providerName,
          latencyMs,
        });
      }
    } catch (err) {
      console.error('Failed to log AI interaction:', err.message);
    }
  }

  /**
   * Call Google Gemini API
   */
  async callGemini(systemPrompt, userPrompt) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.geminiApiKey}`;
    const payload = {
      contents: [
        {
          role: 'user',
          parts: [{ text: `${systemPrompt}\n\nTask:\n${userPrompt}` }],
        },
      ],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 1024,
      },
    };

    const res = await axios.post(url, payload, { timeout: 15000 });
    return res.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  /**
   * Call OpenAI API
   */
  async callOpenAI(systemPrompt, userPrompt) {
    const url = 'https://api.openai.com/v1/chat/completions';
    const payload = {
      model: this.model || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.3,
      max_tokens: 1024,
    };

    const res = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${this.openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });

    return res.data?.choices?.[0]?.message?.content || '';
  }

  /**
   * Execute prompt with fallback cascade
   */
  async executePrompt(systemPrompt, userPrompt, fallbackFn) {
    const start = Date.now();
    let providerUsed = 'heuristic';

    if (this.geminiApiKey) {
      try {
        const text = await this.callGemini(systemPrompt, userPrompt);
        return { text, latencyMs: Date.now() - start, provider: 'gemini' };
      } catch (err) {
        console.warn('Gemini API call failed, falling back to heuristic engine:', err.message);
      }
    } else if (this.openaiApiKey) {
      try {
        const text = await this.callOpenAI(systemPrompt, userPrompt);
        return { text, latencyMs: Date.now() - start, provider: 'openai' };
      } catch (err) {
        console.warn('OpenAI API call failed, falling back to heuristic engine:', err.message);
      }
    }

    const text = fallbackFn();
    return { text, latencyMs: Date.now() - start, provider: 'heuristic' };
  }

  /**
   * Feature 2: Explainable Recommendation Generation
   */
  async generateMatchExplanation({ volunteerName, opportunityTitle, compatibilityScore, breakdown, matchedSkills, missingSkills, category }) {
    const systemPrompt = `You are an AI Volunteer Coordination Assistant for VolunteerMatch AI.
Your role is to explain transparently why a volunteer was matched with an opportunity.
CRITICAL RULES:
1. Ground your explanation STRICTLY on the provided deterministic scores and matching parameters.
2. DO NOT invent or fabricate match percentages or imaginary qualifications.
3. Be professional, supportive, and highlight both strong alignments and areas for growth.`;

    const userPrompt = `Volunteer Name: ${volunteerName}
Opportunity Title: ${opportunityTitle}
Category: ${category}
Calculated Compatibility Score: ${compatibilityScore}/100
Breakdown:
- Skills Score (30% weight): ${breakdown.skillsScore}/100 (Matched: ${matchedSkills.join(', ') || 'None'}; Missing: ${missingSkills.join(', ') || 'None'})
- Interest Score (20% weight): ${breakdown.interestScore}/100
- Availability Score (15% weight): ${breakdown.availabilityScore}/100
- Experience Score (10% weight): ${breakdown.experienceScore}/100
- Location Score (10% weight): ${breakdown.locationScore}/100
- Working Mode Score (10% weight): ${breakdown.workingModeScore}/100

Generate a concise 2-3 sentence personalized explanation explaining this match.`;

    const fallback = () => {
      const skillsStr = matchedSkills.length > 0 ? `possesses key capabilities in ${matchedSkills.slice(0, 3).join(', ')}` : 'demonstrates strong civic interest';
      const missingStr = missingSkills.length > 0 ? ` While there are development opportunities in ${missingSkills.slice(0, 2).join(', ')}, ` : ' ';
      return `${volunteerName} is a ${compatibilityScore}% match for '${opportunityTitle}' because they ${skillsStr} with well-aligned scheduling.${missingStr}This role offers a meaningful opportunity to contribute to ${category}.`;
    };

    const result = await this.executePrompt(systemPrompt, userPrompt, fallback);
    return result.text;
  }

  /**
   * Feature 3: Conversational Volunteer Assistant
   */
  async chatVolunteerAssistant(volunteer, query, contextOpportunities = []) {
    const systemPrompt = `You are the VolunteerMatch AI Personal Volunteer Assistant.
Help volunteers discover suitable community service opportunities, understand required skills, identify learning paths, and optimize their volunteering schedule.
Always be encouraging, articulate, and actionable. Keep your answer within 3 paragraphs.`;

    const oppSummaries = contextOpportunities.slice(0, 5).map(o => 
      `- ${o.title} (${o.category}, Mode: ${o.workingMode}, Required: ${(o.requiredSkills || []).join(', ')})`
    ).join('\n');

    const userPrompt = `Volunteer Details:
Name: ${volunteer.name}
Current Skills: ${(volunteer.skills || []).map(s => s.name).join(', ') || 'None provided'}
Interests: ${(volunteer.interests || []).join(', ') || 'General volunteering'}
Availability: ${(volunteer.availability || []).map(a => `${a.day} (${a.slots.join('/')})`).join(', ') || 'Flexible'}

Available Recommended Opportunities in System:
${oppSummaries || 'No specific active opportunities passed.'}

Volunteer's Question:
"${query}"`;

    const fallback = () => {
      const qLower = query.toLowerCase();
      if (qLower.includes('teach') || qLower.includes('student') || qLower.includes('educat')) {
        return `Hello ${volunteer.name || 'there'}! Based on your interest in education and mentoring, you would be a great fit for tutoring or digital literacy initiatives. Check out opportunities in the Education category where your communication and technical skills can directly help students learn. You can apply directly through your dashboard with 1 click!`;
      }
      if (qLower.includes('environment') || qLower.includes('clean') || qLower.includes('tree')) {
        return `Hello ${volunteer.name || 'there'}! For environmental and conservation work, we regularly feature weekend tree-planting drives, waste management awareness, and beach cleanups. These opportunities usually require weekend morning availability and offer hands-on community engagement.`;
      }
      return `Hello ${volunteer.name || 'there'}! VolunteerMatch AI is here to help you find impactful roles. Based on your current profile with skills in ${(volunteer.skills || []).map(s => s.name).slice(0, 3).join(', ') || 'various areas'}, you can explore active opportunities on your dashboard. Use the filter bar to select your preferred mode (Remote/On-site) and check your personalized AI Compatibility Score before applying!`;
    };

    const result = await this.executePrompt(systemPrompt, userPrompt, fallback);
    return { response: result.text, provider: result.provider };
  }

  /**
   * Feature 4: Conversational NGO Assistant
   */
  async chatNGOAssistant(organization, query, contextVolunteers = []) {
    const systemPrompt = `You are the VolunteerMatch AI NGO Operations Assistant.
Help NGO coordinators write professional opportunity descriptions, craft interview questions, identify volunteer skill shortages, and allocate volunteer resources effectively.`;

    const volSummaries = contextVolunteers.slice(0, 5).map(v => 
      `- ${v.name} (Skills: ${(v.skills || []).map(s => s.name).join(', ')}, Exp: ${v.experienceYears || 0} yrs)`
    ).join('\n');

    const userPrompt = `Organization: ${organization.name}
Mission: ${organization.mission || 'Community welfare'}
Category: ${organization.category}

Top Recommended Volunteers in Database:
${volSummaries || 'No candidates passed.'}

Coordinator's Request:
"${query}"`;

    const fallback = () => {
      const qLower = query.toLowerCase();
      if (qLower.includes('description') || qLower.includes('draft') || qLower.includes('write')) {
        return `Here is a structured draft template for your opportunity:

**Title:** Community Empowerment Volunteer Coordinator
**About the Initiative:** Join ${organization.name} in driving impactful community change in ${organization.category}.
**Key Responsibilities:**
- Assist in coordinating on-ground volunteer teams during scheduled activities.
- Facilitate participant engagement and document event milestones.
**Requirements:** Strong interpersonal communication, teamwork, and reliable weekend availability.`;
      }
      if (qLower.includes('interview') || qLower.includes('question')) {
        return `Recommended interview & screening questions for your candidates:
1. *What inspired you to support ${organization.name}'s mission in ${organization.category}?*
2. *Describe a past situation where you collaborated in a team under tight schedules.*
3. *How do you manage your time to ensure reliable attendance for your committed volunteering shifts?*`;
      }
      return `For ${organization.name}, our AI matching engine evaluates candidates across skills, availability, and interest alignment. You can review candidate compatibility scores in your NGO Applications dashboard and use the AI Match Comparison tool to evaluate top fits side-by-side.`;
    };

    const result = await this.executePrompt(systemPrompt, userPrompt, fallback);
    return { response: result.text, provider: result.provider };
  }

  /**
   * Feature 5: AI Profile Bio Enhancement
   */
  async enhanceVolunteerProfile({ rawBio, skills = [], interests = [], experienceYears = 0 }) {
    const systemPrompt = `You are a professional civic resume and volunteer profile optimizer.
Convert basic or fragmented user inputs into an engaging, polished, 2-3 sentence volunteer bio that highlights community passion, practical skills, and reliability.`;

    const userPrompt = `Current Bio Notes: "${rawBio || 'Passionate about helping people and learning new skills.'}"
Skills: ${skills.map(s => s.name || s).join(', ')}
Interests: ${interests.join(', ')}
Experience Years: ${experienceYears}`;

    const fallback = () => {
      const skillText = skills.length > 0 ? `skilled in ${skills.slice(0, 3).map(s => s.name || s).join(', ')}` : 'eager to contribute practical skills';
      const interestText = interests.length > 0 ? `passionate about ${interests.slice(0, 2).join(' and ')}` : 'dedicated to community social impact';
      return `Dedicated and proactive community volunteer ${interestText}, ${skillText}. Experienced in collaborative civic initiatives with a strong track record of reliability, enthusiasm, and creating positive social outcomes.`;
    };

    const result = await this.executePrompt(systemPrompt, userPrompt, fallback);
    return { enhancedBio: result.text.trim(), provider: result.provider };
  }

  /**
   * Feature 7: AI Feedback Sentiment Analysis
   */
  async analyzeFeedbackSentiment(comment, rating) {
    const systemPrompt = `Analyze the given volunteer or NGO feedback review.
Respond with a strictly formatted JSON object:
{
  "sentiment": "positive" | "neutral" | "negative",
  "keywords": ["keyword1", "keyword2"],
  "summary": "1 sentence takeaway"
}`;

    const userPrompt = `Rating: ${rating}/5 Stars
Review Text: "${comment}"`;

    const fallback = () => {
      const sentiment = rating >= 4 ? 'positive' : (rating === 3 ? 'neutral' : 'negative');
      const words = comment.toLowerCase().split(/\s+/).filter(w => w.length > 4);
      const uniqueKeywords = [...new Set(words)].slice(0, 4);
      return JSON.stringify({
        sentiment,
        keywords: uniqueKeywords.length > 0 ? uniqueKeywords : ['collaboration', 'community'],
        summary: `Feedback rated ${rating}/5 with ${sentiment} sentiment.`,
      });
    };

    try {
      const result = await this.executePrompt(systemPrompt, userPrompt, fallback);
      let parsed;
      try {
        const cleaned = result.text.replace(/```json/g, '').replace(/```/g, '').trim();
        parsed = JSON.parse(cleaned);
      } catch (e) {
        parsed = JSON.parse(fallback());
      }
      return parsed;
    } catch (err) {
      return JSON.parse(fallback());
    }
  }
}

module.exports = new AIService();
