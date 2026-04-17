export const generateQuizOptions = (correctAnswer, translations, count = 4) => {
  const options = new Set([correctAnswer]);
  const availableTranslations = translations.filter(t => t.translation !== correctAnswer);

  while (options.size < count && availableTranslations.length > 0) {
    const randomIndex = Math.floor(Math.random() * availableTranslations.length);
    options.add(availableTranslations[randomIndex].translation);
    availableTranslations.splice(randomIndex, 1);
  }

  return shuffle(Array.from(options));
};

export const shuffle = (array) => {
  let currentIndex = array.length;
  let randomIndex;

  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex],
      array[currentIndex],
    ];
  }

  return array;
};

export const calculateStreak = (practiceHistory) => {
  if (!practiceHistory || practiceHistory.length === 0) return 0;

  const today = new Date().toISOString().split('T')[0];
  const sortedDates = [...new Set(practiceHistory)]
    .map(date => date.split('T')[0])
    .sort((a, b) => new Date(b) - new Date(a));

  if (sortedDates[0] !== today) return 0;

  let streak = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const current = new Date(sortedDates[i]);
    const previous = new Date(sortedDates[i - 1]);
    const diffDays = (previous - current) / (1000 * 60 * 60 * 24);
    
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
};

export const generateLearningPath = (translations, userLevel = 'beginner') => {
  const levels = {
    beginner: 1,
    intermediate: 2,
    advanced: 3
  };

  const userLevelValue = levels[userLevel] || 1;

  return translations
    .filter(t => !t.learned)
    .sort((a, b) => {
      const aDifficulty = a.difficulty || 1;
      const bDifficulty = b.difficulty || 1;
      
      if (Math.abs(aDifficulty - userLevelValue) === Math.abs(bDifficulty - userLevelValue)) {
        return a.repetitions - b.repetitions;
      }
      
      return Math.abs(aDifficulty - userLevelValue) - Math.abs(bDifficulty - userLevelValue);
    })
    .slice(0, 10);
};