const Match = require('../models/Match');
const Opportunity = require('../models/Opportunity');
const User = require('../models/User');
const VolunteerProfile = require('../models/VolunteerProfile');
const Application = require('../models/Application');
const RecommendationAuditLog = require('../models/RecommendationAuditLog');
const pythonMatchingClient = require('../services/pythonMatchingClient');
const aiService = require('../services/aiService');

/**
 * Get Platform-wide or Org-scoped Match Intelligence Overview KPIs
 * GET /api/match-intelligence/overview
 */
exports.getOverviewKPIs = async (req, res, next) => {
  try {
    const totalOperations = await RecommendationAuditLog.countDocuments();
    const allMatches = await Match.find({});

    const totalMatchesCount = allMatches.length;
    let sumScore = 0;
    let highCount = 0;
    let medCount = 0;
    let lowCount = 0;
    let acceptedCount = 0;

    allMatches.forEach(m => {
      sumScore += m.compatibilityScore;
      if (m.compatibilityScore >= 80) highCount++;
      else if (m.compatibilityScore >= 50) medCount++;
      else lowCount++;

      if (['accepted', 'applied'].includes(m.status) || ['shortlisted', 'hired'].includes(m.feedbackAction)) {
        acceptedCount++;
      }
    });

    const averageScore = totalMatchesCount > 0 ? Math.round(sumScore / totalMatchesCount) : 0;
    const acceptanceRate = totalMatchesCount > 0 ? Math.round((acceptedCount / totalMatchesCount) * 100) : 0;

    const totalVolunteers = await User.countDocuments({ role: 'volunteer', status: 'active' });
    const matchedVolunteersCount = (await Match.distinct('volunteer')).length;
    const volunteersAwaiting = Math.max(0, totalVolunteers - matchedVolunteersCount);

    const activeOpportunities = await Opportunity.find({ status: 'active' });
    let underfilledOpportunities = 0;
    activeOpportunities.forEach(opp => {
      if ((opp.enrolledCount || 0) < Math.ceil(opp.capacity * 0.5)) {
        underfilledOpportunities++;
      }
    });

    res.status(200).json({
      success: true,
      kpis: {
        totalMatchingOperations: totalOperations || totalMatchesCount,
        totalMatchesCount,
        averageCompatibilityScore: averageScore,
        highCompatibilityMatches: highCount,
        mediumCompatibilityMatches: medCount,
        lowCompatibilityMatches: lowCount,
        volunteersAwaitingRecommendations: volunteersAwaiting,
        opportunitiesWithInsufficientVolunteers: underfilledOpportunities,
        recommendationAcceptanceRate: acceptanceRate,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get Matching Performance Analytics (Charts & Score Distributions)
 * GET /api/match-intelligence/analytics
 */
exports.getPerformanceAnalytics = async (req, res, next) => {
  try {
    const matches = await Match.find({}).populate('opportunity', 'category title');

    // 1. Score Distribution Buckets (0-40, 41-60, 61-80, 81-100)
    const distribution = [
      { range: '0-40%', count: 0, label: 'Low Compatibility' },
      { range: '41-60%', count: 0, label: 'Moderate Fit' },
      { range: '61-80%', count: 0, label: 'Good Compatibility' },
      { range: '81-100%', count: 0, label: 'High Match' },
    ];

    const categoryScores = {};

    matches.forEach(m => {
      const s = m.compatibilityScore;
      if (s <= 40) distribution[0].count++;
      else if (s <= 60) distribution[1].count++;
      else if (s <= 80) distribution[2].count++;
      else distribution[3].count++;

      const cat = m.opportunity?.category || 'General';
      if (!categoryScores[cat]) {
        categoryScores[cat] = { total: 0, count: 0 };
      }
      categoryScores[cat].total += s;
      categoryScores[cat].count += 1;
    });

    // 2. Category Performance
    const categoryPerformance = Object.keys(categoryScores).map(cat => ({
      category: cat,
      averageScore: Math.round(categoryScores[cat].total / categoryScores[cat].count),
      totalMatches: categoryScores[cat].count,
    }));

    // 3. Most In-Demand Skills vs Matched Skills
    const skillCounts = {};
    matches.forEach(m => {
      (m.matchedSkills || []).forEach(skill => {
        skillCounts[skill] = (skillCounts[skill] || 0) + 1;
      });
    });

    const topMatchedSkills = Object.entries(skillCounts)
      .map(([name, count]) => ({ skill: name, matches: count }))
      .sort((a, b) => b.matches - a.matches)
      .slice(0, 6);

    res.status(200).json({
      success: true,
      distribution,
      categoryPerformance,
      topMatchedSkills,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Compare multiple volunteers for a specific opportunity side-by-side
 * POST /api/match-intelligence/compare
 */
exports.compareVolunteers = async (req, res, next) => {
  try {
    const { opportunityId, volunteerIds } = req.body;

    if (!opportunityId || !Array.isArray(volunteerIds) || volunteerIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide opportunityId and an array of volunteerIds' });
    }

    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }

    const volunteers = await User.find({ _id: { $in: volunteerIds } });
    const profiles = await VolunteerProfile.find({ user: { $in: volunteerIds } });

    const oppPayload = pythonMatchingClient.formatOpportunityPayload(opportunity);
    const volsPayload = volunteers.map(u => {
      const p = profiles.find(item => String(item.user) === String(u._id));
      return pythonMatchingClient.formatVolunteerPayload(u, p);
    });

    const matchResults = await pythonMatchingClient.rankVolunteersForOpportunity(oppPayload, volsPayload);

    const comparisonCards = matchResults.map(mr => {
      const u = volunteers.find(vol => String(vol._id) === mr.volunteerId);
      const p = profiles.find(item => String(item.user) === mr.volunteerId);

      return {
        volunteerId: mr.volunteerId,
        volunteerName: u?.name || 'Volunteer',
        email: u?.email,
        compatibilityScore: mr.compatibilityScore,
        confidence: mr.confidence,
        breakdown: mr.breakdown,
        matchedSkills: mr.skillGap.matchedSkills,
        missingSkills: mr.skillGap.missingMandatorySkills,
        experienceYears: p?.experienceYears || 0,
        availabilitySummary: (p?.availability || []).map(a => `${a.day} (${(a.slots || []).join('/')})`).join(', ') || 'Flexible',
        explanation: mr.explanation,
      };
    });

    res.status(200).json({
      success: true,
      opportunity: {
        id: opportunity._id,
        title: opportunity.title,
        category: opportunity.category,
        requiredSkills: opportunity.requiredSkills,
      },
      comparison: comparisonCards,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Record NGO/Volunteer Action for Recommendation Feedback Loop
 * POST /api/match-intelligence/feedback
 */
exports.recordRecommendationFeedback = async (req, res, next) => {
  try {
    const { matchId, volunteerId, opportunityId, action, rating, feedbackNotes } = req.body;

    let query = {};
    if (matchId) query._id = matchId;
    else if (volunteerId && opportunityId) query = { volunteer: volunteerId, opportunity: opportunityId };

    const match = await Match.findOne(query);
    if (!match) {
      return res.status(404).json({ success: false, message: 'Match record not found' });
    }

    if (action) {
      match.feedbackAction = action; // 'shortlisted', 'rejected', 'hired', 'accepted'
      if (['shortlisted', 'hired', 'accepted'].includes(action)) {
        match.status = 'accepted';
      }
    }

    await match.save();

    res.status(200).json({
      success: true,
      message: 'Feedback loop updated successfully',
      match,
    });
  } catch (err) {
    next(err);
  }
};
