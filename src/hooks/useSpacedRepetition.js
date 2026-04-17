import { useState, useEffect } from 'react';

export const useSpacedRepetition = (translations) => {
  const [dueItems, setDueItems] = useState([]);

  useEffect(() => {
    const calculateDueItems = () => {
      const now = new Date();
      return translations.filter(item => {
        if (!item.nextReview) return true;
        return new Date(item.nextReview) <= now;
      });
    };

    setDueItems(calculateDueItems());
  }, [translations]);

  const updateItemInterval = (itemId, performance) => {
    // Implementation of SuperMemo-2 algorithm
    const item = translations.find(t => t.id === itemId);
    if (!item) return;

    let easiness = item.easiness || 2.5;
    let interval = item.interval || 1;
    let repetitions = item.repetitions || 0;

    if (performance >= 3) {
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easiness);
      }
      repetitions++;
    } else {
      repetitions = 0;
      interval = 1;
    }

    easiness = Math.max(1.3, easiness + 0.1 - (5 - performance) * (0.08 + (5 - performance) * 0.02));

    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + interval);

    return {
      ...item,
      easiness,
      interval,
      repetitions,
      nextReview
    };
  };

  return { dueItems, updateItemInterval };
};