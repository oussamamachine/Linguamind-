

const mongoose = require('mongoose');

const wordSchema = new mongoose.Schema({
  // Basic word information
  originalText: {
    type: String,
    required: [true, 'Original text is required'],
    trim: true
  },
  sourceLanguage: {
    type: String,
    required: [true, 'Source language is required'],
    lowercase: true
  },
  targetLanguage: {
    type: String,
    required: [true, 'Target language is required'],
    lowercase: true
  },

  aiGenerated: {
    translation: {
      type: String,
      required: [true, 'Translation is required']
    },
    definition: {
      type: String,
      required: false
    },
    phonetic: {
      type: String,
      required: false
    },
    grammarType: {
      type: String,
      enum: ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection', 'phrase', 'other'],
      required: false
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'elementary', 'intermediate', 'advanced'],
      default: 'beginner'
    },
    examples: [{
      sentence: String,
      translation: String,
      context: String
    }],
    synonyms: [String],
    antonyms: [String],
    relatedWords: [String]
  },

  // Audio and pronunciation
  audio: {
    originalUrl: String,
    translationUrl: String,
    provider: {
      type: String,
      enum: ['elevenlabs', 'playht', 'web-speech-api', 'google-tts'],
      default: 'web-speech-api'
    },
    voiceId: String,
    duration: Number // in seconds
  },

  // User association and customization
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  category: {
    type: String,
    default: 'general',
    index: true
  },
  tags: [String],
  personalNotes: {
    type: String,
    maxlength: [1000, 'Personal notes cannot exceed 1000 characters']
  },
  isFavorite: {
    type: Boolean,
    default: false
  },

  // Spaced repetition algorithm data (SM-2 Algorithm)
  spacedRepetition: {
    easinessFactor: {
      type: Number,
      default: 2.5,
      min: 1.3
    },
    interval: {
      type: Number,
      default: 1 // days until next review
    },
    repetitions: {
      type: Number,
      default: 0
    },
    quality: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    nextReviewDate: {
      type: Date,
      default: Date.now,
      index: true
    },
    lastReviewDate: Date,
    totalReviews: {
      type: Number,
      default: 0
    },
    successfulReviews: {
      type: Number,
      default: 0
    },
    isLearned: {
      type: Boolean,
      default: false
    },
    masteryLevel: {
      type: String,
      enum: ['new', 'learning', 'review', 'mastered'],
      default: 'new'
    }
  },

  // Learning statistics
  stats: {
    timesSeen: {
      type: Number,
      default: 0
    },
    timesCorrect: {
      type: Number,
      default: 0
    },
    timesIncorrect: {
      type: Number,
      default: 0
    },
    averageResponseTime: {
      type: Number,
      default: 0 // in milliseconds
    },
    firstSeenDate: {
      type: Date,
      default: Date.now
    },
    lastSeenDate: Date,
    totalStudyTime: {
      type: Number,
      default: 0 // in seconds
    }
  },

  // Content metadata
  source: {
    type: String,
    enum: ['user-added', 'ai-suggested', 'imported', 'lesson'],
    default: 'user-added'
  },
  confidence: {
    type: Number,
    default: 0.5,
    min: 0,
    max: 1
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  reportCount: {
    type: Number,
    default: 0
  },

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound indexes for efficient queries
wordSchema.index({ userId: 1, sourceLanguage: 1, targetLanguage: 1 });
wordSchema.index({ userId: 1, 'spacedRepetition.nextReviewDate': 1 });
wordSchema.index({ userId: 1, category: 1 });
wordSchema.index({ userId: 1, 'spacedRepetition.masteryLevel': 1 });

// Text search index
wordSchema.index({
  originalText: 'text',
  'aiGenerated.translation': 'text',
  'aiGenerated.definition': 'text',
  personalNotes: 'text'
});

// Pre-save middleware
wordSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

wordSchema.methods.updateSpacedRepetition = function(quality) {
  const sr = this.spacedRepetition;
  
  // Update basic stats
  sr.totalReviews += 1;
  sr.lastReviewDate = new Date();
  
  if (quality >= 3) {
    sr.successfulReviews += 1;
  }
  
  if (quality >= 3) {
    if (sr.repetitions === 0) {
      sr.interval = 1;
    } else if (sr.repetitions === 1) {
      sr.interval = 6;
    } else {
      sr.interval = Math.round(sr.interval * sr.easinessFactor);
    }
    sr.repetitions += 1;
  } else {
    sr.repetitions = 0;
    sr.interval = 1;
  }
  
  // Update easiness factor
  sr.easinessFactor = Math.max(1.3, sr.easinessFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  
  // Set next review date
  sr.nextReviewDate = new Date(Date.now() + sr.interval * 24 * 60 * 60 * 1000);
  
  // Update mastery level
  if (sr.repetitions >= 8 && sr.easinessFactor >= 2.5) {
    sr.masteryLevel = 'mastered';
    sr.isLearned = true;
  } else if (sr.repetitions >= 3) {
    sr.masteryLevel = 'review';
  } else if (sr.repetitions >= 1) {
    sr.masteryLevel = 'learning';
  }
  
  // Update quality
  sr.quality = quality;
  
  return this.save();
};

wordSchema.methods.isDueForReview = function() {
  return new Date() >= this.spacedRepetition.nextReviewDate;
};

wordSchema.methods.getSuccessRate = function() {
  const { totalReviews, successfulReviews } = this.spacedRepetition;
  return totalReviews > 0 ? (successfulReviews / totalReviews) * 100 : 0;
};

wordSchema.statics.getDueWords = function(userId, limit = 20) {
  return this.find({
    userId,
    'spacedRepetition.nextReviewDate': { $lte: new Date() },
    'spacedRepetition.isLearned': false
  })
  .sort({ 'spacedRepetition.nextReviewDate': 1 })
  .limit(limit);
};

wordSchema.statics.getLearningStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalWords: { $sum: 1 },
        learnedWords: {
          $sum: { $cond: ['$spacedRepetition.isLearned', 1, 0] }
        },
        masteredWords: {
          $sum: { $cond: [{ $eq: ['$spacedRepetition.masteryLevel', 'mastered'] }, 1, 0] }
        },
        averageSuccess: { $avg: '$spacedRepetition.quality' },
        totalReviews: { $sum: '$spacedRepetition.totalReviews' }
      }
    }
  ]);
  
  return stats[0] || {
    totalWords: 0,
    learnedWords: 0,
    masteredWords: 0,
    averageSuccess: 0,
    totalReviews: 0
  };
};

// Virtual for display name
wordSchema.virtual('displayText').get(function() {
  return `${this.originalText} → ${this.aiGenerated.translation}`;
});

// Transform JSON output
wordSchema.methods.toJSON = function() {
  const wordObject = this.toObject();
  return wordObject;
};

module.exports = mongoose.model('Word', wordSchema);