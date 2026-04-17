import React, { useState, useEffect } from 'react';
import { useVocabulary } from '../context/VocabularyContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Sparkles,
  Volume2,
  Brain,
  Lightbulb,
  BookOpen,
  TrendingUp,
  Zap,
  MessageCircle,
  ChevronDown,
  Eye,
  Save,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import { LANGUAGES } from '../data/languages';

function AddWord() {
  const { addWord, isAdding, words } = useVocabulary();

  const [formData, setFormData] = useState({
    word: '',
    translation: '',
    sourceLanguage: 'fr',
    targetLanguage: 'en',
    partOfSpeech: 'noun',
    example: '',
    exampleTranslation: '',
    notes: ''
  });

  const [showPreview, setShowPreview] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);

  // Weekly stats
  const [weeklyStats, setWeeklyStats] = useState({
    wordsAdded: 134,
    streak: 7,
    category: 'Vocabulary Master'
  });

  const partsOfSpeech = [
    { value: 'noun', label: 'Noun', icon: '📦', color: 'from-blue-500 to-cyan-500' },
    { value: 'verb', label: 'Verb', icon: '⚡', color: 'from-purple-500 to-pink-500' },
    { value: 'adjective', label: 'Adjective', icon: '✨', color: 'from-emerald-500 to-teal-500' },
    { value: 'adverb', label: 'Adverb', icon: '🔄', color: 'from-orange-500 to-red-500' },
    { value: 'pronoun', label: 'Pronoun', icon: '👤', color: 'from-violet-500 to-purple-500' },
    { value: 'preposition', label: 'Preposition', icon: '🔗', color: 'from-cyan-500 to-blue-500' },
    { value: 'conjunction', label: 'Conjunction', icon: '🤝', color: 'from-pink-500 to-rose-500' },
    { value: 'interjection', label: 'Interjection', icon: '💬', color: 'from-yellow-500 to-amber-500' }
  ];

  const aiTips = [
    "Use this word in 3 sentences to remember faster.",
    "AI recommends grouping similar verbs together.",
    "Words with personal examples stick 80% better.",
    "Visual associations boost memory retention by 60%."
  ];

  const [currentTip, setCurrentTip] = useState(aiTips[0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip(prev => {
        const currentIndex = aiTips.indexOf(prev);
        return aiTips[(currentIndex + 1) % aiTips.length];
      });
    }, 5000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Auto-show preview if word and translation exist
    if ((name === 'word' || name === 'translation') && value) {
      setShowPreview(true);
    }
  };

  const generateAISuggestions = async () => {
    if (!formData.word || !formData.sourceLanguage) {
      toast.error('Please enter a word first');
      return;
    }

    setIsGeneratingAI(true);

    try {
      // Simulate AI API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock AI suggestions
      const suggestions = {
        translation: formData.word === 'Bonjour' ? 'Hello' : `${formData.word} (translated)`,
        example: `${formData.word} est utilisé dans la conversation quotidienne.`,
        exampleTranslation: `${formData.word} is used in daily conversation.`,
        notes: `Common greeting used in formal and informal contexts.`,
        pronunciation: formData.word === 'Bonjour' ? '/bɔ̃.ʒuʁ/' : '/pronunciation/'
      };

      setAiSuggestion(suggestions);
      toast.success('✨ AI suggestions generated!');
    } catch (error) {
      toast.error('Failed to generate AI suggestions');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const applyAISuggestion = (field) => {
    if (aiSuggestion && aiSuggestion[field]) {
      setFormData(prev => ({ ...prev, [field]: aiSuggestion[field] }));
      toast.success(`Applied AI suggestion for ${field}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.word || !formData.translation) {
      toast.error('Please fill in word and translation');
      return;
    }

    try {
      const payload = {
        originalText: formData.word.trim(),
        translation: formData.translation.trim(),
        sourceLanguage: formData.sourceLanguage,
        targetLanguage: formData.targetLanguage,
        partOfSpeech: formData.partOfSpeech,
        example: formData.example,
        exampleTranslation: formData.exampleTranslation,
        personalNotes: formData.notes,
        category: 'general',
        difficulty: 'beginner'
      };

      await addWord(payload);
      
      // Success animation
      toast.success('🎉 Word added successfully!', {
        duration: 3000,
        icon: '✨'
      });

      // Update stats
      setWeeklyStats(prev => ({
        ...prev,
        wordsAdded: prev.wordsAdded + 1
      }));

      setFormData({
        word: '',
        translation: '',
        sourceLanguage: formData.sourceLanguage,
        targetLanguage: formData.targetLanguage,
        partOfSpeech: 'noun',
        example: '',
        exampleTranslation: '',
        notes: ''
      });
      setAiSuggestion(null);
      setShowPreview(false);
    } catch (error) {
      toast.error(error.message || 'Failed to add word');
    }
  };

  const handleClear = () => {
    setFormData({
      word: '',
      translation: '',
      sourceLanguage: formData.sourceLanguage,
      targetLanguage: formData.targetLanguage,
      partOfSpeech: 'noun',
      example: '',
      exampleTranslation: '',
      notes: ''
    });
    setAiSuggestion(null);
    setShowPreview(false);
    toast('Form cleared', { icon: '🗑️' });
  };

  const playPronunciation = () => {
    if (!formData.word) return;
    
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(formData.word);
      utterance.lang = formData.sourceLanguage;
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-100 relative overflow-hidden">
      {/* Animated gradient orbs background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 -right-40 w-96 h-96 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-full blur-[128px]"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-[128px]"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Section: Progress & Motivation */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Title & Description */}
            <div>
              <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent flex items-center gap-3">
                <div className="bg-gradient-to-br from-blue-500 to-purple-500 p-3 rounded-2xl">
                  <Plus className="w-8 h-8 text-white" />
                </div>
                Add New Word
              </h1>
              <p className="text-gray-400 text-lg">
                Expand your vocabulary with AI-powered learning
              </p>
            </div>

            {/* Weekly Progress */}
            <div className="flex flex-wrap gap-3">
              <motion.div
                whileHover={{ scale: 1.05, y: -2 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-6 py-3 hover:border-blue-500/50 transition-all"
              >
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                  <div>
                    <div className="text-2xl font-bold text-blue-400">{weeklyStats.wordsAdded}</div>
                    <div className="text-xs text-gray-500">words this week</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.05, y: -2 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-6 py-3 hover:border-orange-500/50 transition-all"
              >
                <div className="flex items-center gap-2">
                  <div className="text-2xl">🔥</div>
                  <div>
                    <div className="text-2xl font-bold text-orange-400">{weeklyStats.streak}</div>
                    <div className="text-xs text-gray-500">day streak</div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* AI Coach Motivational Message */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 backdrop-blur-xl border border-emerald-500/20 rounded-2xl p-4"
          >
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-emerald-400 to-teal-400 p-2 rounded-xl">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <p className="text-emerald-400 font-medium">
                Your vocabulary is evolving every day — {weeklyStats.wordsAdded} words mastered! 🎉
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Main Layout: Form + AI Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form Section (2 columns) */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleSubmit}>
              {/* Input Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover:border-purple-500/30 transition-all duration-300 relative overflow-hidden group"
              >
                {/* Animated border gradient */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-purple-500/20 to-pink-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />
                
                <div className="relative z-10">
                  {/* Language Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Source Language
                      </label>
                      <div className="relative">
                        <select
                          name="sourceLanguage"
                          value={formData.sourceLanguage}
                          onChange={handleChange}
                          className="w-full bg-white/5 border border-white/10 text-gray-100 px-4 py-3 pr-10 rounded-xl focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 appearance-none cursor-pointer transition-all"
                        >
                          {LANGUAGES.map(lang => (
                            <option key={lang.code} value={lang.code} className="bg-slate-900">
                              {lang.flag} {lang.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Target Language
                      </label>
                      <div className="relative">
                        <select
                          name="targetLanguage"
                          value={formData.targetLanguage}
                          onChange={handleChange}
                          className="w-full bg-white/5 border border-white/10 text-gray-100 px-4 py-3 pr-10 rounded-xl focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 appearance-none cursor-pointer transition-all"
                        >
                          {LANGUAGES.map(lang => (
                            <option key={lang.code} value={lang.code} className="bg-slate-900">
                              {lang.flag} {lang.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Word & Translation */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-400 mb-2">
                        Word *
                        {formData.word && (
                          <motion.button
                            type="button"
                            onClick={playPronunciation}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className="ml-auto text-blue-400 hover:text-blue-300"
                          >
                            <Volume2 className="w-4 h-4" />
                          </motion.button>
                        )}
                      </label>
                      <input
                        type="text"
                        name="word"
                        value={formData.word}
                        onChange={handleChange}
                        placeholder="Enter word..."
                        required
                        className="w-full bg-white/5 border border-white/10 text-gray-100 px-4 py-3 rounded-xl focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 placeholder-gray-600 transition-all text-lg font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Translation *
                      </label>
                      <input
                        type="text"
                        name="translation"
                        value={formData.translation}
                        onChange={handleChange}
                        placeholder="Enter translation..."
                        required
                        className="w-full bg-white/5 border border-white/10 text-gray-100 px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 placeholder-gray-600 transition-all text-lg font-medium"
                      />
                    </div>
                  </div>

                  {/* Part of Speech */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-400 mb-3">
                      Part of Speech
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {partsOfSpeech.map((pos) => (
                        <motion.button
                          key={pos.value}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, partOfSpeech: pos.value }))}
                          whileHover={{ scale: 1.05, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          className={`p-3 rounded-xl border transition-all ${
                            formData.partOfSpeech === pos.value
                              ? `bg-gradient-to-r ${pos.color} border-transparent text-white shadow-lg`
                              : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                          }`}
                        >
                          <div className="text-2xl mb-1">{pos.icon}</div>
                          <div className="text-xs font-medium">{pos.label}</div>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Example Sentence */}
                  <div className="mb-6">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-400 mb-2">
                      <BookOpen className="w-4 h-4" />
                      Example Sentence
                    </label>
                    <textarea
                      name="example"
                      value={formData.example}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Add an example sentence..."
                      className="w-full bg-white/5 border border-white/10 text-gray-100 px-4 py-3 rounded-xl focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 placeholder-gray-600 transition-all resize-none"
                    />
                  </div>

                  {/* Example Translation */}
                  {formData.example && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mb-6"
                    >
                      <label className="flex text-sm font-medium text-gray-400 mb-2">
                        Example Translation
                      </label>
                      <textarea
                        name="exampleTranslation"
                        value={formData.exampleTranslation}
                        onChange={handleChange}
                        rows={2}
                        placeholder="Translation of example..."
                        className="w-full bg-white/5 border border-white/10 text-gray-100 px-4 py-3 rounded-xl focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 placeholder-gray-600 transition-all resize-none"
                      />
                    </motion.div>
                  )}

                  {/* Optional Notes */}
                  <div className="mb-6">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-400 mb-2">
                      <MessageCircle className="w-4 h-4" />
                      Personal Notes (Optional)
                    </label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      rows={2}
                      placeholder="Cultural context, usage tips, mnemonics..."
                      className="w-full bg-white/5 border border-white/10 text-gray-100 px-4 py-3 rounded-xl focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 placeholder-gray-600 transition-all resize-none"
                    />
                  </div>

                  {/* AI Auto-Fill Button */}
                  <motion.button
                    type="button"
                    onClick={generateAISuggestions}
                    disabled={isGeneratingAI || !formData.word}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 text-white py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-6"
                  >
                    {isGeneratingAI ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Generating AI Suggestions...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        ✨ Auto-Fill with AI
                      </>
                    )}
                  </motion.button>

                  {/* AI Suggestions Preview */}
                  <AnimatePresence>
                    {aiSuggestion && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4 mb-6"
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <Sparkles className="w-4 h-4 text-purple-400" />
                          <span className="text-sm font-medium text-purple-400">AI Suggestions</span>
                        </div>
                        
                        <div className="space-y-2">
                          {Object.entries(aiSuggestion).map(([key, value]) => (
                            <div key={key} className="flex items-center justify-between bg-white/5 rounded-lg p-3">
                              <div className="flex-1">
                                <div className="text-xs text-gray-500 uppercase mb-1">{key}</div>
                                <div className="text-sm text-gray-300">{value}</div>
                              </div>
                              <motion.button
                                type="button"
                                onClick={() => applyAISuggestion(key)}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                className="ml-3 bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded-lg text-xs font-medium transition-colors"
                              >
                                Apply
                              </motion.button>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Buttons Section */}
                  <div className="flex gap-4">
                    <motion.button
                      type="submit"
                      disabled={isAdding}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex-1 bg-gradient-to-r from-blue-500 via-purple-500 to-violet-500 text-white py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 hover:shadow-2xl hover:shadow-blue-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-violet-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <Save className="w-5 h-5 relative z-10" />
                      <span className="relative z-10">
                        {isAdding ? 'Saving...' : 'Save Word'}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      onClick={handleClear}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="bg-white/5 backdrop-blur-xl border border-white/10 text-gray-300 py-4 px-6 rounded-xl font-semibold hover:bg-white/10 hover:border-white/20 transition-all"
                    >
                      Clear
                    </motion.button>
                  </div>
                </div>
              </motion.div>

              {/* Preview Card */}
              <AnimatePresence>
                {showPreview && formData.word && formData.translation && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
                  >
                    <div className="flex items-center gap-2 mb-6">
                      <Eye className="w-5 h-5 text-cyan-400" />
                      <h3 className="text-xl font-semibold text-cyan-400">Preview Card</h3>
                      <span className="text-xs text-gray-500 ml-auto">How it will appear in Review</span>
                    </div>

                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-cyan-500/30 rounded-2xl p-8 text-center">
                      <div className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                        {formData.word}
                      </div>
                      
                      <div className="flex items-center justify-center gap-2 mb-6">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="text-blue-400"
                        >
                          <Volume2 className="w-5 h-5" />
                        </motion.button>
                      </div>

                      <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl py-4 px-6 mb-4">
                        <div className="text-2xl font-semibold text-cyan-400">{formData.translation}</div>
                      </div>

                      {formData.example && (
                        <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl py-3 px-4 mb-4">
                          <div className="text-xs text-gray-400 mb-1">Example:</div>
                          <div className="text-sm italic text-gray-200">{formData.example}</div>
                        </div>
                      )}

                      <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                        <span className={`px-3 py-1 rounded-full bg-gradient-to-r ${
                          partsOfSpeech.find(p => p.value === formData.partOfSpeech)?.color || 'from-gray-500 to-gray-600'
                        } text-white text-xs font-medium`}>
                          {partsOfSpeech.find(p => p.value === formData.partOfSpeech)?.label}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>

          {/* AI Assistant Sidebar (1 column) */}
          <div className="space-y-6">
            {/* AI Tips Panel */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 hover:border-blue-500/30 transition-all"
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2 rounded-xl">
                  <Lightbulb className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-lg">AI Learning Tips</h3>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentTip}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl p-4"
                >
                  <p className="text-sm text-gray-300 leading-relaxed">{currentTip}</p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-4 space-y-2">
                <div className="flex items-start gap-2 text-xs text-gray-400">
                  <Zap className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <span>Words with personal examples stick 80% better</span>
                </div>
                <div className="flex items-start gap-2 text-xs text-gray-400">
                  <Zap className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <span>Review within 24 hours for optimal retention</span>
                </div>
                <div className="flex items-start gap-2 text-xs text-gray-400">
                  <Zap className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <span>Group similar words for pattern recognition</span>
                </div>
              </div>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6"
            >
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <h3 className="font-semibold text-lg">Your Progress</h3>
              </div>

              <div className="space-y-4">
                <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-xl p-4">
                  <div className="text-3xl font-bold text-emerald-400 mb-1">{weeklyStats.wordsAdded}</div>
                  <div className="text-xs text-gray-400">Words Added This Week</div>
                  <div className="mt-2 bg-white/10 h-2 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min((weeklyStats.wordsAdded / 150) * 100, 100)}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Goal: 150 words/week</div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 rounded-xl p-3 text-center">
                    <div className="text-2xl font-bold text-blue-400">{words?.length || 0}</div>
                    <div className="text-xs text-gray-500">Total Words</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center">
                    <div className="text-2xl font-bold text-purple-400">87%</div>
                    <div className="text-xs text-gray-500">Retention</div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* AI Recommendations */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-xl border border-purple-500/20 rounded-3xl p-6"
            >
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-5 h-5 text-purple-400" />
                <h3 className="font-semibold text-lg text-purple-400">AI Recommendations</h3>
              </div>

              <div className="space-y-3">
                <div className="bg-white/5 rounded-xl p-3">
                  <div className="text-sm font-medium text-gray-200 mb-1">Focus Area</div>
                  <div className="text-xs text-gray-400">Add more verbs to balance your vocabulary</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3">
                  <div className="text-sm font-medium text-gray-200 mb-1">Suggested Category</div>
                  <div className="text-xs text-gray-400">Travel phrases for upcoming trip</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3">
                  <div className="text-sm font-medium text-gray-200 mb-1">Learning Tip</div>
                  <div className="text-xs text-gray-400">Group similar adjectives together</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Floating Quick Add Button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, type: 'spring' }}
        whileHover={{ scale: 1.1, rotate: 90 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-8 right-8 bg-gradient-to-r from-blue-500 to-purple-500 text-white w-16 h-16 rounded-full shadow-2xl shadow-blue-500/50 flex items-center justify-center z-50 hover:shadow-purple-500/50 transition-all"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <Plus className="w-8 h-8" />
      </motion.button>
    </div>
  );
}

export default AddWord;
