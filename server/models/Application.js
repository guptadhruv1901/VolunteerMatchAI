const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  opportunity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Opportunity',
    required: true,
  },
  volunteer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
  },
  personalStatement: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['applied', 'shortlisted', 'approved', 'rejected', 'completed'],
    default: 'applied',
  },
  reviewedAt: {
    type: Date,
  },
  notes: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

applicationSchema.index({ opportunity: 1, volunteer: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
