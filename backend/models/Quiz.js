const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  type: { type: String, enum: ['mcq', 'fill_blank', 'sentence_building'], required: true },
  prompt: { type: String, required: true },
  choices: [{ type: String }],
  correctAnswer: { type: String, required: true },
  explanation: { type: String },
  metadata: { type: Object, default: {} }
}, { _id: false });

const QuizSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  targetLanguage: { type: String, index: true },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  topic: { type: String },
  source: { type: String, enum: ['ai', 'manual'], default: 'ai' },
  questions: { type: [QuestionSchema], default: [] },
  score: { type: Number, default: 0 },
  timeTaken: { type: Number, default: 0 },
  takenAt: { type: Date },
  stats: {
    totalQuestions: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 }
  }
}, { timestamps: true });

module.exports = mongoose.model('Quiz', QuizSchema);
