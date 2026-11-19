const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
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
  title: {
    type: String,
    default: 'Volunteering Shift',
  },
  date: {
    type: Date,
    required: true,
  },
  startTime: {
    type: String, // HH:mm format, e.g. "09:00"
    required: true,
  },
  endTime: {
    type: String, // HH:mm format, e.g. "13:00"
    required: true,
  },
  status: {
    type: String,
    enum: ['scheduled', 'confirmed', 'completed', 'cancelled'],
    default: 'scheduled',
  },
  hasConflict: {
    type: Boolean,
    default: false,
  },
  conflictReason: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

scheduleSchema.index({ volunteer: 1, date: 1 });

module.exports = mongoose.model('Schedule', scheduleSchema);
