// Feedback.js - For storing feedback about the system itself
const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  content: {
    type: String,
    required: true
  },
  sentimentScore: {
    type: Number,
    default: 0
  },
  type: {
    type: String,
    enum: ['bug', 'feature', 'general'],
    default: 'general'
  },
  dateCreated: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Feedback', FeedbackSchema);