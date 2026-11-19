const Match = require('../models/Match');
const Opportunity = require('../models/Opportunity');
const VolunteerProfile = require('../models/VolunteerProfile');
const User = require('../models/User');
const RecommendationAuditLog = require('../models/RecommendationAuditLog');
const pythonMatchingClient = require('../services/pythonMatchingClient');
const aiService = require('../services/aiService');

/**
 * Get AI-recommended opportunities for logged-in volunteer
 * GET /api/matches/recommendations/opportunities
 */
exports.getVolunteerRecommendations = async (req, res, next) => {
  try {
    const volunteerUser = req.user;
    const volunteerProfile = await VolunteerProfile.findOne({ user: volunteerUser._id });

    const activeOpportunities = await Opportunity.find({ status: 'active' })
      .populate('organization', 'name category location logo isVerified');

    if (!activeOpportunities.length) {
      return res.status(200).json({ success: true, count: 0, recommendations: [] });
    }

    const volPayload = pythonMatchingClient.formatVolunteerPayload(volunteerUser, volunteerProfile);
    const oppsPayload = activeOpportunities.map(opp => pythonMatchingClient.formatOpportunityPayload(opp));

    // Call Python microservice to rank opportunities
    const rankingResults = await pythonMatchingClient.rankOpportunitiesForVolunteer(volPayload, oppsPayload);

    // Merge opportunity documents with calculated scores and persist/update in MongoDB
    const enrichedResults = [];

    for (const resItem of rankingResults) {
      const oppDoc = activeOpportunities.find(o => String(o._id) === resItem.opportunityId);
      if (!oppDoc) continue;

      // Upsert Match record in MongoDB
      const matchDoc = await Match.findOneAndUpdate(
        { volunteer: volunteerUser._id, opportunity: oppDoc._id },
        {
          volunteer: volunteerUser._id,
          opportunity: oppDoc._id,
          compatibilityScore: resItem.compatibilityScore,
          confidence: resItem.confidence,
          breakdown: resItem.breakdown,
          matchedSkills: resItem.skillGap.matchedSkills,
          partiallyMatchedSkills: resItem.skillGap.partiallyMatchedSkills,
          missingSkills: resItem.skillGap.missingMandatorySkills,
          recommendedSkills: resItem.skillGap.recommendedSkills,
          aiExplanation: resItem.explanation,
          calculatedAt: Date.now(),
        },
        { upsert: true, new: true }
      );

      // Audit log entry for algorithmic transparency & fairness
      await RecommendationAuditLog.create({
        volunteerId: String(volunteerUser._id),
        opportunityId: String(oppDoc._id),
        weightsUsed: { skills: 0.30, interest: 0.20, availability: 0.15, experience: 0.10, location: 0.10, workingMode: 0.10, preferences: 0.05 },
        rawBreakdown: resItem.breakdown,
        compatibilityScore: resItem.compatibilityScore,
        confidenceScore: resItem.confidence,
      });

      enrichedResults.push({
        matchId: matchDoc._id,
        opportunity: oppDoc,
        compatibilityScore: resItem.compatibilityScore,
        confidence: resItem.confidence,
        breakdown: resItem.breakdown,
        skillGap: resItem.skillGap,
        aiExplanation: resItem.explanation,
      });
    }

    res.status(200).json({
      success: true,
      count: enrichedResults.length,
      recommendations: enrichedResults,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get AI-recommended volunteers for a specific opportunity (NGO view)
 * GET /api/matches/recommendations/volunteers/:opportunityId
 */
exports.getOpportunityVolunteerRecommendations = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findById(req.params.opportunityId);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }

    const volunteerUsers = await User.find({ role: 'volunteer', status: 'active' });
    const volunteerProfiles = await VolunteerProfile.find({ user: { $in: volunteerUsers.map(u => u._id) } });

    const oppPayload = pythonMatchingClient.formatOpportunityPayload(opportunity);
    const volsPayload = volunteerUsers.map(user => {
      const profile = volunteerProfiles.find(p => String(p.user) === String(user._id));
      return pythonMatchingClient.formatVolunteerPayload(user, profile);
    });

    // Call Python microservice to rank volunteers
    const rankedVolunteers = await pythonMatchingClient.rankVolunteersForOpportunity(oppPayload, volsPayload);

    const enrichedResults = rankedVolunteers.map(resItem => {
      const volUser = volunteerUsers.find(u => String(u._id) === resItem.volunteerId);
      const volProfile = volunteerProfiles.find(p => String(p.user) === resItem.volunteerId);
      return {
        volunteer: {
          id: volUser?._id,
          name: volUser?.name,
          email: volUser?.email,
          avatar: volUser?.avatar,
          headline: volProfile?.headline,
          bio: volProfile?.bio,
          skills: volProfile?.skills,
          experienceYears: volProfile?.experienceYears,
          preferredModes: volProfile?.preferredModes,
          location: volProfile?.location,
          rating: volProfile?.rating,
        },
        compatibilityScore: resItem.compatibilityScore,
        confidence: resItem.confidence,
        breakdown: resItem.breakdown,
        skillGap: resItem.skillGap,
        aiExplanation: resItem.explanation,
      };
    });

    res.status(200).json({
      success: true,
      opportunityId: opportunity._id,
      count: enrichedResults.length,
      recommendations: enrichedResults,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Calculate single match breakdown with optional LLM reasoning
 * POST /api/matches/calculate
 */
exports.calculateSingleMatch = async (req, res, next) => {
  try {
    const { volunteerId, opportunityId } = req.body;

    const volUser = await User.findById(volunteerId);
    const volProfile = await VolunteerProfile.findOne({ user: volunteerId });
    const opportunity = await Opportunity.findById(opportunityId).populate('organization', 'name category');

    if (!volUser || !opportunity) {
      return res.status(404).json({ success: false, message: 'Volunteer or Opportunity not found' });
    }

    const volPayload = pythonMatchingClient.formatVolunteerPayload(volUser, volProfile);
    const oppPayload = pythonMatchingClient.formatOpportunityPayload(opportunity);

    const matchResult = await pythonMatchingClient.calculateMatch(volPayload, oppPayload);

    // Generate rich LLM explanation
    const llmExplanation = await aiService.generateMatchExplanation({
      volunteerName: volUser.name,
      opportunityTitle: opportunity.title,
      compatibilityScore: matchResult.compatibilityScore,
      breakdown: matchResult.breakdown,
      matchedSkills: matchResult.skillGap.matchedSkills,
      missingSkills: matchResult.skillGap.missingMandatorySkills,
      category: opportunity.category,
    });

    matchResult.explanation = llmExplanation;

    res.status(200).json({ success: true, match: matchResult });
  } catch (err) {
    next(err);
  }
};
