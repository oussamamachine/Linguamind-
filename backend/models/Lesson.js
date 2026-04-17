

const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  // Basic lesson information
  title: {
    type: String,
    required: [true, 'Lesson title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Lesson description is required']
  },
  type: {
    type: String,
    enum: ['vocabulary', 'grammar', 'conversation', 'listening', 'pronunciation', 'mixed'],
    required: [true, 'Lesson type is required']
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'elementary', 'intermediate', 'advanced'],
    required: [true, 'Difficulty level is required']
  },
  estimatedDuration: {
    type: Number, // in minutes
    required: [true, 'Estimated duration is required']
  },

  // User and language information
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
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

  // Lesson content
  content: {
    introduction: String,
    objectives: [String],
    exercises: [{
      id: String,
      type: {
        type: String,
        enum: ['multiple-choice', 'fill-blank', 'translation', 'matching', 'listening', 'speaking']
      },
      question: String,
      options: [String], // For multiple choice
      correctAnswer: String,
      explanation: String,
      hints: [String],
      audioUrl: String,
      points: {
        type: Number,
        default: 10
      }
    }],
    vocabulary: [{
      wordId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Word'
      },
      word: String,
      translation: String,
      definition: String,
      examples: [String]
    }],
    conclusion: String
  },

  // AI generation metadata
  aiGenerated: {
    isGenerated: {
      type: Boolean,
      default: true
    },
    prompt: String,
    model: String,
    generationTime: Date,
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.8
    }
  },

  // Progress and performance tracking
  progress: {
    isCompleted: {
      type: Boolean,
      default: false
    },
    startedAt: Date,
    completedAt: Date,
    totalScore: {
      type: Number,
      default: 0
    },
    maxScore: {
      type: Number,
      default: 0
    },
    accuracy: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    timeSpent: {
      type: Number, // in seconds
      default: 0
    },
    attemptsCount: {
      type: Number,
      default: 0
    },
    exerciseResults: [{
      exerciseId: String,
      isCorrect: Boolean,
      userAnswer: String,
      timeSpent: Number, // in seconds
      attempts: Number
    }]
  },

  // Scheduling and availability
  scheduling: {
    isDaily: {
      type: Boolean,
      default: false
    },
    scheduledDate: Date,
    availableFrom: {
      type: Date,
      default: Date.now
    },
    availableUntil: Date,
    isActive: {
      type: Boolean,
      default: true
    }
  },

  // Premium and access control
  isPremium: {
    type: Boolean,
    default: false
  },
  isPublic: {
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
lessonSchema.index({ userId: 1, 'scheduling.scheduledDate': 1 });
lessonSchema.index({ userId: 1, type: 1, difficulty: 1 });
lessonSchema.index({ userId: 1, 'progress.isCompleted': 1 });
lessonSchema.index({ 'scheduling.isDaily': 1, 'scheduling.isActive': 1 });

// Pre-save middleware
lessonSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate max score
  if (this.content && this.content.exercises) {
    this.progress.maxScore = this.content.exercises.reduce((total, exercise) => {
      return total + (exercise.points || 10);
    }, 0);
  }
  
  next();
});

lessonSchema.methods.startLesson = function() {
  if (!this.progress.startedAt) {
    this.progress.startedAt = new Date();
    this.progress.attemptsCount += 1;
    return this.save();
  }
  return Promise.resolve(this);
};

lessonSchema.methods.completeLesson = function(results = []) {
  this.progress.isCompleted = true;
  this.progress.completedAt = new Date();
  
  if (results.length > 0) {
    this.progress.exerciseResults = results;
    
    // Calculate total score and accuracy
    let totalScore = 0;
    let correctAnswers = 0;
    
    results.forEach(result => {
      if (result.isCorrect) {
        const exercise = this.content.exercises.find(ex => ex.id === result.exerciseId);
        totalScore += exercise ? exercise.points : 10;
        correctAnswers += 1;
      }
    });
    
    this.progress.totalScore = totalScore;
    this.progress.accuracy = results.length > 0 ? (correctAnswers / results.length) * 100 : 0;
  }
  
  return this.save();
};

lessonSchema.methods.calculateTimeSpent = function() {
  if (this.progress.startedAt && this.progress.completedAt) {
    this.progress.timeSpent = Math.round(
      (this.progress.completedAt - this.progress.startedAt) / 1000
    );
  }
  return this.progress.timeSpent;
};

lessonSchema.statics.getDailyLesson = function(userId, targetLanguage) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  return this.findOne({
    userId,
    targetLanguage,
    'scheduling.isDaily': true,
    'scheduling.scheduledDate': {
      $gte: today,
      $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
    }
  });
};

lessonSchema.statics.getUserProgress = async function(userId) {
  const stats = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalLessons: { $sum: 1 },
        completedLessons: {
          $sum: { $cond: ['$progress.isCompleted', 1, 0] }
        },
        averageAccuracy: {
          $avg: '$progress.accuracy'
        },
        totalTimeSpent: {
          $sum: '$progress.timeSpent'
        },
        totalScore: {
          $sum: '$progress.totalScore'
        }
      }
    }
  ]);
  
  return stats[0] || {
    totalLessons: 0,
    completedLessons: 0,
    averageAccuracy: 0,
    totalTimeSpent: 0,
    totalScore: 0
  };
};

module.exports = mongoose.model('Lesson', lessonSchema);