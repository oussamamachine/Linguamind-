

import React, { createContext, useContext, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const VocabularyContext = createContext();

export const VocabularyProvider = ({ children }) => {
  const { api, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  
  const [currentReviewSession, setCurrentReviewSession] = useState(null);
  const [reviewProgress, setReviewProgress] = useState({ current: 0, total: 0 });
  const [studyMode, setStudyMode] = useState('flashcard'); // 'flashcard' | 'quiz' | 'typing'

  // Fetch vocabulary words
  const {
    data: vocabulary = [],
    isLoading: isLoadingVocabulary
  } = useQuery({
    queryKey: ['vocabulary'],
    queryFn: async () => {
      const response = await api.get('/api/vocab/words');
      return response.data.data.words || [];
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch due reviews
  const {
    data: dueReviews = [],
    isLoading: isLoadingReviews,
    refetch: refetchDueReviews
  } = useQuery({
    queryKey: ['due-reviews'],
    queryFn: async () => {
      const response = await api.get('/api/vocab/due');
      return response.data.data.words || [];
    },
    enabled: isAuthenticated,
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Fetch vocabulary statistics
  const {
    data: statistics = {},
    isLoading: isLoadingStats
  } = useQuery({
    queryKey: ['vocabulary-stats'],
    queryFn: async () => {
      const response = await api.get('/api/vocab/stats');
      return response.data.data || {};
    },
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Add new word mutation
  const addWordMutation = useMutation({
    mutationFn: async (wordData) => {
      const response = await api.post('/api/vocab/words', wordData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
      queryClient.invalidateQueries({ queryKey: ['vocabulary-stats'] });
      toast.success('Word added successfully!');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to add word';
      toast.error(message);
    }
  });

  // Update word mutation
  const updateWordMutation = useMutation({
    mutationFn: async ({ id, ...wordData }) => {
      const response = await api.put(`/api/vocab/words/${id}`, wordData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
      queryClient.invalidateQueries({ queryKey: ['vocabulary-stats'] });
      toast.success('Word updated successfully!');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to update word';
      toast.error(message);
    }
  });

  // Delete word mutation
  const deleteWordMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/vocab/words/${id}`);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
      queryClient.invalidateQueries({ queryKey: ['vocabulary-stats'] });
      queryClient.invalidateQueries({ queryKey: ['due-reviews'] });
      toast.success('Word deleted successfully!');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to delete word';
      toast.error(message);
    }
  });

  // Submit review mutation
  const submitReviewMutation = useMutation({
    mutationFn: async ({ wordId, response, timeSpent, difficulty }) => {
      // Map to backend expected fields: quality (0-5) and responseTime (ms)
      const quality = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 3 : 1;
      const reviewData = {
        quality,
        responseTime: timeSpent || 0
      };
      const apiResponse = await api.post(`/api/vocab/review/${wordId}`, reviewData);
      return apiResponse.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['due-reviews'] });
      queryClient.invalidateQueries({ queryKey: ['vocabulary-stats'] });
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to submit review';
      toast.error(message);
    }
  });

  // Convenience: fetch words for review (due)
  const getReviewWords = async (filter = 'all', limit = 50) => {
    try {
      const response = await api.get(`/api/vocab/due?limit=${limit}`);
      const words = response.data?.data?.words || [];
      // Map to UI friendly shape expected by Review components
      return words.map(w => ({
        _id: w._id,
        word: w.originalText,
        translation: w.aiGenerated?.translation,
        pronunciation: w.aiGenerated?.phonetic,
        exampleSentence: (w.aiGenerated?.examples && w.aiGenerated.examples[0]?.sentence) || '',
        language: w.targetLanguage || 'en',
        spacedRepetition: w.spacedRepetition || {},
        stats: w.stats || {}
      }));
    } catch (error) {
      console.error('getReviewWords error:', error);
      return [];
    }
  };

  // Convenience: update a word's progress from a simple correct/incorrect
  const updateWordProgress = async (wordId, isCorrect, timeSpentMs = 0) => {
    try {
      const quality = isCorrect ? 5 : 2;
      const res = await api.post(`/api/vocab/review/${wordId}`, { quality, responseTime: timeSpentMs });
      // Invalidate caches that depend on due, stats, and vocabulary
      queryClient.invalidateQueries({ queryKey: ['due-reviews'] });
      queryClient.invalidateQueries({ queryKey: ['vocabulary-stats'] });
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
      return res.data?.data;
    } catch (error) {
      console.error('updateWordProgress error:', error);
      throw error;
    }
  };

  // Import vocabulary mutation
  const importVocabularyMutation = useMutation({
    mutationFn: async ({ words, options }) => {
      const response = await api.post('/api/vocab/import', {
        words,
        options: options || {}
      });
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
      queryClient.invalidateQueries({ queryKey: ['vocabulary-stats'] });
      toast.success(`Successfully imported ${data.imported} words!`);
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to import vocabulary';
      toast.error(message);
    }
  });

  // Export vocabulary
  const exportVocabulary = async (format = 'json', filters = {}) => {
    try {
      const params = new URLSearchParams({
        format,
        ...filters
      });

      const response = await api.get(`/api/vocab/export?${params}`, {
        responseType: 'blob'
      });

      // Create download link
      const blob = new Blob([response.data], {
        type: format === 'csv' ? 'text/csv' : 'application/json'
      });
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `vocabulary_export_${new Date().toISOString().split('T')[0]}.${format}`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success('Vocabulary exported successfully!');
      return true;

    } catch (error) {
      const message = error.response?.data?.message || 'Failed to export vocabulary';
      toast.error(message);
      return false;
    }
  };

  // Start review session
  const startReviewSession = (words = null, mode = 'flashcard') => {
    const reviewWords = words || dueReviews;
    
    if (!reviewWords || reviewWords.length === 0) {
      toast.error('No words available for review');
      return false;
    }

    setCurrentReviewSession({
      words: [...reviewWords],
      currentIndex: 0,
      startTime: new Date(),
      mode,
      results: []
    });
    
    setReviewProgress({ current: 0, total: reviewWords.length });
    setStudyMode(mode);
    
    toast.success(`Starting review session with ${reviewWords.length} words`);
    return true;
  };

  // Submit answer in review session
  const submitReviewAnswer = async (answer, timeSpent = 0) => {
    if (!currentReviewSession) return false;

    const { words, currentIndex } = currentReviewSession;
    const currentWord = words[currentIndex];
    
    if (!currentWord) return false;

    try {
      // Determine correctness and difficulty
      const isCorrect = checkAnswer(currentWord, answer);
      const difficulty = calculateDifficulty(answer, timeSpent, isCorrect);

      // Submit to backend
      await submitReviewMutation.mutateAsync({
        wordId: currentWord._id,
        response: answer,
        timeSpent,
        difficulty
      });

      // Update session state
      const newResults = [
        ...currentReviewSession.results,
        {
          wordId: currentWord._id,
          answer,
          correct: isCorrect,
          timeSpent,
          difficulty
        }
      ];

      const nextIndex = currentIndex + 1;
      const isComplete = nextIndex >= words.length;

      if (isComplete) {
        // Session complete
        setCurrentReviewSession(null);
        setReviewProgress({ current: 0, total: 0 });
        
        const correctCount = newResults.filter(r => r.correct).length;
        const accuracy = Math.round((correctCount / newResults.length) * 100);
        
        toast.success(`Review complete! Accuracy: ${accuracy}%`);
      } else {
        // Continue session
        setCurrentReviewSession({
          ...currentReviewSession,
          currentIndex: nextIndex,
          results: newResults
        });
        setReviewProgress({ current: nextIndex, total: words.length });
      }

      return { isCorrect, isComplete, accuracy: isCorrect ? 100 : 0 };

    } catch (error) {
      console.error('Review submission error:', error);
      toast.error('Failed to submit review');
      return false;
    }
  };

  // Skip current word in review
  const skipReviewWord = () => {
    if (!currentReviewSession) return false;

    const { words, currentIndex } = currentReviewSession;
    const nextIndex = currentIndex + 1;
    
    if (nextIndex >= words.length) {
      setCurrentReviewSession(null);
      setReviewProgress({ current: 0, total: 0 });
      toast.success('Review session completed!');
      return true;
    }

    setCurrentReviewSession({
      ...currentReviewSession,
      currentIndex: nextIndex
    });
    
    setReviewProgress({ current: nextIndex, total: words.length });
    return true;
  };

  // End review session
  const endReviewSession = () => {
    setCurrentReviewSession(null);
    setReviewProgress({ current: 0, total: 0 });
    toast.info('Review session ended');
  };

  // Get current review word
  const getCurrentReviewWord = () => {
    if (!currentReviewSession) return null;
    
    const { words, currentIndex } = currentReviewSession;
    return words[currentIndex] || null;
  };

  // Helper functions
  const checkAnswer = (word, answer) => {
    if (!word || !answer) return false;
    
    const normalizeText = (text) => text.toLowerCase().trim();
    const correctAnswers = [
      word.translation,
      ...(word.alternativeTranslations || []),
      ...(word.synonyms || [])
    ].map(normalizeText);
    
    return correctAnswers.includes(normalizeText(answer));
  };

  const calculateDifficulty = (answer, timeSpent, isCorrect) => {
    let difficulty = 'medium';
    
    if (!isCorrect) {
      difficulty = 'hard';
    } else if (timeSpent < 3000) { // Less than 3 seconds
      difficulty = 'easy';
    } else if (timeSpent > 10000) { // More than 10 seconds
      difficulty = 'medium';
    }
    
    return difficulty;
  };

  // Get filtered vocabulary
  const getFilteredVocabulary = (filters = {}) => {
    if (!vocabulary) return [];
    
    return vocabulary.filter(word => {
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        const searchableText = [
          word.text,
          word.translation,
          ...(word.alternativeTranslations || []),
          word.notes || ''
        ].join(' ').toLowerCase();
        
        if (!searchableText.includes(searchTerm)) return false;
      }
      
      if (filters.category && filters.category !== 'all') {
        if (word.category !== filters.category) return false;
      }
      
      if (filters.targetLanguage && filters.targetLanguage !== 'all') {
        if (word.targetLanguage !== filters.targetLanguage) return false;
      }
      
      if (filters.mastery && filters.mastery !== 'all') {
        const easeFactor = word.spacedRepetition?.easeFactor || 0;
        
        switch (filters.mastery) {
          case 'new':
            if (word.spacedRepetition?.repetitions > 0) return false;
            break;
          case 'learning':
            if (easeFactor >= 2.5 || word.spacedRepetition?.repetitions === 0) return false;
            break;
          case 'mastered':
            if (easeFactor < 2.5) return false;
            break;
          default:
            // 'all' or unknown mastery level - no filtering
            break;
        }
      }
      
      return true;
    });
  };

  const contextValue = {
    // Data
    vocabulary,
    dueReviews,
    statistics,
    
    // Loading states
    isLoadingVocabulary,
    isLoadingReviews,
    isLoadingStats,
    
    // Review session
    currentReviewSession,
    reviewProgress,
    studyMode,
    
    // Methods
    addWord: addWordMutation.mutate,
    updateWord: updateWordMutation.mutate,
    deleteWord: deleteWordMutation.mutate,
    importVocabulary: importVocabularyMutation.mutate,
    exportVocabulary,
    
    // Review methods
    startReviewSession,
    submitReviewAnswer,
    skipReviewWord,
    endReviewSession,
    getCurrentReviewWord,
  getReviewWords,
  updateWordProgress,
    refetchDueReviews,
    
    // Utilities
    getFilteredVocabulary,
    setStudyMode,
    
    // Mutation states
    isAdding: addWordMutation.isLoading,
    isUpdating: updateWordMutation.isLoading,
    isDeleting: deleteWordMutation.isLoading,
    isImporting: importVocabularyMutation.isLoading,
    isReviewing: submitReviewMutation.isLoading,
  };

  return (
    <VocabularyContext.Provider value={contextValue}>
      {children}
    </VocabularyContext.Provider>
  );
};

export const useVocabulary = () => {
  const context = useContext(VocabularyContext);
  if (!context) {
    throw new Error('useVocabulary must be used within a VocabularyProvider');
  }
  return context;
};

export default VocabularyContext;