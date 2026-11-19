const Feedback = require('../models/Feedback');
const Opportunity = require('../models/Opportunity');
const aiService = require('../services/aiService');

/**
 * Submit feedback with AI sentiment classification
 * POST /api/feedback
 */
exports.submitFeedback = async (req, res, next) => {
  try {
    const { opportunityId, toUserId, rating, comment } = req.body;

    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }

    // Call AI Service for sentiment analysis
    const aiAnalysis = await aiService.analyzeFeedbackSentiment(comment, Number(rating));

    const feedback = await Feedback.create({
      opportunity: opportunityId,
      fromUser: req.user._id,
      toUser: toUserId || null,
      organization: opportunity.organization,
      rating: Number(rating),
      comment,
      sentiment: aiAnalysis.sentiment || 'positive',
      aiKeywords: aiAnalysis.keywords || [],
    });

    res.status(201).json({
      success: true,
      feedback,
      aiAnalysis,
      message: 'Feedback submitted and analyzed successfully!',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get feedback for an opportunity
 * GET /api/feedback/opportunity/:opportunityId
 */
exports.getOpportunityFeedback = async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find({ opportunity: req.params.opportunityId })
      .populate('fromUser', 'name avatar role')
      .sort({ createdAt: -1 });

    const totalRatings = feedbacks.length;
    const avgRating = totalRatings > 0 
      ? (feedbacks.reduce((acc, f) => acc + f.rating, 0) / totalRatings).toFixed(1) 
      : 5.0;

    res.status(200).json({
      success: true,
      count: totalRatings,
      averageRating: Number(avgRating),
      feedbacks,
    });
  } catch (err) {
    next(err);
  }
};
