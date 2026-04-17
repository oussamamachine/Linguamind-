const Quiz = require('../models/Quiz');
const { chatComplete } = require('./aiProvider');

const QUIZ_SYSTEM_PROMPT = `You are a language learning assistant. Generate short, clear quizzes in JSON.
Output strictly as JSON with fields: questions:[{type,prompt,choices?,correctAnswer,explanation}].`;

async function generateQuiz({ userId, targetLanguage, difficulty = 'beginner', topic, words = [] }) {
  const prompt = [
    { role: 'user', content: `Create a ${difficulty} quiz for ${targetLanguage}. Topic: ${topic || 'general'}.
Use these words if provided: ${words.map(w => w.term || w.originalText).slice(0,20).join(', ')}.
Include a mix of types: mcq, fill_blank, sentence_building. Provide explanations.` }
  ];

  const completion = await chatComplete({ system: QUIZ_SYSTEM_PROMPT, messages: prompt, temperature: 0.4 });
  let data;
  try {
    data = JSON.parse(safeExtractJson(completion.text));
  } catch {
    data = { questions: [] };
  }

  const quiz = new Quiz({
    userId,
    targetLanguage,
    difficulty,
    topic,
    source: 'ai',
    questions: (data.questions || []).slice(0, 10)
  });
  quiz.stats.totalQuestions = quiz.questions.length;
  await quiz.save();
  return quiz;
}

function safeExtractJson(text) {
  // Try to extract the first JSON block in the text
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) return text.slice(start, end + 1);
  return '{}';
}

async function submitQuiz({ quizId, answers = [], timeTaken = 0 }) {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) throw new Error('Quiz not found');

  let correct = 0;
  quiz.questions.forEach((q, idx) => {
    const userAnswer = answers[idx];
    if (!userAnswer) return;
    if (String(userAnswer).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase()) correct += 1;
  });

  quiz.stats.correctCount = correct;
  quiz.score = Math.round((correct / (quiz.questions.length || 1)) * 100);
  quiz.timeTaken = timeTaken;
  quiz.takenAt = new Date();
  await quiz.save();
  return { score: quiz.score, correctCount: correct, total: quiz.questions.length };
}

module.exports = { generateQuiz, submitQuiz };
