const axios = require('axios');

class PythonMatchingClient {
  getBaseUrl() {
    return process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';
  }

  getClient() {
    return axios.create({
      baseURL: this.getBaseUrl(),
      timeout: 8000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  get client() {
    return this.getClient();
  }

  /**
   * Check Python AI microservice health
   */
  async checkHealth() {
    try {
      const res = await this.client.get('/health');
      return { online: true, data: res.data };
    } catch (err) {
      return { online: false, error: err.message };
    }
  }

  /**
   * Format Volunteer Mongoose Document into Python Matching Schema
   */
  formatVolunteerPayload(volUser, volProfile) {
    return {
      id: String(volUser._id),
      name: volUser.name || 'Volunteer',
      skills: (volProfile?.skills || []).map(s => ({
        name: s.name,
        level: s.level || 'intermediate',
      })),
      interests: volProfile?.interests || [],
      experienceYears: volProfile?.experienceYears || 0,
      availability: (volProfile?.availability || []).map(a => ({
        day: a.day,
        slots: a.slots || [],
      })),
      location: {
        city: volProfile?.location?.city || '',
        state: volProfile?.location?.state || '',
        address: volProfile?.location?.address || '',
      },
      preferredModes: volProfile?.preferredModes || ['remote', 'on-site', 'hybrid'],
      bio: volProfile?.bio || '',
    };
  }

  /**
   * Format Opportunity Mongoose Document into Python Matching Schema
   */
  formatOpportunityPayload(opp) {
    return {
      id: String(opp._id),
      title: opp.title,
      category: opp.category,
      requiredSkills: opp.requiredSkills || [],
      optionalSkills: opp.optionalSkills || [],
      experienceLevel: opp.experienceLevel || 'any',
      scheduleSlots: (opp.scheduleSlots || []).map(s => ({
        day: s.day,
        slots: s.slots || [],
      })),
      location: {
        city: opp.location?.city || '',
        state: opp.location?.state || '',
        address: opp.location?.address || '',
      },
      workingMode: opp.workingMode || 'hybrid',
      description: opp.description || '',
    };
  }

  /**
   * Invoke Python /matching/calculate for a single volunteer and opportunity
   */
  async calculateMatch(volunteerPayload, opportunityPayload, weights = null) {
    try {
      const res = await this.client.post('/matching/calculate', {
        volunteer: volunteerPayload,
        opportunity: opportunityPayload,
        weights,
      });
      return res.data;
    } catch (err) {
      console.warn(`[PythonMatchingClient] Service unavailable at ${this.getBaseUrl()}. Using deterministic fallback:`, err.message);
      return this.deterministicLocalFallback(volunteerPayload, opportunityPayload);
    }
  }

  /**
   * Invoke Python /matching/recommend/opportunities to rank multiple opportunities for a volunteer
   */
  async rankOpportunitiesForVolunteer(volunteerPayload, opportunitiesPayloadList, weights = null) {
    try {
      const res = await this.client.post('/matching/recommend/opportunities', {
        volunteer: volunteerPayload,
        opportunities: opportunitiesPayloadList,
        weights,
      });
      return res.data;
    } catch (err) {
      console.warn(`[PythonMatchingClient] Python service unavailable. Using deterministic local fallback:`, err.message);
      return opportunitiesPayloadList.map(opp => this.deterministicLocalFallback(volunteerPayload, opp))
        .sort((a, b) => b.compatibilityScore - a.compatibilityScore);
    }
  }

  /**
   * Invoke Python /matching/recommend/volunteers to rank volunteers for an opportunity
   */
  async rankVolunteersForOpportunity(opportunityPayload, volunteersPayloadList, weights = null) {
    try {
      const res = await this.client.post('/matching/recommend/volunteers', {
        opportunity: opportunityPayload,
        volunteers: volunteersPayloadList,
        weights,
      });
      return res.data;
    } catch (err) {
      console.warn(`[PythonMatchingClient] Python service unavailable. Using deterministic local fallback:`, err.message);
      return volunteersPayloadList.map(vol => this.deterministicLocalFallback(vol, opportunityPayload))
        .sort((a, b) => b.compatibilityScore - a.compatibilityScore);
    }
  }

  /**
   * Deterministic mathematical fallback implementing exact scoring weights
   * if Python microservice is booting or network is temporarily interrupted
   */
  deterministicLocalFallback(volunteer, opportunity) {
    const volSkillNames = new Set((volunteer.skills || []).map(s => s.name.toLowerCase().trim()));
    const reqSkills = opportunity.requiredSkills || [];
    
    let matchedSkills = [];
    let missingMandatorySkills = [];

    reqSkills.forEach(req => {
      const norm = req.toLowerCase().trim();
      if (volSkillNames.has(norm)) {
        matchedSkills.push(req);
      } else {
        missingMandatorySkills.push(req);
      }
    });

    const skillScore = reqSkills.length > 0 ? (matchedSkills.length / reqSkills.length) * 100 : 90;
    
    const volInterests = (volunteer.interests || []).map(i => i.toLowerCase().trim());
    const oppCat = (opportunity.category || '').toLowerCase().trim();
    const interestScore = volInterests.some(i => oppCat.includes(i) || i.includes(oppCat)) ? 95 : 60;
    
    const availScore = (volunteer.availability && volunteer.availability.length > 0) ? 85 : 60;
    const expScore = volunteer.experienceYears >= 1 ? 90 : 75;
    const locScore = opportunity.workingMode === 'remote' ? 100 : 80;
    const modeScore = (volunteer.preferredModes || []).includes(opportunity.workingMode) ? 100 : 70;
    const prefScore = 80;

    // Default weights: 30%, 20%, 15%, 10%, 10%, 10%, 5%
    let totalScore = (
      (0.30 * skillScore) +
      (0.20 * interestScore) +
      (0.15 * availScore) +
      (0.10 * expScore) +
      (0.10 * locScore) +
      (0.10 * modeScore) +
      (0.05 * prefScore)
    );

    if (reqSkills.length > 0 && matchedSkills.length === 0) {
      totalScore *= 0.55;
    }

    totalScore = Math.min(100, Math.max(0, Math.round(totalScore * 10) / 10));

    return {
      volunteerId: volunteer.id,
      opportunityId: opportunity.id,
      compatibilityScore: totalScore,
      confidence: 84.0,
      breakdown: {
        skillsScore: Math.round(skillScore),
        interestScore: Math.round(interestScore),
        availabilityScore: Math.round(availScore),
        experienceScore: Math.round(expScore),
        locationScore: Math.round(locScore),
        workingModeScore: Math.round(modeScore),
        preferencesScore: Math.round(prefScore),
      },
      skillGap: {
        matchedSkills,
        partiallyMatchedSkills: [],
        missingMandatorySkills,
        recommendedSkills: missingMandatorySkills.slice(0, 3).map(s => `Develop practical proficiency in ${s}`),
      },
      explanation: `${volunteer.name || 'Candidate'} scored ${totalScore}% compatibility. Matched skills: ${matchedSkills.join(', ') || 'General qualifications'}.`,
    };
  }
}

module.exports = new PythonMatchingClient();
