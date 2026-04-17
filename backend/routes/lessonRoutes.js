

const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const { authenticateToken, requirePremium } = require('../middleware/auth');
const Lesson = require('../models/Lesson');
const User = require('../models/User');
const aiTutorService = require('../services/aiTutorService');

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


router.get('/daily',
  authenticateToken,
  [
    query('targetLanguage')
      .optional()
      .isLength({ min: 2, max: 10 })
      .withMessage('Language code must be 2-10 characters'),
    query('difficulty')
      .optional()
      .isIn(['beginner', 'intermediate', 'advanced'])
      .withMessage('Invalid difficulty level')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { targetLanguage, difficulty } = req.query;

      // Get user preferences
      const user = await User.findById(userId).select('preferences learningProgress');
      const userLanguage = targetLanguage || user?.preferences?.targetLanguages?.[0] || 'arabic';
      const userDifficulty = difficulty || user?.preferences?.difficulty || 'beginner';

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      let todayLesson = await Lesson.findOne({
        userId,
        targetLanguage: userLanguage,
        createdAt: { $gte: today, $lt: tomorrow },
        type: 'daily'
      });

      // Generate new lesson if none exists
      if (!todayLesson) {
        const lessonContent = await aiTutorService.generateLesson({
          userId,
          targetLanguage: userLanguage,
          difficulty: userDifficulty,
          type: 'daily',
          preferences: user?.preferences || {}
        });

        todayLesson = new Lesson({
          userId,
          title: lessonContent.title,
          description: lessonContent.description,
          targetLanguage: userLanguage,
          difficulty: userDifficulty,
          type: 'daily',
          category: lessonContent.category || 'general',
          content: lessonContent.content,
          exercises: lessonContent.exercises || [],
          estimatedDuration: lessonContent.estimatedDuration || 15,
          aiGenerated: true,
          aiPrompt: lessonContent.prompt
        });

        await todayLesson.save();
      }

      res.json({
        success: true,
        data: todayLesson
      });

    } catch (error) {
      console.error('Get daily lesson error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get daily lesson',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.post('/generate',
  authenticateToken,
  [
    body('targetLanguage')
      .notEmpty()
      .isLength({ min: 2, max: 10 })
      .withMessage('Valid target language is required'),
    body('difficulty')
      .notEmpty()
      .isIn(['beginner', 'intermediate', 'advanced'])
      .withMessage('Valid difficulty level is required'),
    body('category')
      .notEmpty()
      .isIn(['grammar', 'vocabulary', 'conversation', 'pronunciation', 'culture', 'business', 'travel'])
      .withMessage('Valid category is required'),
    body('topic')
      .optional()
      .isString()
      .isLength({ min: 1, max: 200 })
      .withMessage('Topic must be 1-200 characters'),
    body('duration')
      .optional()
      .isInt({ min: 5, max: 60 })
      .withMessage('Duration must be between 5-60 minutes'),
    body('focusAreas')
      .optional()
      .isArray()
      .withMessage('Focus areas must be an array')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { 
        targetLanguage, 
        difficulty, 
        category, 
        topic, 
        duration = 15,
        focusAreas = []
      } = req.body;

      // Check user's subscription for generation limits
      const user = await User.findById(userId).select('subscription preferences');
      const isPremium = user?.subscription?.status === 'active';

      // Free users are limited to 1 generated lesson per day
      if (!isPremium) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayLessonsCount = await Lesson.countDocuments({
          userId,
          createdAt: { $gte: today },
          aiGenerated: true
        });

        if (todayLessonsCount >= 1) {
          return res.status(429).json({
            success: false,
            message: 'Daily lesson generation limit reached. Upgrade to Premium for unlimited lessons.',
            code: 'GENERATION_LIMIT_EXCEEDED'
          });
        }
      }

      // Generate lesson content
      const lessonContent = await aiTutorService.generateLesson({
        userId,
        targetLanguage,
        difficulty,
        category,
        topic,
        duration,
        focusAreas,
        preferences: user?.preferences || {}
      });

      // Create lesson
      const lesson = new Lesson({
        userId,
        title: lessonContent.title,
        description: lessonContent.description,
        targetLanguage,
        difficulty,
        type: 'custom',
        category,
        content: lessonContent.content,
        exercises: lessonContent.exercises || [],
        estimatedDuration: duration,
        aiGenerated: true,
        aiPrompt: lessonContent.prompt,
        metadata: {
          topic,
          focusAreas,
          generatedAt: new Date()
        }
      });

      await lesson.save();

      res.json({
        success: true,
        data: lesson,
        message: 'Lesson generated successfully'
      });

    } catch (error) {
      console.error('Generate lesson error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate lesson',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.get('/:lessonId',
  authenticateToken,
  [
    param('lessonId')
      .notEmpty()
      .isMongoId()
      .withMessage('Valid lesson ID is required')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { lessonId } = req.params;

      const lesson = await Lesson.findOne({
        _id: lessonId,
        userId
      });

      if (!lesson) {
        return res.status(404).json({
          success: false,
          message: 'Lesson not found'
        });
      }

      res.json({
        success: true,
        data: lesson
      });

    } catch (error) {
      console.error('Get lesson error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get lesson',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.post('/:lessonId/start',
  authenticateToken,
  [
    param('lessonId')
      .notEmpty()
      .isMongoId()
      .withMessage('Valid lesson ID is required')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { lessonId } = req.params;

      const lesson = await Lesson.findOne({
        _id: lessonId,
        userId
      });

      if (!lesson) {
        return res.status(404).json({
          success: false,
          message: 'Lesson not found'
        });
      }

      // Check if lesson is already completed
      if (lesson.progress.status === 'completed') {
        return res.status(400).json({
          success: false,
          message: 'Lesson already completed'
        });
      }

      // Start the lesson
      lesson.progress.status = 'in_progress';
      lesson.progress.startedAt = new Date();
      lesson.progress.currentExercise = 0;

      // Reset exercise progress
      lesson.exercises.forEach(exercise => {
        exercise.completed = false;
        exercise.attempts = [];
      });

      await lesson.save();

      // Log learning activity
      await User.findByIdAndUpdate(userId, {
        $inc: {
          'learningProgress.totalLessonsStarted': 1
        }
      });

      res.json({
        success: true,
        data: {
          lessonId: lesson._id,
          status: lesson.progress.status,
          currentExercise: lesson.progress.currentExercise,
          totalExercises: lesson.exercises.length,
          estimatedDuration: lesson.estimatedDuration
        },
        message: 'Lesson started successfully'
      });

    } catch (error) {
      console.error('Start lesson error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to start lesson',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.put('/:lessonId/progress',
  authenticateToken,
  [
    param('lessonId')
      .notEmpty()
      .isMongoId()
      .withMessage('Valid lesson ID is required'),
    body('currentExercise')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Current exercise must be non-negative integer'),
    body('timeSpent')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Time spent must be non-negative integer'),
    body('notes')
      .optional()
      .isString()
      .isLength({ max: 1000 })
      .withMessage('Notes must be max 1000 characters')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { lessonId } = req.params;
      const { currentExercise, timeSpent, notes } = req.body;

      const lesson = await Lesson.findOne({
        _id: lessonId,
        userId
      });

      if (!lesson) {
        return res.status(404).json({
          success: false,
          message: 'Lesson not found'
        });
      }

      if (lesson.progress.status !== 'in_progress') {
        return res.status(400).json({
          success: false,
          message: 'Lesson is not in progress'
        });
      }

      // Update progress
      if (currentExercise !== undefined) {
        lesson.progress.currentExercise = Math.min(currentExercise, lesson.exercises.length);
      }

      if (timeSpent !== undefined) {
        lesson.progress.timeSpent += timeSpent;
      }

      if (notes) {
        lesson.progress.notes = notes;
      }

      lesson.progress.lastUpdated = new Date();

      await lesson.save();

      res.json({
        success: true,
        data: {
          currentExercise: lesson.progress.currentExercise,
          timeSpent: lesson.progress.timeSpent,
          completedExercises: lesson.exercises.filter(ex => ex.completed).length,
          totalExercises: lesson.exercises.length
        },
        message: 'Progress updated successfully'
      });

    } catch (error) {
      console.error('Update lesson progress error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update lesson progress',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.post('/:lessonId/complete',
  authenticateToken,
  [
    param('lessonId')
      .notEmpty()
      .isMongoId()
      .withMessage('Valid lesson ID is required'),
    body('rating')
      .optional()
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1-5'),
    body('feedback')
      .optional()
      .isString()
      .isLength({ max: 1000 })
      .withMessage('Feedback must be max 1000 characters'),
    body('finalTimeSpent')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Final time spent must be non-negative')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { lessonId } = req.params;
      const { rating, feedback, finalTimeSpent } = req.body;

      const lesson = await Lesson.findOne({
        _id: lessonId,
        userId
      });

      if (!lesson) {
        return res.status(404).json({
          success: false,
          message: 'Lesson not found'
        });
      }

      if (lesson.progress.status === 'completed') {
        return res.status(400).json({
          success: false,
          message: 'Lesson already completed'
        });
      }

      // Complete the lesson
      lesson.progress.status = 'completed';
      lesson.progress.completedAt = new Date();
      lesson.progress.currentExercise = lesson.exercises.length;

      if (finalTimeSpent !== undefined) {
        lesson.progress.timeSpent = finalTimeSpent;
      }

      if (rating) lesson.progress.rating = rating;
      if (feedback) lesson.progress.feedback = feedback;

      // Calculate completion score
      const completedExercises = lesson.exercises.filter(ex => ex.completed).length;
      const completionScore = Math.round((completedExercises / lesson.exercises.length) * 100);
      lesson.progress.completionScore = completionScore;

      await lesson.save();

      // Update user statistics
      const studyTimeMinutes = Math.ceil(lesson.progress.timeSpent / 60);
      await User.findByIdAndUpdate(userId, {
        $inc: {
          'learningProgress.totalLessonsCompleted': 1,
          'learningProgress.totalStudyTime': studyTimeMinutes
        }
      });

      // Log daily activity for streak tracking
      await updateDailyActivity(userId, 'lesson', studyTimeMinutes);

      res.json({
        success: true,
        data: {
          lessonId: lesson._id,
          completionScore,
          timeSpent: lesson.progress.timeSpent,
          rating: lesson.progress.rating,
          completedAt: lesson.progress.completedAt
        },
        message: 'Lesson completed successfully!'
      });

    } catch (error) {
      console.error('Complete lesson error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to complete lesson',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.get('/history',
  authenticateToken,
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1-50'),
    query('status')
      .optional()
      .isIn(['not_started', 'in_progress', 'completed'])
      .withMessage('Invalid status'),
    query('category')
      .optional()
      .isIn(['grammar', 'vocabulary', 'conversation', 'pronunciation', 'culture', 'business', 'travel'])
      .withMessage('Invalid category'),
    query('targetLanguage')
      .optional()
      .isLength({ min: 2, max: 10 })
      .withMessage('Invalid language code')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const {
        page = 1,
        limit = 10,
        status,
        category,
        targetLanguage
      } = req.query;

      // Build query
      const query = { userId };
      if (status) query['progress.status'] = status;
      if (category) query.category = category;
      if (targetLanguage) query.targetLanguage = targetLanguage;

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [lessons, totalCount] = await Promise.all([
        Lesson.find(query)
          .select('-content -exercises') // Exclude heavy content for list view
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Lesson.countDocuments(query)
      ]);

      res.json({
        success: true,
        data: {
          lessons,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / parseInt(limit)),
            totalItems: totalCount,
            itemsPerPage: parseInt(limit)
          }
        }
      });

    } catch (error) {
      console.error('Get lesson history error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get lesson history',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.post('/:lessonId/exercises/:exerciseId/submit',
  authenticateToken,
  [
    param('lessonId')
      .notEmpty()
      .isMongoId()
      .withMessage('Valid lesson ID is required'),
    param('exerciseId')
      .notEmpty()
      .withMessage('Exercise ID is required'),
    body('answer')
      .notEmpty()
      .withMessage('Answer is required'),
    body('timeSpent')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Time spent must be non-negative')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { lessonId, exerciseId } = req.params;
      const { answer, timeSpent = 0 } = req.body;

      const lesson = await Lesson.findOne({
        _id: lessonId,
        userId
      });

      if (!lesson) {
        return res.status(404).json({
          success: false,
          message: 'Lesson not found'
        });
      }

      // Find exercise
      const exercise = lesson.exercises.find(ex => ex._id.toString() === exerciseId);
      if (!exercise) {
        return res.status(404).json({
          success: false,
          message: 'Exercise not found'
        });
      }

      // Check answer
      const isCorrect = await checkExerciseAnswer(exercise, answer);
      
      // Record attempt
      const attempt = {
        answer,
        isCorrect,
        timeSpent,
        timestamp: new Date()
      };
      
      exercise.attempts.push(attempt);
      
      if (isCorrect) {
        exercise.completed = true;
        exercise.completedAt = new Date();
      }

      // Update lesson progress
      const completedExercises = lesson.exercises.filter(ex => ex.completed).length;
      lesson.progress.exercisesCompleted = completedExercises;

      await lesson.save();

      res.json({
        success: true,
        data: {
          isCorrect,
          correctAnswer: exercise.correctAnswer,
          explanation: exercise.explanation,
          attempts: exercise.attempts.length,
          completed: exercise.completed,
          lessonProgress: {
            completedExercises,
            totalExercises: lesson.exercises.length
          }
        }
      });

    } catch (error) {
      console.error('Submit exercise answer error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to submit answer',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.get('/categories',
  async (req, res) => {
    try {
      const categories = [
        {
          id: 'grammar',
          name: 'Grammar',
          description: 'Learn grammar rules and structures',
          icon: '📝',
          difficulty: ['beginner', 'intermediate', 'advanced']
        },
        {
          id: 'vocabulary',
          name: 'Vocabulary',
          description: 'Expand your word knowledge',
          icon: '📚',
          difficulty: ['beginner', 'intermediate', 'advanced']
        },
        {
          id: 'conversation',
          name: 'Conversation',
          description: 'Practice real-world conversations',
          icon: '💬',
          difficulty: ['intermediate', 'advanced']
        },
        {
          id: 'pronunciation',
          name: 'Pronunciation',
          description: 'Improve your speaking skills',
          icon: '🗣️',
          difficulty: ['beginner', 'intermediate', 'advanced']
        },
        {
          id: 'culture',
          name: 'Culture',
          description: 'Learn about language and culture',
          icon: '🌍',
          difficulty: ['intermediate', 'advanced']
        },
        {
          id: 'business',
          name: 'Business',
          description: 'Professional language skills',
          icon: '💼',
          difficulty: ['intermediate', 'advanced']
        },
        {
          id: 'travel',
          name: 'Travel',
          description: 'Essential phrases for travelers',
          icon: '✈️',
          difficulty: ['beginner', 'intermediate']
        }
      ];

      res.json({
        success: true,
        data: categories
      });

    } catch (error) {
      console.error('Get categories error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get categories',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// Helper functions
async function checkExerciseAnswer(exercise, userAnswer) {
  const correctAnswer = exercise.correctAnswer.toLowerCase().trim();
  const userAnswerClean = userAnswer.toLowerCase().trim();
  
  // Simple exact match for now - could implement fuzzy matching
  if (exercise.type === 'multiple_choice') {
    return userAnswerClean === correctAnswer;
  } else if (exercise.type === 'fill_blank' || exercise.type === 'translation') {
    // Allow for minor variations
    return userAnswerClean === correctAnswer || 
           exercise.acceptableAnswers?.some(alt => alt.toLowerCase().trim() === userAnswerClean);
  }
  
  return userAnswerClean === correctAnswer;
}

async function updateDailyActivity(userId, activityType, studyTime) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const user = await User.findById(userId);
    let todayActivity = user.learningProgress.dailyActivity.find(
      activity => activity.date.getTime() === today.getTime()
    );

    if (!todayActivity) {
      todayActivity = {
        date: today,
        studyTime: 0,
        lessonsCompleted: 0
      };
      user.learningProgress.dailyActivity.push(todayActivity);
    }

    todayActivity.studyTime += studyTime;
    if (activityType === 'lesson') {
      todayActivity.lessonsCompleted += 1;
    }

    await user.save();
  } catch (error) {
    console.error('Update daily activity error:', error);
  }
}

module.exports = router;