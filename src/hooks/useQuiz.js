import { useMutation } from '@tanstack/react-query';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export function useGenerateQuiz() {
  return useMutation({
    mutationFn: async (payload) => {
      const res = await fetch(`${API_BASE}/api/ai/quiz`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`
        },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to generate quiz');
      return json.data;
    }
  });
}

export function useSubmitQuiz(quizId) {
  return useMutation({
    mutationFn: async ({ answers, timeTaken = 0 }) => {
      const res = await fetch(`${API_BASE}/api/quizzes/${quizId}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`
        },
        body: JSON.stringify({ answers, timeTaken })
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to submit quiz');
      return json.data;
    }
  });
}
