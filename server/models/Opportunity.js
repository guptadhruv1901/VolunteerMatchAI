const mongoose = require('mongoose');

const opportunitySlotSchema = new mongoose.Schema({
  day: { type: String, required: true },
  slots: [{ type: String }],
}, { _id: false });

const opportunitySchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Please provide an opportunity title'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please provide an opportunity description'],
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    index: true,
  },
  requiredSkills: [{
    type: String,
    trim: true,
  }],
  optionalSkills: [{
    type: String,
    trim: true,
  }],
  experienceLevel: {
    type: String,
    enum: ['any', 'beginner', 'intermediate', 'advanced'],
    default: 'any',
  },
  workingMode: {
    type: String,
    enum: ['remote', 'on-site', 'hybrid'],
    default: 'hybrid',
  },
  location: {
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    address: { type: String, default: '' },
  },
  startDate: { type: Date },
  endDate: { type: Date },
  scheduleTime: { type: String, default: '' },
  scheduleSlots: [opportunitySlotSchema],
  capacity: {
    type: Number,
    required: true,
    default: 5,
    min: 1,
  },
  enrolledCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'filled', 'completed', 'cancelled'],
    default: 'active',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

opportunitySchema.index({ title: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Opportunity', opportunitySchema);
