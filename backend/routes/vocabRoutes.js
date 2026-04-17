

const express = require('express');
const { body, query, param, validationResult } = require('express-validator');
const vocabService = require('../services/vocabService');
const { authenticateToken, requirePremium } = require('../middleware/auth');

const router = express.Router();


router.post(
  '/words',
  authenticateToken,
  [
    body('originalText').isString().notEmpty(),
    body('sourceLanguage').isString().notEmpty(),
    body('targetLanguage').isString().notEmpty(),
    body('category').optional().isString(),
    body('personalNotes').optional().isString()
  ],
  async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }
    const userId = req.user._id;
    const wordData = req.body;

    // Validation
    const { originalText, sourceLanguage, targetLanguage } = wordData;
    
    if (!originalText || !sourceLanguage || !targetLanguage) {
      return res.status(400).json({
        success: false,
        message: 'Original text, source language, and target language are required'
      });
    }

    const word = await vocabService.addWord(userId, wordData);

    res.status(201).json({
      success: true,
      message: 'Word added successfully',
      data: { word }
    });

  } catch (error) {
    console.error('Add word error:', error);
    
    if (error.message.includes('already exists')) {
      return res.status(409).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to add word',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});


router.get('/words', authenticateToken, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 200 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }
    const userId = req.user._id;
    const options = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      category: req.query.category,
      sourceLanguage: req.query.sourceLanguage,
      targetLanguage: req.query.targetLanguage,
      search: req.query.search,
      masteryLevel: req.query.masteryLevel,
      sortBy: req.query.sortBy || 'createdAt',
      sortOrder: req.query.sortOrder || 'desc'
    };

    const result = await vocabService.getUserVocabulary(userId, options);

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get vocabulary error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve vocabulary'
    });
  }
});


router.get('/words/:id', authenticateToken, [param('id').isString().notEmpty()], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }
    const { id } = req.params;
    const userId = req.user._id;

    const Word = require('../models/Word');
    const word = await Word.findOne({ _id: id, userId });

    if (!word) {
      return res.status(404).json({
        success: false,
        message: 'Word not found'
      });
    }

    res.json({
      success: true,
      data: { word }
    });

  } catch (error) {
    console.error('Get word error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get word'
    });
  }
});


router.put('/words/:id', authenticateToken, [
  param('id').isString().notEmpty(),
  body('category').optional().isString(),
  body('personalNotes').optional().isString(),
  body('isFavorite').optional().isBoolean(),
  body('tags').optional().isArray()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }
    const { id } = req.params;
    const userId = req.user._id;
    const updates = req.body;

    const word = await vocabService.updateWord(userId, id, updates);

    res.json({
      success: true,
      message: 'Word updated successfully',
      data: { word }
    });

  } catch (error) {
    console.error('Update word error:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update word'
    });
  }
});


router.delete('/words/:id', authenticateToken, [param('id').isString().notEmpty()], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }
    const { id } = req.params;
    const userId = req.user._id;

    const result = await vocabService.deleteWord(userId, id);

    res.json({
      success: true,
      message: result.message
    });

  } catch (error) {
    console.error('Delete word error:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to delete word'
    });
  }
});


router.get('/due', authenticateToken, [query('limit').optional().isInt({ min: 1, max: 200 })], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }
    const userId = req.user._id;
    const limit = parseInt(req.query.limit) || 20;

    const dueWords = await vocabService.getDueWords(userId, limit);

    res.json({
      success: true,
      data: {
        words: dueWords,
        count: dueWords.length
      }
    });

  } catch (error) {
    console.error('Get due words error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get due words'
    });
  }
});


router.post('/review/:id', authenticateToken, [
  param('id').isString().notEmpty(),
  body('quality').isInt({ min: 0, max: 5 }),
  body('responseTime').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }
    const { id } = req.params;
    const userId = req.user._id;
    const { quality, responseTime } = req.body;

    // Validate quality (0-5 scale for SM-2 algorithm)
    if (quality < 0 || quality > 5) {
      return res.status(400).json({
        success: false,
        message: 'Quality must be between 0 and 5'
      });
    }

    const result = await vocabService.submitReview(userId, id, quality, responseTime);

    res.json({
      success: true,
      message: 'Review submitted successfully',
      data: result
    });

  } catch (error) {
    console.error('Submit review error:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to submit review'
    });
  }
});


router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const stats = await vocabService.getLearningStats(userId);

    res.json({
      success: true,
      data: { stats }
    });

  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get statistics'
    });
  }
});


router.post('/import', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const { words, options = {} } = req.body;

    // Check premium for large imports
    if (words.length > 50 && !req.user.hasPremiumAccess()) {
      return res.status(403).json({
        success: false,
        message: 'Premium subscription required for bulk imports over 50 words',
        code: 'PREMIUM_REQUIRED'
      });
    }

    if (!Array.isArray(words) || words.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Words array is required'
      });
    }

    const results = await vocabService.importWords(userId, words, options);

    res.json({
      success: true,
      message: 'Import completed',
      data: results
    });

  } catch (error) {
    console.error('Import words error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to import words'
    });
  }
});


router.get('/export', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const format = req.query.format || 'json';

    const exportData = await vocabService.exportWords(userId, format);

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="vocabulary.csv"');
      
      const csvContent = [
        exportData.headers.join(','),
        ...exportData.data.map(row => 
          row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        )
      ].join('\n');
      
      return res.send(csvContent);
    }

    res.json({
      success: true,
      data: exportData
    });

  } catch (error) {
    console.error('Export words error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export vocabulary'
    });
  }
});


router.get('/search', authenticateToken, [
  query('q').isString().notEmpty(),
  query('limit').optional().isInt({ min: 1, max: 500 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }
    const userId = req.user._id;
    const { q: searchTerm } = req.query;

    if (!searchTerm) {
      return res.status(400).json({
        success: false,
        message: 'Search term is required'
      });
    }

    const options = {
      sourceLanguage: req.query.sourceLanguage,
      targetLanguage: req.query.targetLanguage,
      category: req.query.category,
      limit: parseInt(req.query.limit) || 50
    };

    const words = await vocabService.searchWords(userId, searchTerm, options);

    res.json({
      success: true,
      data: {
        words,
        searchTerm,
        count: words.length
      }
    });

  } catch (error) {
    console.error('Search words error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search vocabulary'
    });
  }
});


router.get('/categories', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const categoryStats = await vocabService.getCategoryStatistics(userId);

    res.json({
      success: true,
      data: { categories: categoryStats }
    });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get categories'
    });
  }
});


router.post('/batch-review', authenticateToken, requirePremium, async (req, res) => {
  try {
    const userId = req.user._id;
    const { reviews } = req.body;

    if (!Array.isArray(reviews) || reviews.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Reviews array is required'
      });
    }

    const results = [];
    const errors = [];

    for (const review of reviews) {
      try {
        const result = await vocabService.submitReview(
          userId, 
          review.wordId, 
          review.quality, 
          review.responseTime
        );
        results.push(result);
      } catch (error) {
        errors.push({
          wordId: review.wordId,
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      message: 'Batch review completed',
      data: {
        successful: results.length,
        failed: errors.length,
        results,
        errors
      }
    });

  } catch (error) {
    console.error('Batch review error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process batch review'
    });
  }
});

module.exports = router;