const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const Quiz = require('../models/Quiz');
const { submitQuiz } = require('../services/quizService');

router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Quiz.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Quiz.countDocuments({ userId })
    ]);
    res.json({ success: true, data: { items, pagination: { page, limit, total } } });
  } catch (error) {
    console.error('List quizzes error:', error);
    res.status(500).json({ success: false, message: 'Failed to list quizzes' });
  }
});

// Get one quiz
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const quiz = await Quiz.findOne({ _id: req.params.id, userId });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
    res.json({ success: true, data: quiz });
  } catch (error) {
    console.error('Get quiz error:', error);
    res.status(500).json({ success: false, message: 'Failed to get quiz' });
  }
});

// Submit answers
router.post('/:id/submit', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const quiz = await Quiz.findOne({ _id: req.params.id, userId });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
    const result = await submitQuiz({ quizId: quiz._id, answers: req.body.answers || [], timeTaken: req.body.timeTaken || 0 });
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ success: false, message: 'Failed to submit quiz' });
  }
});

// Delete quiz
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const result = await Quiz.deleteOne({ _id: req.params.id, userId });
    if (!result.deletedCount) return res.status(404).json({ success: false, message: 'Quiz not found' });
    res.json({ success: true, message: 'Quiz deleted' });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete quiz' });
  }
});

module.exports = router;
