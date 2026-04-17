const express = require('express');
const router = express.Router();
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { generateToken, generateRefreshToken } = require('../middleware/auth');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Exchange Google ID token for app JWT
router.post('/google', async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ success: false, message: 'idToken required' });
    const ticket = await client.verifyIdToken({ idToken, audience: process.env.GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    const email = String(payload.email).toLowerCase();

    let user = await User.findOne({ email });
    if (!user) {
      user = new User({
        email,
        password: Math.random().toString(36).slice(2), // temp; not used for Google auth
        profile: {
          firstName: payload.given_name || 'Google',
          lastName: payload.family_name || 'User',
          avatar: payload.picture || null
        },
        learningProfile: { nativeLanguage: 'ar', targetLanguages: [{ language: 'en', proficiencyLevel: 'beginner', isActive: true }] }
      });
      await user.save();
    }

    const accessToken = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    res.json({ success: true, data: { user: user.toJSON(), tokens: { accessToken, refreshToken } } });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(401).json({ success: false, message: 'Google authentication failed' });
  }
});

module.exports = router;
