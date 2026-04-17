const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const User = require('../models/User');
const Lesson = require('../models/Lesson');

router.use(authenticateToken, requireAdmin);

// Users list
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments()
    ]);
    res.json({ success: true, data: { items, pagination: { page, limit, total } } });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ success: false, message: 'Failed to list users' });
  }
});

// Lessons moderation
router.get('/lessons', async (req, res) => {
  try {
    const lessons = await Lesson.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, data: lessons });
  } catch (error) {
    console.error('Admin lessons error:', error);
    res.status(500).json({ success: false, message: 'Failed to list lessons' });
  }
});

router.delete('/lessons/:id', async (req, res) => {
  try {
    const result = await Lesson.deleteOne({ _id: req.params.id });
    if (!result.deletedCount) return res.status(404).json({ success: false, message: 'Lesson not found' });
    res.json({ success: true, message: 'Lesson deleted' });
  } catch (error) {
    console.error('Admin delete lesson error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete lesson' });
  }
});

module.exports = router;
