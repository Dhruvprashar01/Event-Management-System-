const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const chatHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sessionId: {
    type: String,
    required: true
  },
  messages: [messageSchema],
  context: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

chatHistorySchema.index({ user: 1, sessionId: 1 });

module.exports = mongoose.model('ChatHistory', chatHistorySchema);
