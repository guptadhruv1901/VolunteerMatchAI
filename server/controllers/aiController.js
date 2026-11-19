const aiService = require('../services/aiService');
const VolunteerProfile = require('../models/VolunteerProfile');
const Organization = require('../models/Organization');
const Opportunity = require('../models/Opportunity');
const User = require('../models/User');

/**
 * Conversational AI Assistant for Volunteer or NGO
 * POST /api/ai/chat
 */
exports.chatAssistant = async (req, res, next) => {
  try {
    const { query } = req.body;
    const user = req.user;

    if (!query) {
      return res.status(400).json({ success: false, message: 'Query cannot be empty' });
    }

    if (user.role === 'volunteer') {
      const profile = await VolunteerProfile.findOne({ user: user._id });
      const opportunities = await Opportunity.find({ status: 'active' }).limit(5);

      const result = await aiService.chatVolunteerAssistant(
        {
          name: user.name,
          skills: profile?.skills || [],
          interests: profile?.interests || [],
          availability: profile?.availability || [],
        },
        query,
        opportunities
      );

      await aiService.logInteraction(user._id, user.role, 'volunteer_assistant', query, result.response, 120, result.provider);

      return res.status(200).json({
        success: true,
        response: result.response,
        provider: result.provider,
      });
    } else if (user.role === 'ngo') {
      const org = await Organization.findOne({ user: user._id });
      const volunteers = await User.find({ role: 'volunteer' }).limit(5);

      const result = await aiService.chatNGOAssistant(
        {
          name: org?.name || user.name,
          mission: org?.mission || '',
          category: org?.category || 'Community Development',
        },
        query,
        volunteers
      );

      await aiService.logInteraction(user._id, user.role, 'ngo_assistant', query, result.response, 120, result.provider);

      return res.status(200).json({
        success: true,
        response: result.response,
        provider: result.provider,
      });
    } else {
      return res.status(200).json({
        success: true,
        response: `Hello Admin ${user.name}. VolunteerMatch AI matching systems and monitoring pipelines are operational.`,
        provider: 'heuristic',
      });
    }
  } catch (err) {
    next(err);
  }
};

/**
 * AI Opportunity Description Drafter for NGOs
 * POST /api/ai/draft-opportunity
 */
exports.draftOpportunity = async (req, res, next) => {
  try {
    const { title, category, goals, skillsNeeded } = req.body;
    const org = await Organization.findOne({ user: req.user._id });

    const systemPrompt = `You are an AI Opportunity Designer for NGOs on VolunteerMatch AI.
Create a structured, inspiring, and professional volunteering opportunity description including:
- Overview & Mission
- Key Volunteer Responsibilities
- Desired Skills and Impact
- Time Commitment`;

    const userPrompt = `Organization: ${org?.name || 'Community NGO'}
Title: ${title}
Category: ${category || org?.category}
Goals: ${goals || 'Deliver positive community impact'}
Skills Needed: ${skillsNeeded || 'Communication, teamwork'}`;

    const fallback = () => {
      return `**About the Opportunity:**
Join ${org?.name || 'our organization'} in making a tangible difference through the '${title}' initiative. This project is focused on ${category || 'community service'} and aims to ${goals || 'create lasting civic impact'}.

**Key Responsibilities:**
- Collaborate with the on-site and remote coordination team to execute daily tasks.
- Engage with community beneficiaries and assist in activity planning.
- Document progress and participate in team feedback discussions.

**Ideal Qualifications:**
- Relevant experience or enthusiasm in: ${skillsNeeded || 'teamwork, communication'}.
- Reliable commitment to scheduled volunteering hours.

**What You'll Gain:**
Hands-on leadership experience, community impact, and an official verified certificate of civic service.`;
    };

    const result = await aiService.executePrompt(systemPrompt, userPrompt, fallback);

    res.status(200).json({
      success: true,
      draftDescription: result.text,
      provider: result.provider,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get current AI engine provider status
 * GET /api/ai/status
 */
exports.getAiStatus = (req, res) => {
  const status = aiService.getProviderStatus();
  res.status(200).json({ success: true, status });
};
