

const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const { authenticateToken, requirePremium } = require('../middleware/auth');
const conversationService = require('../services/conversationService');
const User = require('../models/User');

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


router.post('/start',
  authenticateToken,
  [
    body('topic')
      .optional()
      .isIn(['general', 'vocabulary', 'grammar', 'pronunciation', 'culture', 'business', 'travel', 'casual'])
      .withMessage('Invalid topic'),
    body('targetLanguage')
      .notEmpty()
      .withMessage('Target language is required')
      .isLength({ min: 2, max: 10 })
      .withMessage('Language code must be 2-10 characters'),
    body('difficulty')
      .optional()
      .isIn(['beginner', 'intermediate', 'advanced'])
      .withMessage('Invalid difficulty level'),
    body('personality')
      .optional()
      .isIn(['friendly', 'professional', 'encouraging', 'strict', 'humorous'])
      .withMessage('Invalid personality type'),
    body('correctionLevel')
      .optional()
      .isIn(['none', 'light', 'moderate', 'strict'])
      .withMessage('Invalid correction level'),
    body('focusAreas')
      .optional()
      .isArray()
      .withMessage('Focus areas must be an array'),
    body('focusAreas.*')
      .optional()
      .isIn(['grammar', 'vocabulary', 'pronunciation', 'fluency', 'culture'])
      .withMessage('Invalid focus area')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const sessionConfig = req.body;

      // Check if user has premium for advanced features
      const user = await User.findById(userId);
      const isPremium = user?.subscription?.status === 'active';

      if (!isPremium) {
        // Limit free users to basic features
        sessionConfig.personality = 'friendly';
        sessionConfig.correctionLevel = 'moderate';
        sessionConfig.focusAreas = ['grammar', 'vocabulary'];
      }

      const conversation = await conversationService.startSession(userId, sessionConfig);

      res.json({
        success: true,
        data: {
          sessionId: conversation.sessionId,
          topic: conversation.topic,
          targetLanguage: conversation.targetLanguage,
          difficulty: conversation.difficulty,
          aiConfig: conversation.aiConfig,
          status: conversation.status,
          welcomeMessage: conversation.messages.length > 0 ? 
            conversation.messages[conversation.messages.length - 1] : null
        }
      });

    } catch (error) {
      console.error('Start conversation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to start conversation',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.post('/:sessionId/messages',
  authenticateToken,
  [
    param('sessionId')
      .notEmpty()
      .withMessage('Session ID is required'),
    body('message')
      .notEmpty()
      .withMessage('Message is required')
      .isLength({ min: 1, max: 1000 })
      .withMessage('Message must be 1-1000 characters'),
    body('needsHelp')
      .optional()
      .isBoolean()
      .withMessage('needsHelp must be boolean'),
    body('difficulty')
      .optional()
      .isIn(['easy', 'medium', 'hard'])
      .withMessage('Invalid difficulty')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const { sessionId } = req.params;
      const { message, needsHelp = false, difficulty = 'medium' } = req.body;
      const userId = req.user.userId;

      const messageData = {
        sessionId,
        message,
        userId,
        needsHelp,
        difficulty
      };

      const response = await conversationService.handleMessage(messageData);

      res.json({
        success: true,
        data: response
      });

    } catch (error) {
      console.error('Send message error:', error);
      
      if (error.message.includes('not found') || error.message.includes('not active')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to send message',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.get('/:sessionId',
  authenticateToken,
  [
    param('sessionId')
      .notEmpty()
      .withMessage('Session ID is required'),
    query('includeMessages')
      .optional()
      .isBoolean()
      .withMessage('includeMessages must be boolean')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const { sessionId } = req.params;
      const { includeMessages = true } = req.query;
      const userId = req.user.userId;

      const conversation = await conversationService.getConversationDetail(sessionId, userId);

      // Remove detailed message content if not requested
      if (!includeMessages) {
        conversation.messages = conversation.messages.map(msg => ({
          id: msg.id,
          sender: msg.sender,
          timestamp: msg.timestamp,
          text: msg.text.substring(0, 100) + (msg.text.length > 100 ? '...' : '')
        }));
      }

      res.json({
        success: true,
        data: conversation
      });

    } catch (error) {
      console.error('Get conversation error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to get conversation',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.put('/:sessionId/end',
  authenticateToken,
  [
    param('sessionId')
      .notEmpty()
      .withMessage('Session ID is required')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user.userId;

      const result = await conversationService.endSession(sessionId, userId);

      res.json({
        success: true,
        data: result,
        message: 'Conversation ended successfully'
      });

    } catch (error) {
      console.error('End conversation error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to end conversation',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.put('/:sessionId/resume',
  authenticateToken,
  [
    param('sessionId')
      .notEmpty()
      .withMessage('Session ID is required')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user.userId;

      const conversation = await conversationService.resumeSession(sessionId, userId);

      res.json({
        success: true,
        data: {
          sessionId: conversation.sessionId,
          status: conversation.status,
          lastActivity: conversation.lastActivity
        },
        message: 'Conversation resumed successfully'
      });

    } catch (error) {
      console.error('Resume conversation error:', error);
      
      if (error.message.includes('not found') || error.message.includes('cannot be resumed')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to resume conversation',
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
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    query('status')
      .optional()
      .isIn(['active', 'paused', 'completed'])
      .withMessage('Invalid status'),
    query('targetLanguage')
      .optional()
      .isLength({ min: 2, max: 10 })
      .withMessage('Language code must be 2-10 characters')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const options = {
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 10,
        status: req.query.status,
        targetLanguage: req.query.targetLanguage
      };

      const result = await conversationService.getConversationHistory(userId, options);

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Get conversation history error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get conversation history',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.get('/stats',
  authenticateToken,
  async (req, res) => {
    try {
      const userId = req.user.userId;

      const stats = await conversationService.getConversationStats(userId);

      res.json({
        success: true,
        data: stats
      });

    } catch (error) {
      console.error('Get conversation stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get conversation statistics',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.get('/active',
  authenticateToken,
  async (req, res) => {
    try {
      const userId = req.user.userId;

      // Find active sessions for this user
      const Conversation = require('../models/Conversation');
      const activeSessions = await Conversation.find({
        userId,
        status: 'active'
      }).select('sessionId topic targetLanguage difficulty lastActivity').lean();

      res.json({
        success: true,
        data: {
          activeSessions,
          count: activeSessions.length
        }
      });

    } catch (error) {
      console.error('Get active sessions error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get active sessions',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.get('/export',
  authenticateToken,
  requirePremium,
  [
    query('format')
      .optional()
      .isIn(['json', 'csv'])
      .withMessage('Format must be json or csv'),
    query('sessionIds')
      .optional()
      .custom((value) => {
        if (typeof value === 'string') {
          try {
            JSON.parse(value);
            return true;
          } catch {
            throw new Error('sessionIds must be valid JSON array');
          }
        }
        return Array.isArray(value);
      })
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const format = req.query.format || 'json';
      let sessionIds = req.query.sessionIds;

      if (typeof sessionIds === 'string') {
        sessionIds = JSON.parse(sessionIds);
      }

      const Conversation = require('../models/Conversation');
      
      const query = { userId };
      if (sessionIds && sessionIds.length > 0) {
        query.sessionId = { $in: sessionIds };
      }

      const conversations = await Conversation.find(query).lean();

      if (format === 'csv') {
        // Convert to CSV format
        const csvData = conversations.map(conv => ({
          sessionId: conv.sessionId,
          topic: conv.topic,
          targetLanguage: conv.targetLanguage,
          difficulty: conv.difficulty,
          messageCount: conv.stats.messageCount,
          duration: conv.stats.sessionDuration,
          status: conv.status,
          createdAt: conv.createdAt,
          completedAt: conv.completedAt
        }));

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=conversations.csv');
        
        // Simple CSV conversion
        const csvHeader = Object.keys(csvData[0] || {}).join(',');
        const csvRows = csvData.map(row => Object.values(row).join(','));
        const csvContent = [csvHeader, ...csvRows].join('\n');
        
        res.send(csvContent);
      } else {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', 'attachment; filename=conversations.json');
        res.json({
          exportDate: new Date(),
          totalConversations: conversations.length,
          conversations
        });
      }

    } catch (error) {
      console.error('Export conversations error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to export conversations',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

module.exports = router;