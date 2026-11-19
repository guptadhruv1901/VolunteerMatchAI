const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  volunteer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  opportunity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Opportunity',
    required: true,
  },
  compatibilityScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  breakdown: {
    skillsScore: { type: Number, default: 0 },
    interestScore: { type: Number, default: 0 },
    availabilityScore: { type: Number, default: 0 },
    experienceScore: { type: Number, default: 0 },
    locationScore: { type: Number, default: 0 },
    workingModeScore: { type: Number, default: 0 },
    preferencesScore: { type: Number, default: 0 },
  },
  matchedSkills: [{ type: String }],
  partiallyMatchedSkills: [{ type: String }],
  missingSkills: [{ type: String }],
  recommendedSkills: [{ type: String }],
  confidence: {
    type: Number,
    default: 85,
    min: 0,
    max: 100,
  },
  aiExplanation: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['recommended', 'accepted', 'dismissed', 'applied'],
    default: 'recommended',
  },
  feedbackAction: {
    type: String,
    enum: ['none', 'shortlisted', 'rejected', 'hired'],
    default: 'none',
  },
  calculatedAt: {
    type: Date,
    default: Date.now,
  },
});

matchSchema.index({ volunteer: 1, opportunity: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);
