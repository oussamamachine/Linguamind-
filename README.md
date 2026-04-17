# LinguaMind

A full-stack language learning platform built around an AI conversation tutor. Users build vocabulary with spaced repetition, practice through real-time AI chat sessions, track streaks and progress over time, and unlock premium features via Stripe. The UI is fully localized in English, French, German, and Arabic.

---

## What it does

- **AI Chat Tutor** — real-time conversations powered by OpenAI / Groq / OpenRouter via Socket.io. The AI adapts to the learner's level and target language.
- **Vocabulary system** — add words manually or let the AI generate definitions, examples, and audio pronunciations. Reviews follow the SM-2 spaced repetition algorithm.
- **Quizzes and flashcards** — multiple modes per review session, with progress saved and streaks tracked.
- **Daily lessons** — AI-generated lesson content tied to the user's learning path.
- **Progress dashboard** — charts, achievement badges, streak counters, and per-word history.
- **Subscriptions** — Stripe-powered free/premium tiers with a pricing page and subscription management panel.
- **Auth** — email/password with JWT refresh tokens plus Google OAuth.
- **Text-to-speech** — ElevenLabs and Play.ht integration for word pronunciation.
- **i18n** — full UI translation in EN / FR / DE / AR with RTL support.

---

## Tech stack

**Frontend**

- React 19, React Router v7
- Tailwind CSS, Framer Motion, MUI
- React Query, Socket.io-client
- i18next (browser language detection)

**Backend**

- Node.js, Express 4
- MongoDB + Mongoose
- Socket.io for real-time AI chat
- JWT + Google OAuth (google-auth-library)
- Stripe & PayPal SDKs
- OpenAI SDK, Groq, OpenRouter
- ElevenLabs / Play.ht TTS
- Helmet, rate-limit, HPP, express-validator

---

## Project structure

```
vocabulary-app/
├── src/                  # React frontend
│   ├── components/       # Page-level and UI components
│   ├── context/          # Auth, Socket, Vocabulary context providers
│   ├── hooks/            # Custom hooks (quiz, spaced repetition, streaming chat)
│   ├── services/         # Speech and local storage utilities
│   └── locales/          # Translation files (en / fr / de / ar)
└── backend/
    ├── routes/           # Express route handlers
    ├── controllers/      # Business logic
    ├── models/           # Mongoose schemas (User, Word, Lesson, Quiz, Conversation)
    ├── services/         # AI provider, TTS, quiz, vocab, conversation logic
    └── middleware/       # JWT auth guard
```

---

## Getting started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- API keys: OpenAI (or Groq/OpenRouter), Stripe, ElevenLabs (optional)

### 1. Clone and install

```bash
git clone https://github.com/oussamamachine/Linguamind-.git
cd Linguamind-

# frontend
npm install

# backend
cd backend
npm install
```

### 2. Environment variables

Copy `.env.example` to `backend/.env` and fill in your keys:

```
MONGODB_URI=your_mongo_uri
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=your_openai_key
STRIPE_SECRET_KEY=your_stripe_key
FRONTEND_URL=http://localhost:3000
```

### 3. Run locally

```bash
# start backend (from /backend)
npm run dev

# start frontend (from root)
npm start
```

The app will be at `http://localhost:3000` and the API at `http://localhost:5000`.

### Seed sample data (optional)

```bash
cd backend
npm run seed
```

---

## Running tests

```bash
# backend tests (Jest)
cd backend
npm test

# frontend tests
npm test
```

---

## License

MIT
