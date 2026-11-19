const mongoose = require('mongoose');

const participationRecordSchema = new mongoose.Schema({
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
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
  },
  hoursServed: {
    type: Number,
    required: true,
    min: 0.5,
  },
  completionDate: {
    type: Date,
    default: Date.now,
  },
  certificateId: {
    type: String,
    unique: true,
  },
  notes: {
    type: String,
    default: '',
  },
  verifiedByNgo: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('ParticipationRecord', participationRecordSchema);
