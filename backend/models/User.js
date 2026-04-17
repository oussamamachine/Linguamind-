

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Authentication fields
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  
  // Profile information
  profile: {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true
    },
    avatar: {
      type: String,
      default: null
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters']
    },
    country: String,
    timezone: {
      type: String,
      default: 'UTC'
    }
  },

  // Learning preferences
  learningProfile: {
    nativeLanguage: {
      type: String,
      required: true,
      default: 'en'
    },
    targetLanguages: [{
      language: String,
      proficiencyLevel: {
        type: String,
        enum: ['beginner', 'elementary', 'intermediate', 'advanced', 'native'],
        default: 'beginner'
      },
      isActive: {
        type: Boolean,
        default: true
      }
    }],
    learningGoals: {
      dailyWordsTarget: {
        type: Number,
        default: 10
      },
      dailyTimeTarget: {
        type: Number, // in minutes
        default: 30
      },
      weeklyGoal: {
        type: Number,
        default: 70 // 10 words * 7 days
      }
    },
    preferences: {
      voiceGender: {
        type: String,
        enum: ['male', 'female', 'neutral'],
        default: 'neutral'
      },
      voiceSpeed: {
        type: Number,
        default: 1.0,
        min: 0.5,
        max: 2.0
      },
      enableSound: {
        type: Boolean,
        default: true
      },
      enableNotifications: {
        type: Boolean,
        default: true
      },
      theme: {
        type: String,
        enum: ['light', 'dark', 'system'],
        default: 'system'
      }
    }
  },

  subscription: {
    tier: {
      type: String,
      enum: ['free', 'premium', 'lifetime'],
      default: 'free'
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'cancelled', 'expired'],
      default: 'active'
    },
    startDate: Date,
    endDate: Date,
    stripeCustomerId: String,
    stripeSubscriptionId: String,
    paypalSubscriptionId: String
  },

  // Progress tracking
  progress: {
    totalWordsLearned: {
      type: Number,
      default: 0
    },
    currentStreak: {
      type: Number,
      default: 0
    },
    longestStreak: {
      type: Number,
      default: 0
    },
    lastActiveDate: {
      type: Date,
      default: Date.now
    },
    totalStudyTime: {
      type: Number, // in minutes
      default: 0
    },
    level: {
      type: Number,
      default: 1
    },
    experience: {
      type: Number,
      default: 0
    },
    achievements: [{
      name: String,
      description: String,
      unlockedAt: Date,
      icon: String
    }]
  },

  // Account status
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  
  // Timestamps
  lastLogin: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ 'subscription.status': 1 });
userSchema.index({ 'progress.lastActiveDate': 1 });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  // Only hash password if it's modified
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Update the updatedAt field before saving
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

userSchema.methods.hasPremiumAccess = function() {
  const { tier, status, endDate } = this.subscription;
  
  if (tier === 'lifetime') return true;
  if (tier === 'free') return false;
  
  if (tier === 'premium' && status === 'active') {
    if (!endDate) return true;
    return new Date() < endDate;
  }
  
  return false;
};

userSchema.methods.updateStreak = function() {
  const today = new Date();
  const lastActive = this.progress.lastActiveDate;
  
  if (!lastActive) {
    this.progress.currentStreak = 1;
    this.progress.longestStreak = Math.max(1, this.progress.longestStreak);
    this.progress.lastActiveDate = today;
    return this.save();
  }
  
  const diffTime = today.getTime() - lastActive.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 1) {
    // Consecutive day
    this.progress.currentStreak += 1;
    this.progress.longestStreak = Math.max(this.progress.currentStreak, this.progress.longestStreak);
  } else if (diffDays > 1) {
    // Streak broken
    this.progress.currentStreak = 1;
  }
  
  this.progress.lastActiveDate = today;
  return this.save();
};

userSchema.statics.findPremiumUsers = function() {
  return this.find({
    'subscription.tier': { $in: ['premium', 'lifetime'] },
    'subscription.status': 'active'
  });
};

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.profile.firstName} ${this.profile.lastName}`;
});

// Transform JSON output (remove sensitive fields)
userSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  // Expose a stable `id` in addition to Mongo `_id` for frontend convenience
  if (!userObject.id && userObject._id) {
    userObject.id = userObject._id.toString();
  }
  delete userObject.password;
  delete userObject.verificationToken;
  delete userObject.passwordResetToken;
  delete userObject.passwordResetExpires;
  return userObject;
};

module.exports = mongoose.model('User', userSchema);