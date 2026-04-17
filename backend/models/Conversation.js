

const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  // Session information
  sessionId: {
    type: String,
    required: [true, 'Session ID is required'],
    unique: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  
  // Conversation metadata
  title: {
    type: String,
    default: 'AI Tutor Session'
  },
  topic: {
    type: String,
    enum: ['general', 'vocabulary', 'grammar', 'pronunciation', 'culture', 'business', 'travel', 'casual'],
    default: 'general'
  },
  targetLanguage: {
    type: String,
    required: [true, 'Target language is required'],
    lowercase: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'elementary', 'intermediate', 'advanced'],
    default: 'beginner'
  },

  // Messages in the conversation
  messages: [{
    id: {
      type: String,
      required: true
    },
    sender: {
      type: String,
      enum: ['user', 'ai'],
      required: true
    },
    content: {
      text: {
        type: String,
        required: true
      },
      audioUrl: String,
      audioProvider: String,
      audioDuration: Number
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    
    // AI-specific message data
    aiData: {
      corrections: [{
        original: String,
        corrected: String,
        explanation: String,
        type: {
          type: String,
          enum: ['grammar', 'spelling', 'vocabulary', 'pronunciation']
        }
      }],
      suggestions: [String],
      sentiment: {
        type: String,
        enum: ['positive', 'neutral', 'negative']
      },
      confidence: {
        type: Number,
        min: 0,
        max: 1
      }
    },
    
    // User-specific message data
    userData: {
      isCorrect: Boolean,
      needsHelp: Boolean,
      difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard']
      }
    }
  }],

  // Session statistics
  stats: {
    messageCount: {
      type: Number,
      default: 0
    },
    userMessageCount: {
      type: Number,
      default: 0
    },
    aiMessageCount: {
      type: Number,
      default: 0
    },
    correctionsCount: {
      type: Number,
      default: 0
    },
    averageResponseTime: {
      type: Number,
      default: 0 // in milliseconds
    },
    sessionDuration: {
      type: Number,
      default: 0 // in seconds
    },
    wordsLearned: {
      type: Number,
      default: 0
    }
  },

  // AI tutor configuration
  aiConfig: {
    personality: {
      type: String,
      enum: ['friendly', 'professional', 'encouraging', 'strict', 'casual'],
      default: 'friendly'
    },
    correctionLevel: {
      type: String,
      enum: ['none', 'minimal', 'moderate', 'detailed'],
      default: 'moderate'
    },
    responseStyle: {
      type: String,
      enum: ['brief', 'detailed', 'conversational'],
      default: 'conversational'
    },
    focusAreas: [{
      type: String,
      enum: ['grammar', 'vocabulary', 'pronunciation', 'fluency', 'culture']
    }]
  },

  // Session status
  status: {
    type: String,
    enum: ['active', 'paused', 'completed', 'archived'],
    default: 'active'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  endedAt: Date,
  lastActivity: {
    type: Date,
    default: Date.now
  },

  // Premium features
  isPremium: {
    type: Boolean,
    default: false
  },
  voiceEnabled: {
    type: Boolean,
    default: false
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

// Indexes
conversationSchema.index({ userId: 1, status: 1 });
conversationSchema.index({ sessionId: 1 });
conversationSchema.index({ userId: 1, lastActivity: -1 });
conversationSchema.index({ 'messages.timestamp': 1 });

// Pre-save middleware
conversationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  this.lastActivity = Date.now();
  
  // Update message counts
  if (this.messages) {
    this.stats.messageCount = this.messages.length;
    this.stats.userMessageCount = this.messages.filter(msg => msg.sender === 'user').length;
    this.stats.aiMessageCount = this.messages.filter(msg => msg.sender === 'ai').length;
    
    // Count corrections
    this.stats.correctionsCount = this.messages.reduce((count, msg) => {
      return count + (msg.aiData && msg.aiData.corrections ? msg.aiData.corrections.length : 0);
    }, 0);
  }
  
  next();
});

conversationSchema.methods.addMessage = function(messageData) {
  const message = {
    id: new mongoose.Types.ObjectId().toString(),
    sender: messageData.sender,
    content: {
      text: messageData.text,
      audioUrl: messageData.audioUrl,
      audioProvider: messageData.audioProvider,
      audioDuration: messageData.audioDuration
    },
    timestamp: new Date(),
    aiData: messageData.aiData || {},
    userData: messageData.userData || {}
  };
  
  this.messages.push(message);
  return this.save();
};

conversationSchema.methods.endSession = function() {
  this.status = 'completed';
  this.endedAt = new Date();
  this.isActive = false;
  
  // Calculate session duration
  if (this.startedAt && this.endedAt) {
    this.stats.sessionDuration = Math.round((this.endedAt - this.startedAt) / 1000);
  }
  
  return this.save();
};

conversationSchema.methods.getContext = function(messageLimit = 10) {
  const recentMessages = this.messages
    .slice(-messageLimit)
    .map(msg => ({
      sender: msg.sender,
      text: msg.content.text,
      timestamp: msg.timestamp
    }));
  
  return {
    topic: this.topic,
    targetLanguage: this.targetLanguage,
    difficulty: this.difficulty,
    recentMessages,
    correctionLevel: this.aiConfig.correctionLevel,
    personality: this.aiConfig.personality
  };
};

conversationSchema.methods.getEngagementScore = function() {
  const messageCount = this.stats.userMessageCount;
  const duration = this.stats.sessionDuration;
  const corrections = this.stats.correctionsCount;
  
  // Simple engagement calculation
  let score = 0;
  
  if (messageCount > 0) score += Math.min(messageCount * 2, 20);
  if (duration > 0) score += Math.min(duration / 60, 15); // minutes to score
  if (corrections > 0) score += Math.min(corrections, 10);
  
  return Math.min(score, 100);
};

conversationSchema.statics.getActiveConversations = function(userId) {
  return this.find({
    userId,
    status: 'active',
    isActive: true
  }).sort({ lastActivity: -1 });
};

conversationSchema.statics.getUserStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalSessions: { $sum: 1 },
        completedSessions: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        totalMessages: { $sum: '$stats.messageCount' },
        totalCorrections: { $sum: '$stats.correctionsCount' },
        averageSessionDuration: { $avg: '$stats.sessionDuration' },
        totalStudyTime: { $sum: '$stats.sessionDuration' }
      }
    }
  ]);
  
  return stats[0] || {
    totalSessions: 0,
    completedSessions: 0,
    totalMessages: 0,
    totalCorrections: 0,
    averageSessionDuration: 0,
    totalStudyTime: 0
  };
};

// Virtual for session duration in minutes
conversationSchema.virtual('sessionDurationMinutes').get(function() {
  return Math.round(this.stats.sessionDuration / 60);
});

// Transform JSON output
conversationSchema.methods.toJSON = function() {
  const conversationObject = this.toObject();
  return conversationObject;
};

module.exports = mongoose.model('Conversation', conversationSchema);