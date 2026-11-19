const mongoose = require('mongoose');

const recommendationAuditLogSchema = new mongoose.Schema({
  volunteerId: {
    type: String,
    required: true,
  },
  opportunityId: {
    type: String,
    required: true,
  },
  weightsUsed: {
    type: Object,
    required: true,
  },
  rawBreakdown: {
    type: Object,
  },
  compatibilityScore: {
    type: Number,
    required: true,
  },
  confidenceScore: {
    type: Number,
  },
  engineVersion: {
    type: String,
    default: 'Python-Weighted-Engine-1.0',
  },
  auditPassed: {
    type: Boolean,
    default: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('RecommendationAuditLog', recommendationAuditLogSchema);
