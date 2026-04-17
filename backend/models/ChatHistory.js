const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
}, { _id: false });

const ChatHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  sessionId: { type: String, index: true },
  targetLanguage: { type: String },
  topic: { type: String, default: 'general' },
  messages: { type: [MessageSchema], default: [] },
  stats: {
    turns: { type: Number, default: 0 },
    corrections: { type: Number, default: 0 }
  },
  status: { type: String, enum: ['active', 'completed'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('ChatHistory', ChatHistorySchema);
