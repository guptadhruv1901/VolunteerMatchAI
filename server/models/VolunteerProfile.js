const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
}, { _id: false });

const availabilitySlotSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    required: true,
  },
  slots: [{ type: String, enum: ['morning', 'afternoon', 'evening'] }],
}, { _id: false });

const volunteerProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  headline: { type: String, default: '' },
  bio: { type: String, default: '' },
  phone: { type: String, default: '' },
  location: {
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    country: { type: String, default: 'India' },
    address: { type: String, default: '' },
  },
  skills: [skillSchema],
  interests: [{ type: String, trim: true }],
  experienceYears: { type: Number, default: 0, min: 0 },
  preferredModes: [{
    type: String,
    enum: ['remote', 'on-site', 'hybrid'],
    default: ['remote', 'on-site', 'hybrid'],
  }],
  availability: [availabilitySlotSchema],
  totalHoursServed: { type: Number, default: 0, min: 0 },
  completedActivitiesCount: { type: Number, default: 0, min: 0 },
  rating: { type: Number, default: 5.0, min: 1.0, max: 5.0 },
  profileCompleted: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

volunteerProfileSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  // Simple check for completeness
  if (this.skills && this.skills.length > 0 && this.bio && this.availability && this.availability.length > 0) {
    this.profileCompleted = true;
  }
  next();
});

module.exports = mongoose.model('VolunteerProfile', volunteerProfileSchema);
