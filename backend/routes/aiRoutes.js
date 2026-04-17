const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { chatComplete } = require('../services/aiProvider');
const ChatHistory = require('../models/ChatHistory');

// AI Chat with optional streaming
router.post('/chat', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
  const { message, sessionId, targetLanguage = 'en' } = req.body;
  const system = 'You are a helpful AI assistant for LinguaMind, a modern AI-powered language learning platform.';

    if (!message) return res.status(400).json({ success: false, message: 'Message is required' });

    // streaming disabled per request; respond with JSON only

    const messages = [{ role: 'user', content: message }];
    const result = await chatComplete({ system, messages, temperature: 0.6, stream: false });
    if (result?.error) {
      // Return friendly JSON without raising an HTTP error status to keep UI flow smooth
      return res.json({ error: result.error.message || 'AI provider unavailable', success: false, message: result.error.message || 'AI provider unavailable' });
    }
    const text = result.text || '';
    // Save to chat history
    const sid = sessionId || `sess_${Date.now()}`;
    const chat = await ChatHistory.findOneAndUpdate(
      { userId, sessionId: sid },
      { $setOnInsert: { targetLanguage }, $push: { messages: { role: 'user', content: message } } },
      { new: true, upsert: true }
    );
    chat.messages.push({ role: 'assistant', content: text });
    chat.stats.turns = chat.messages.length;
    await chat.save();

  // Return both new and legacy shapes for compatibility with existing UI
  return res.json({ reply: text, success: true, data: { sessionId: sid, reply: text } });
  } catch (error) {
    console.error('AI chat error:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Failed to chat with AI' });
    }
  }
});

// AI Word Explainer
router.post('/explain', authenticateToken, async (req, res) => {
  try {
    const { word, language = 'en', native = 'ar' } = req.body;
    if (!word) return res.status(400).json({ success: false, message: 'word is required' });
    const system = `Explain words in ${language} simply. Provide Arabic (${native}) friendly explanation and 2-3 examples.`;
    const result = await chatComplete({ system, messages: [{ role: 'user', content: `Explain: ${word}` }], temperature: 0.5 });
    res.json({ success: true, data: { explanation: result.text } });
  } catch (error) {
    console.error('AI explain error:', error);
    res.status(500).json({ success: false, message: 'Failed to explain word' });
  }
});

// AI Quiz generator (returns quiz doc)
const { generateQuiz } = require('../services/quizService');
router.post('/quiz', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { targetLanguage, difficulty, topic, words } = req.body;
    const quiz = await generateQuiz({ userId, targetLanguage, difficulty, topic, words });
    res.json({ success: true, data: quiz });
  } catch (error) {
    console.error('AI quiz error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate quiz' });
  }
});

module.exports = router;

// -- AI Health (placed after module export for clarity but executed before due to hoisting) --
// Expose a lightweight health/config endpoint (no auth) to verify provider setup
router.get('/health', (req, res) => {
  try {
    const forced = (process.env.AI_PROVIDER || '').toLowerCase();
    const hasOpenRouter = !!process.env.OPENROUTER_API_KEY;
    const hasGroq = !!process.env.GROQ_API_KEY;
    const hasOpenAI = !!process.env.OPENAI_API_KEY;
    const resolved = hasOpenRouter ? 'openrouter' : hasGroq ? 'groq' : hasOpenAI ? 'openai' : null;
    const provider = forced && (forced === 'openrouter' ? hasOpenRouter : forced === 'groq' ? hasGroq : forced === 'openai' ? hasOpenAI : false)
      ? forced
      : resolved;

    res.json({
      success: true,
      data: {
        configured: !!provider,
        provider,
        models: {
          openrouter: process.env.OPENROUTER_MODEL || 'anthropic/claude-3.5-sonnet',
          groq: process.env.GROQ_MODEL || 'llama-3.1-70b-versatile',
          openai: process.env.OPENAI_MODEL || 'gpt-4o-mini'
        },
        tips: provider ? [] : [
          'Set OPENROUTER_API_KEY or GROQ_API_KEY or OPENAI_API_KEY in backend/.env',
          'For OpenRouter, also set OPENROUTER_YOUR_SITE_URL and OPENROUTER_YOUR_APP_NAME'
        ]
      }
    });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Health check failed' });
  }
});
