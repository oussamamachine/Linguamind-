

const express = require('express');
const router = express.Router();
const { body, query, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const User = require('../models/User');
const Word = require('../models/Word');
const Conversation = require('../models/Conversation');

// Validation middleware
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};


router.get('/dashboard',
  authenticateToken,
  async (req, res) => {
    try {
  const userId = req.user.userId;

      // Get user with progress data
      const user = await User.findById(userId)
        .select('progress learningProfile')
        .lean();

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Get recent activity stats
      const since7Days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const since30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const [vocabularyStats, conversationStats, weeklySeries, recentActivity] = await Promise.all([
        // Vocabulary stats (last 30 days)
        Word.aggregate([
          { $match: { userId: user._id } },
          {
            $group: {
              _id: null,
              totalWords: { $sum: 1 },
              masteredWords: {
                $sum: {
                  $cond: [{ $eq: ['$spacedRepetition.masteryLevel', 'mastered'] }, 1, 0]
                }
              },
              averageAccuracy: { $avg: '$spacedRepetition.quality' },
              recentReviews: {
                $sum: {
                  $cond: [
                    {
                      $gte: [ '$spacedRepetition.lastReviewDate', since30Days ]
                    },
                    1,
                    0
                  ]
                }
              }
            }
          }
        ]),

        // Conversation stats (last 30 days)
        Conversation.aggregate([
          {
            $match: {
              userId: user._id,
              createdAt: { $gte: since30Days }
            }
          },
          {
            $group: {
              _id: null,
              totalSessions: { $sum: 1 },
              totalDuration: { $sum: '$stats.sessionDuration' },
              totalMessages: { $sum: '$stats.messageCount' },
              averageEngagement: { $avg: '$stats.engagementScore' }
            }
          }
        ]),

        // Weekly series (last 7 days of reviews)
        Word.aggregate([
          {
            $match: {
              userId: user._id,
              'spacedRepetition.lastReviewDate': { $gte: since7Days }
            }
          },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$spacedRepetition.lastReviewDate' } },
              wordsReviewed: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ]),

        // Recent activity (last 10 reviews)
        Word.find({ userId: user._id, 'spacedRepetition.lastReviewDate': { $ne: null } })
          .sort({ 'spacedRepetition.lastReviewDate': -1 })
          .limit(10)
          .select('originalText aiGenerated.translation targetLanguage spacedRepetition.lastReviewDate')
          .lean()
      ]);

      // Calculate current streak
      const currentStreak = user.progress?.currentStreak || 0;
      const longestStreak = user.progress?.longestStreak || 0;

      // Today's study time (minutes) - fallback to 0 if not tracked
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Weekly goal
      const weeklyGoalTarget = user.learningProfile?.learningGoals?.weeklyGoal || 70;
      const weeklyMap = Object.fromEntries((weeklySeries || []).map(d => [d._id, d.wordsReviewed]));
      const weeklyProgressCount = Object.values(weeklyMap).reduce((s, v) => s + v, 0);

      const dashboard = {
        overview: {
          currentStreak,
          longestStreak,
          totalAchievements: user.progress?.achievements?.length || 0,
          studyTimeToday: 0,
          weeklyGoalTarget,
          weeklyProgressCount
        },
        vocabulary: vocabularyStats[0] || {
          totalWords: 0,
          masteredWords: 0,
          averageAccuracy: 0,
          recentReviews: 0
        },
        conversations: conversationStats[0] || {
          totalSessions: 0,
          totalDuration: 0,
          totalMessages: 0,
          averageEngagement: 0
        },
        weeklySeries: weeklySeries || [],
        recentActivity: (recentActivity || []).map(item => ({
          word: item.originalText,
          translation: item.aiGenerated?.translation,
          language: item.targetLanguage,
          time: item.spacedRepetition?.lastReviewDate
        })),
        recentAchievements: user.progress?.achievements?.slice(-3) || [],
        upcomingGoals: []
      };

      res.json({
        success: true,
        data: dashboard
      });

    } catch (error) {
      console.error('Get dashboard error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get dashboard data',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.get('/streaks',
  authenticateToken,
  async (req, res) => {
    try {
      const userId = req.user.userId;

      const user = await User.findById(userId)
        .select('progress')
        .lean();

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Calculate streak calendar (last 30 days) from word review activity
      const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const reviewActivity = await Word.aggregate([
        {
          $match: {
            userId: user._id,
            'spacedRepetition.lastReviewDate': { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$spacedRepetition.lastReviewDate' }
            },
            count: { $sum: 1 }
          }
        }
      ]);
      const activityMap = Object.fromEntries(reviewActivity.map(a => [a._id, a.count]));
      const streakCalendar = generateStreakCalendarFromMap(activityMap);

      const streakData = {
        current: user.progress?.currentStreak || 0,
        longest: user.progress?.longestStreak || 0,
        lastActive: user.progress?.lastActiveDate || null,
        calendar: streakCalendar,
        statistics: {
          activeDaysThisMonth: streakCalendar.filter(day => day.active).length,
          activeDaysThisWeek: streakCalendar.slice(-7).filter(day => day.active).length,
          averageSessionsPerDay: (streakCalendar.filter(d => d.active).reduce((s, d) => s + (d.studyTime ? 1 : 1), 0) / Math.max(1, streakCalendar.filter(d => d.active).length)).toFixed(1)
        }
      };

      res.json({
        success: true,
        data: streakData
      });

    } catch (error) {
      console.error('Get streaks error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get streak data',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.put('/streaks',
  authenticateToken,
  [
    body('activityType')
      .notEmpty()
      .isIn(['vocabulary', 'conversation', 'lesson', 'quiz'])
      .withMessage('Invalid activity type'),
    body('studyTime')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Study time must be a positive integer (minutes)'),
    body('wordsReviewed')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Words reviewed must be non-negative'),
    body('conversationMinutes')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Conversation minutes must be non-negative')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { activityType, studyTime = 5, wordsReviewed = 0, conversationMinutes = 0 } = req.body;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Ensure progress object exists
      user.progress = user.progress || {};

      // Update totals (minutes and words)
      user.progress.totalStudyTime = (user.progress.totalStudyTime || 0) + studyTime;
      user.progress.totalWordsLearned = (user.progress.totalWordsLearned || 0) + wordsReviewed;

      // Streak logic based on lastActiveDate
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      const lastActiveDate = user.progress.lastActiveDate ? new Date(user.progress.lastActiveDate) : null;
      user.progress.currentStreak = user.progress.currentStreak || 0;
      user.progress.longestStreak = user.progress.longestStreak || 0;

      if (!lastActiveDate) {
        user.progress.currentStreak = 1;
      } else if (lastActiveDate.getTime() === today.getTime()) {
        // already counted today, no change
      } else if (lastActiveDate.getTime() === yesterday.getTime()) {
        user.progress.currentStreak += 1;
      } else {
        user.progress.currentStreak = 1; // streak reset
      }

      user.progress.lastActiveDate = today;
      user.progress.longestStreak = Math.max(user.progress.longestStreak, user.progress.currentStreak);

      await user.save();

      res.json({
        success: true,
        data: {
          currentStreak: user.progress.currentStreak,
          longestStreak: user.progress.longestStreak,
          todayActivity: { activityType, studyTime, wordsReviewed, conversationMinutes, date: today },
          message: `Streak updated! Current: ${user.progress.currentStreak} days`
        }
      });

    } catch (error) {
      console.error('Update streak error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update streak',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.get('/vocabulary',
  authenticateToken,
  [
    query('timeframe')
      .optional()
      .isIn(['week', 'month', 'quarter', 'year'])
      .withMessage('Invalid timeframe'),
    query('language')
      .optional()
      .isLength({ min: 2, max: 10 })
      .withMessage('Language code must be 2-10 characters')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userObjectId = req.user._id; // ObjectId for aggregates
      const { timeframe = 'month', language } = req.query;

      const timeframes = { week: 7, month: 30, quarter: 90, year: 365 };
      const daysBack = timeframes[timeframe];
      const startDate = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000);

      const reviewedMatch = {
        userId: userObjectId,
        'spacedRepetition.lastReviewDate': { $gte: startDate }
      };
      if (language) reviewedMatch.targetLanguage = language;

      const [progressStats, accuracyTrends, categoryBreakdown] = await Promise.all([
        // Overall stats
        Word.aggregate([
          { $match: { userId: userObjectId } },
          {
            $group: {
              _id: null,
              totalWords: { $sum: 1 },
              masteredWords: { $sum: { $cond: [{ $eq: ['$spacedRepetition.masteryLevel', 'mastered'] }, 1, 0] } },
              learningWords: { $sum: { $cond: [{ $in: ['$spacedRepetition.masteryLevel', ['learning', 'review']] }, 1, 0] } },
              newWords: { $sum: { $cond: [{ $eq: ['$spacedRepetition.masteryLevel', 'new'] }, 1, 0] } },
              averageAccuracy: { $avg: '$spacedRepetition.quality' },
              averageEaseFactor: { $avg: '$spacedRepetition.easinessFactor' }
            }
          }
        ]),

        // Trends over time (by lastReviewDate)
        Word.aggregate([
          { $match: reviewedMatch },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$spacedRepetition.lastReviewDate' } },
              averageAccuracy: { $avg: '$spacedRepetition.quality' },
              wordsReviewed: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ]),

        // Category breakdown
        Word.aggregate([
          { $match: { userId: userObjectId } },
          {
            $group: {
              _id: { category: '$category', targetLanguage: '$targetLanguage' },
              count: { $sum: 1 },
              mastered: { $sum: { $cond: [{ $eq: ['$spacedRepetition.masteryLevel', 'mastered'] }, 1, 0] } },
              averageAccuracy: { $avg: '$spacedRepetition.quality' }
            }
          }
        ])
      ]);

      const overview = progressStats[0] || {
        totalWords: 0,
        masteredWords: 0,
        learningWords: 0,
        newWords: 0,
        averageAccuracy: 0,
        averageEaseFactor: 0
      };

      const vocabularyProgress = {
        overview,
        trends: accuracyTrends,
        categories: categoryBreakdown,
        masteryRate: overview.totalWords ? ((overview.masteredWords / overview.totalWords) * 100).toFixed(1) : 0
      };

      res.json({ success: true, data: vocabularyProgress });

    } catch (error) {
      console.error('Get vocabulary progress error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get vocabulary progress',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.get('/achievements',
  authenticateToken,
  async (req, res) => {
    try {
      const userId = req.user.userId;

      const user = await User.findById(userId)
        .select('progress')
        .lean();

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Available achievements with criteria
      const availableAchievements = [
        {
          id: 'first_word',
          name: 'First Steps',
          description: 'Learn your first word',
          icon: '🎯',
          category: 'vocabulary',
          criteria: { wordsLearned: 1 }
        },
        {
          id: 'vocabulary_10',
          name: 'Word Collector',
          description: 'Learn 10 words',
          icon: '📚',
          category: 'vocabulary',
          criteria: { wordsLearned: 10 }
        },
        {
          id: 'vocabulary_100',
          name: 'Vocabulary Master',
          description: 'Learn 100 words',
          icon: '🏆',
          category: 'vocabulary',
          criteria: { wordsLearned: 100 }
        },
        {
          id: 'streak_3',
          name: 'Consistent Learner',
          description: 'Maintain a 3-day learning streak',
          icon: '🔥',
          category: 'streak',
          criteria: { streak: 3 }
        },
        {
          id: 'streak_7',
          name: 'Weekly Warrior',
          description: 'Maintain a 7-day learning streak',
          icon: '⚡',
          category: 'streak',
          criteria: { streak: 7 }
        },
        {
          id: 'streak_30',
          name: 'Monthly Master',
          description: 'Maintain a 30-day learning streak',
          icon: '👑',
          category: 'streak',
          criteria: { streak: 30 }
        },
        {
          id: 'first_conversation',
          name: 'Conversation Starter',
          description: 'Complete your first AI conversation',
          icon: '💬',
          category: 'conversation',
          criteria: { conversations: 1 }
        },
        {
          id: 'study_time_60',
          name: 'Dedicated Student',
          description: 'Study for 60 minutes total',
          icon: '⏰',
          category: 'time',
          criteria: { studyTime: 60 }
        }
      ];

      // Check which achievements are unlocked
      const [vocabularyCount, conversationCount] = await Promise.all([
        Word.countDocuments({ userId }),
        Conversation.countDocuments({ userId })
      ]);

      const currentStats = {
        wordsLearned: vocabularyCount,
        streak: user.progress?.currentStreak || 0,
        conversations: conversationCount,
        studyTime: user.progress?.totalStudyTime || 0
      };

      const earnedNames = new Set((user.progress?.achievements || []).map(a => a.name));
      const achievementsWithStatus = availableAchievements.map(achievement => {
        const isEarned = earnedNames.has(achievement.name);
        const meetsRequirements = checkAchievementCriteria(achievement.criteria, currentStats);

        return {
          ...achievement,
          isEarned,
          canClaim: !isEarned && meetsRequirements,
          progress: calculateAchievementProgress(achievement.criteria, currentStats)
        };
      });

      res.json({
        success: true,
        data: {
          earned: achievementsWithStatus.filter(a => a.isEarned),
          available: achievementsWithStatus.filter(a => !a.isEarned),
          totalEarned: user.achievements?.length || 0,
          totalAvailable: availableAchievements.length
        }
      });

    } catch (error) {
      console.error('Get achievements error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get achievements',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// Helper functions
// Removed placeholder weekly goal calculator; now computed from reviews in last 7 days and user's weeklyGoal

function generateStreakCalendarFromMap(activityMap) {
  const calendar = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const key = d.toISOString().split('T')[0];
    const count = activityMap[key] || 0;
    calendar.push({
      date: key,
      active: count > 0,
      studyTime: count // proxy count as study units
    });
  }
  return calendar;
}

// calculateAverageSessionsPerDay removed in favor of simple proxy based on activity

function checkAchievementCriteria(criteria, currentStats) {
  return Object.entries(criteria).every(([key, requiredValue]) => {
    return currentStats[key] >= requiredValue;
  });
}

function calculateAchievementProgress(criteria, currentStats) {
  const progresses = Object.entries(criteria).map(([key, requiredValue]) => {
    const currentValue = currentStats[key] || 0;
    return Math.min(currentValue / requiredValue, 1);
  });
  
  return Math.min(...progresses);
}

module.exports = router;