const mongoose = require('mongoose');

const aiInteractionLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  role: {
    type: String,
    enum: ['volunteer', 'ngo', 'admin'],
  },
  type: {
    type: String,
    enum: ['volunteer_assistant', 'ngo_assistant', 'profile_enhancement', 'opportunity_drafter', 'sentiment_analysis'],
    required: true,
  },
  prompt: {
    type: String,
    required: true,
  },
  response: {
    type: String,
    required: true,
  },
  provider: {
    type: String,
    default: 'heuristic', // gemini, openai, heuristic
  },
  latencyMs: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('AIInteractionLog', aiInteractionLogSchema);
