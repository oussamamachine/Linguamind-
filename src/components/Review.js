import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVocabulary } from '../context/VocabularyContext';
import { 
  Brain,
  Check,
  X,
  ChevronRight,
  Volume2,
  Sparkles,
  TrendingUp,
  Target,
  Flame,
  Zap,
  MessageCircle,
  BarChart3,
  Clock,
  Star,
  BookOpen,
  Lightbulb,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

const Review = () => {
  const { getReviewWords, updateWordProgress } = useVocabulary();
  const [reviewWords, setReviewWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    incorrect: 0,
    total: 0,
    streak: 0,
    xpEarned: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [showChatHelper, setShowChatHelper] = useState(false);
  const [aiHint, setAiHint] = useState('');
  const memoryStrength = {
    excellent: 5,
    good: 12,
    weak: 3
  };

  // Dynamic tips; no fake stats
  const aiCoachMessages = [
    "Stay focused and keep a steady pace",
    "Short, frequent reviews improve retention",
    "If unsure, reveal then try again",
    "Practice aloud to strengthen memory"
  ];

  const aiHints = [
    "Try using it in a real sentence!",
    "Think about the context where you'd use this",
    "Imagine a conversation using this word",
    "Connect it to a word you already know",
    "Visualize the meaning in your mind"
  ];

  useEffect(() => {
    loadReviewWords();
    setAiHint(aiHints[Math.floor(Math.random() * aiHints.length)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (currentIndex > 0) {
      setAiHint(aiHints[Math.floor(Math.random() * aiHints.length)]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  const loadReviewWords = async () => {
    setIsLoading(true);
    try {
      const words = await getReviewWords('all');
      setReviewWords(words);
    } catch (error) {
      console.error('Error loading review words:', error);
      setReviewWords([]);
    } finally {
      setIsLoading(false);
    }
  };

  const currentWord = reviewWords[currentIndex];
  // progress is visually represented via counts; numeric percent not used
  const dailyGoal = 20;
  const wordsReviewed = sessionStats.total;
  const dailyProgress = Math.min((wordsReviewed / dailyGoal) * 100, 100);

  const handleAnswer = async (isCorrect) => {
    if (!currentWord) return;

    try {
      await updateWordProgress(currentWord._id, isCorrect);
      
      const xpGain = isCorrect ? 10 : 5;
      const newStreak = isCorrect ? sessionStats.streak + 1 : 0;

      setSessionStats(prev => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        incorrect: prev.incorrect + (isCorrect ? 0 : 1),
        total: prev.total + 1,
        streak: newStreak,
        xpEarned: prev.xpEarned + xpGain
      }));

      if (isCorrect) {
        toast.success(`+${xpGain} XP! ${newStreak > 2 ? `${newStreak} streak! 🔥` : ''}`);
      }

      // Move to next word
      if (currentIndex < reviewWords.length - 1) {
        setTimeout(() => {
          setCurrentIndex(currentIndex + 1);
          setShowAnswer(false);
        }, 500);
      } else {
        toast.success(`🎉 Review complete! +${sessionStats.xpEarned + xpGain} XP total`);
      }
    } catch (error) {
      console.error('Error updating word progress:', error);
    }
  };

  const playPronunciation = () => {
    if ('speechSynthesis' in window && currentWord) {
      const utterance = new SpeechSynthesisUtterance(currentWord.word);
      utterance.lang = currentWord.language || 'en';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Brain className="w-16 h-16 text-blue-400" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-100 relative overflow-hidden">
      
      {/* Animated Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute top-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[128px]"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
          }}
        />
        <motion.div
          className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-[128px]"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1800px] mx-auto px-6 py-8">
        
        {/* Top Progress Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Daily Goal */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-2xl blur-xl" />
              <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Target className="w-5 h-5 text-blue-400" />
                    <span className="text-sm font-semibold">Daily Goal</span>
                  </div>
                  <span className="text-xs text-gray-500">{wordsReviewed}/{dailyGoal}</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${dailyProgress}%` }}
                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
                  />
                </div>
                <p className="text-xs text-gray-400">{dailyGoal - wordsReviewed} words to go</p>
              </div>
            </div>

            {/* XP Earned */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-2xl blur-xl" />
              <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-purple-400" />
                    <span className="text-sm font-semibold">XP Earned</span>
                  </div>
                  <motion.div
                    key={sessionStats.xpEarned}
                    initial={{ scale: 1.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-2xl font-bold text-purple-400"
                  >
                    +{sessionStats.xpEarned}
                  </motion.div>
                </div>
                <div className="flex items-center space-x-2 text-xs text-gray-400">
                  <TrendingUp className="w-4 h-4" />
                  <span>Keep going for bonus XP!</span>
                </div>
              </div>
            </div>

            {/* Streak Counter */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-2xl blur-xl" />
              <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Flame className="w-5 h-5 text-orange-400" />
                    <span className="text-sm font-semibold">Streak</span>
                  </div>
                  <motion.div
                    key={sessionStats.streak}
                    initial={{ scale: 1.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-2xl font-bold text-orange-400"
                  >
                    {sessionStats.streak}🔥
                  </motion.div>
                </div>
                <p className="text-xs text-gray-400">Correct answers in a row</p>
              </div>
            </div>
          </div>

          {/* AI Coach Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 rounded-2xl blur-xl" />
            <div className="relative p-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-emerald-500/20 flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm font-medium text-emerald-400">
                {aiCoachMessages[Math.min(Math.floor(sessionStats.correct / 3), aiCoachMessages.length - 1)]}
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Main Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Main Flashcard Section (col-span-3) */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Flashcard */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-3xl blur-2xl" />
              <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 min-h-[400px] flex flex-col justify-center">
                
                {currentWord ? (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentIndex}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="text-center"
                    >
                      {/* Word */}
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="mb-6"
                      >
                        <h2 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                          {currentWord.word}
                        </h2>
                        
                        {/* Pronunciation */}
                        <div className="flex items-center justify-center space-x-3 mb-4">
                          <span className="text-gray-400 text-lg">/{currentWord.pronunciation || 'pronunciation'}/</span>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={playPronunciation}
                            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                          >
                            <Volume2 className="w-5 h-5 text-blue-400" />
                          </motion.button>
                        </div>
                      </motion.div>

                      {/* Answer (when revealed) */}
                      <AnimatePresence>
                        {showAnswer && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-4"
                          >
                            <div className="py-4 px-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
                              <p className="text-2xl font-semibold text-cyan-400">{currentWord.translation}</p>
                            </div>
                            
                            {/* Example Sentence */}
                            {currentWord.exampleSentence && (
                              <div className="py-4 px-6 rounded-xl bg-purple-500/10 border border-purple-500/20">
                                <p className="text-sm text-gray-400 mb-1">Example:</p>
                                <p className="text-gray-200 italic">{currentWord.exampleSentence}</p>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* AI Hint Animation */}
                      {!showAnswer && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 1 }}
                          className="mt-8"
                        >
                          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30">
                            <Lightbulb className="w-4 h-4 text-yellow-400 animate-pulse" />
                            <span className="text-sm text-gray-300">{aiHint}</span>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <div className="text-center text-gray-500">
                    <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>No more words to review!</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Action Buttons */}
            <div className="flex items-center justify-center space-x-4">
              {!showAnswer ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAnswer(true)}
                  className="px-12 py-4 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-lg hover:shadow-blue-500/50 transition-all font-semibold text-lg flex items-center space-x-2"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Show Answer</span>
                </motion.button>
              ) : (
                <>
                  <motion.button
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleAnswer(false)}
                    className="relative group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                    <div className="relative px-8 py-4 rounded-xl bg-gradient-to-r from-red-500 to-pink-500 font-semibold flex items-center space-x-2">
                      <X className="w-5 h-5" />
                      <span>I Forgot</span>
                    </div>
                  </motion.button>

                  <motion.button
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleAnswer(true)}
                    className="relative group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                    <div className="relative px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 font-semibold flex items-center space-x-2">
                      <Check className="w-5 h-5" />
                      <span>I Know</span>
                    </div>
                  </motion.button>
                </>
              )}

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  if (currentIndex < reviewWords.length - 1) {
                    setCurrentIndex(currentIndex + 1);
                    setShowAnswer(false);
                  }
                }}
                disabled={currentIndex >= reviewWords.length - 1}
                className="px-6 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <ChevronRight className="w-5 h-5" />
                <span>Next</span>
              </motion.button>
            </div>

            {/* Session Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 text-center">
                <div className="text-3xl font-bold text-gray-100">{sessionStats.total}</div>
                <div className="text-sm text-gray-500">Reviewed</div>
              </div>
              <div className="p-4 rounded-xl bg-emerald-500/10 backdrop-blur-xl border border-emerald-500/20 text-center">
                <div className="text-3xl font-bold text-emerald-400">{sessionStats.correct}</div>
                <div className="text-sm text-gray-500">Correct</div>
              </div>
              <div className="p-4 rounded-xl bg-red-500/10 backdrop-blur-xl border border-red-500/20 text-center">
                <div className="text-3xl font-bold text-red-400">{sessionStats.incorrect}</div>
                <div className="text-sm text-gray-500">Incorrect</div>
              </div>
            </div>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            
            {/* Memory Strength Visualization */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl blur-xl" />
              <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10">
                <h3 className="text-sm font-semibold mb-4 flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 text-purple-400" />
                  <span>Memory Strength</span>
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-emerald-400">Excellent</span>
                      <span className="text-gray-500">{memoryStrength.excellent}</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500" style={{ width: '75%' }} />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-blue-400">Good</span>
                      <span className="text-gray-500">{memoryStrength.good}</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500" style={{ width: '60%' }} />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-orange-400">Needs Review</span>
                      <span className="text-gray-500">{memoryStrength.weak}</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-orange-500 to-red-500" style={{ width: '30%' }} />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Top Remembered Words */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-2xl blur-xl" />
              <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10">
                <h3 className="text-sm font-semibold mb-4 flex items-center space-x-2">
                  <Star className="w-4 h-4 text-yellow-400" />
                  <span>Top 5 Remembered</span>
                </h3>
                
                <div className="text-xs text-gray-500">No highlights yet — complete some reviews to see strengths here.</div>
              </div>
            </motion.div>

            {/* Words You Struggle With */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-2xl blur-xl" />
              <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10">
                <h3 className="text-sm font-semibold mb-4 flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-orange-400" />
                  <span>Need Practice</span>
                </h3>
                
                <div className="text-xs text-gray-500">We’ll show words that need attention after a few reviews.</div>
              </div>
            </motion.div>

            {/* Recent Reviews */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl blur-xl" />
              <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10">
                <h3 className="text-sm font-semibold mb-4 flex items-center space-x-2">
                  <RefreshCw className="w-4 h-4 text-purple-400" />
                  <span>Recent Reviews</span>
                </h3>
                
                <div className="text-xs text-gray-500">Recent activity will appear here during your session.</div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* AI Assistant Bubble */}
      <motion.div
        className="fixed bottom-8 right-8 z-50"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowChatHelper(!showChatHelper)}
          className="relative group"
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-xl"
            animate={{
              opacity: [0.5, 0.8, 0.5],
              scale: [1, 1.2, 1]
            }}
            transition={{
              duration: 2,
              repeat: Infinity
            }}
          />
          <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-2xl">
            <MessageCircle className="w-8 h-8 text-white" />
          </div>
        </motion.button>

        {/* Chat Helper Overlay */}
        <AnimatePresence>
          {showChatHelper && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="absolute bottom-20 right-0 w-80"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl blur-xl" />
                <div className="relative p-6 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-white/20 shadow-2xl">
                  <h4 className="font-semibold mb-3 flex items-center space-x-2">
                    <Brain className="w-5 h-5 text-blue-400" />
                    <span>AI Learning Assistant</span>
                  </h4>
                  
                  <div className="space-y-3 text-sm text-gray-300">
                    <p>💡 <strong>Tip:</strong> Create mental connections with words you already know</p>
                    <p>🎯 <strong>Strategy:</strong> Review difficult words multiple times today</p>
                    <p>🔥 <strong>Bonus:</strong> 5 more correct answers = +50 XP streak bonus!</p>
                  </div>

                  <button className="mt-4 w-full px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 hover:shadow-lg hover:shadow-blue-500/50 transition-all text-sm font-medium">
                    Get Personalized Tips
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default Review;
