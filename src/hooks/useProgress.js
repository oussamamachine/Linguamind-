import { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { calculateStreak } from '../utils/learningUtils';

export const useProgress = (translations) => {
  const [stats, setStats] = useState({
    totalWords: 0,
    learned: 0,
    difficult: 0,
    streak: 0,
    lastPractice: null,
    dates: [],
    learnedSeries: [],
    practicedSeries: [],
    todayLearned: 0,
    dailyGoal: 10,
    accuracy: 1,
    languagesLearned: 0
  });

  useEffect(() => {
    const compute = async () => {
      const [progress, prefs] = await Promise.all([
        storageService.getProgress(),
        storageService.getUserPreferences()
      ]);

      // dates last 7 days
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push(d.toISOString().split('T')[0]);
      }

      const practiceHistory = progress.practiceHistory || [];
      const practicedByDay = Object.fromEntries(days.map(d => [d, 0]));
      const learnedByDay = Object.fromEntries(days.map(d => [d, 0]));
      let correct = 0;
      let attempts = 0;

      practiceHistory.forEach(evt => {
        const day = (evt.date || '').split('T')[0];
        if (day && day in practicedByDay) {
          practicedByDay[day] += 1;
        }
        if (evt.type === 'learned') {
          if (day && day in learnedByDay) learnedByDay[day] += 1;
        }
        if (typeof evt.correct === 'boolean') {
          attempts += 1;
          if (evt.correct) correct += 1;
        }
      });

      const learned = translations.filter(t => t.isLearned || (t.repetitions || 0) >= 3).length;
      const difficult = translations.filter(t => t.isDifficult || (t.difficulty || 1) >= 4).length;

      const lastPractice = practiceHistory.length
        ? practiceHistory[practiceHistory.length - 1].date?.split('T')[0]
        : null;
      const streak = calculateStreak(practiceHistory.map(evt => evt.date));

      const todayStr = new Date().toISOString().split('T')[0];
      const todayLearned = learnedByDay[todayStr] || 0;

      setStats({
        totalWords: translations.length,
        learned,
        difficult,
        streak,
        lastPractice,
        dates: days,
        learnedSeries: days.map(d => learnedByDay[d]),
        practicedSeries: days.map(d => practicedByDay[d]),
        todayLearned,
        dailyGoal: prefs?.dailyGoal || 10,
        accuracy: attempts ? correct / attempts : 1,
        languagesLearned: new Set(translations.filter(t => t.isLearned).map(t => t.targetLang)).size
      });
    };
    compute();
  }, [translations]);
  return stats;
};