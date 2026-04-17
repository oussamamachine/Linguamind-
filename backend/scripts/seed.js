require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/vocabulary-app';
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });

  const demoEmail = 'demo@linguamind.com';
  const password = 'demo123';

  let user = await User.findOne({ email: demoEmail.toLowerCase() });
  if (user) {
    console.log('Demo user already exists:', demoEmail);
  } else {
    user = new User({
      email: demoEmail.toLowerCase(),
      password,
      profile: { firstName: 'Demo', lastName: 'User', country: 'MA' },
      learningProfile: {
        nativeLanguage: 'ar',
        targetLanguages: [
          { language: 'en', proficiencyLevel: 'beginner', isActive: true },
          { language: 'fr', proficiencyLevel: 'beginner', isActive: false }
        ],
        preferences: {}
      },
      subscription: {
        tier: 'free',
        status: 'active'
      }
    });
    await user.save();
    console.log('Created demo user:', demoEmail, 'password:', password);
  }

  await mongoose.disconnect();
}

main().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
