import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  Target,
  Flame,
  Award,
  BarChart3,
  LineChart,
  PieChart,
  Zap,
  Brain,
  Star,
  Trophy,
  Clock,
  CheckCircle,
  Sparkles,
  Activity,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Progress() {
  const { api } = useAuth();

  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [demoMode, setDemoMode] = useState(true);

  // Core stats (initialized with demo defaults)
  const [stats, setStats] = useState({
    dailyGoal: 10,
    dailyProgress: 0,
    weeklyWords: 0,
    lastWeekWords: 0,
    currentStreak: 0,
    longestStreak: 0,
    totalWords: 0,
    masteredWords: 0,
    accuracy: 0,
    studyTime: 0,
    weekImprovement: 0,
    retention: 0
  });

  // Charts and widgets
  const [masteryByType, setMasteryByType] = useState([
    { type: 'Nouns', value: 85, color: 'from-blue-500 to-cyan-500' },
    { type: 'Verbs', value: 78, color: 'from-purple-500 to-pink-500' },
    { type: 'Adjectives', value: 92, color: 'from-emerald-500 to-teal-500' },
    { type: 'Adverbs', value: 70, color: 'from-orange-500 to-red-500' },
    { type: 'Phrases', value: 88, color: 'from-violet-500 to-fuchsia-500' }
  ]);

  const [weeklyData, setWeeklyData] = useState([
    { day: 'Mon', current: 0, previous: 0 },
    { day: 'Tue', current: 0, previous: 0 },
    { day: 'Wed', current: 0, previous: 0 },
    { day: 'Thu', current: 0, previous: 0 },
    { day: 'Fri', current: 0, previous: 0 },
    { day: 'Sat', current: 0, previous: 0 },
    { day: 'Sun', current: 0, previous: 0 }
  ]);

  const [streakData, setStreakData] = useState(
    Array.from({ length: 12 }).map((_, i) => ({ day: i + 1, value: i + 1 }))
  );

  const [achievements, setAchievements] = useState([
    { id: 1, title: '7-Day Streak', desc: 'Study 7 days in a row', icon: Flame, earned: false, glow: 'from-orange-500 to-red-500' },
    { id: 2, title: '100 Words', desc: 'Learn 100 words', icon: BookOpen, earned: false, glow: 'from-blue-500 to-cyan-500' },
    { id: 3, title: 'Grammar Guru', desc: '90% accuracy for 30 days', icon: Star, earned: false, glow: 'from-yellow-500 to-amber-500' },
    { id: 4, title: 'Speed Learner', desc: 'Learn 50 words in a week', icon: Zap, earned: false, glow: 'from-purple-500 to-pink-500' },
    { id: 5, title: 'Perfect Week', desc: '100% accuracy for 7 days', icon: Trophy, earned: false, glow: 'from-emerald-500 to-teal-500' },
    { id: 6, title: 'Marathon', desc: '30-day streak', icon: Award, earned: false, glow: 'from-violet-500 to-fuchsia-500' }
  ]);

  const [aiInsights] = useState([
    { id: 1, type: 'improvement', text: "You've improved your vocabulary retention this week 🎯", color: 'from-emerald-500 to-teal-500' },
    { id: 2, type: 'suggestion', text: 'AI suggests reviewing weak categories tomorrow for faster recall.', color: 'from-blue-500 to-cyan-500' },
    { id: 3, type: 'milestone', text: "You're close to your weekly goal! 🚀", color: 'from-purple-500 to-pink-500' }
  ]);

  const [topCategories, setTopCategories] = useState([]);
  const [hardestWords, setHardestWords] = useState([]);

  // Helper: get last N dates as YYYY-MM-DD strings
  const getLastNDates = (n) => {
    const dates = [];
    const today = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      d.setHours(0, 0, 0, 0);
      dates.push(d.toISOString().slice(0, 10));
    }
    return dates;
  };

  // Fetch progress data
  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [dashboardRes, streaksRes, vocabRes, achievementsRes, categoriesRes] = await Promise.all([
          api.get('/api/progress/dashboard'),
          api.get('/api/progress/streaks'),
          api.get('/api/progress/vocabulary?timeframe=month'),
          api.get('/api/progress/achievements'),
          api.get('/api/vocab/categories')
        ]);

        const dashboard = dashboardRes.data?.data || {};
        const streaks = streaksRes.data?.data || {};
        const vocabulary = vocabRes.data?.data || {};
        const ach = achievementsRes.data?.data || {};
        const categories = categoriesRes.data?.data?.categories || [];

        // Weekly data: current last 7 days vs previous 7 days based on vocabulary.trends
        const trends = Array.isArray(vocabulary.trends) ? vocabulary.trends : [];
        const last7Dates = getLastNDates(7);
        const prev7Dates = getLastNDates(14).slice(0, 7);
        const byDate = Object.fromEntries(trends.map(t => [t._id, t.wordsReviewed || 0]));

        const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const weeklyBars = last7Dates.map(d => {
          const dayName = daysOfWeek[new Date(d).getDay()];
          return { day: dayName, current: byDate[d] || 0, previous: 0 };
        });
        prev7Dates.forEach((d, idx) => {
          const dayName = daysOfWeek[new Date(d).getDay()];
          const barIdx = weeklyBars.findIndex(b => b.day === dayName);
          if (barIdx !== -1) weeklyBars[barIdx].previous += byDate[d] || 0;
        });

        // Compute totals
        const weeklyWords = weeklyBars.reduce((s, b) => s + b.current, 0);
        const lastWeekWords = weeklyBars.reduce((s, b) => s + b.previous, 0);

        // Daily progress: today's words reviewed from trends
        const todayStr = new Date().toISOString().slice(0, 10);
        const dailyProgress = byDate[todayStr] || 0;

        // Streak data: build running streak over last 12 days from streaks.calendar
        const calendar = Array.isArray(streaks.calendar) ? streaks.calendar : [];
        const last12 = calendar.slice(-12);
        let run = 0;
        const streakSeries = last12.map((d) => {
          run = d.active ? run + 1 : 0;
          return { day: 0, value: run }; // day will be reassigned below
        }).map((p, i) => ({ day: i + 1, value: p.value }));

        // Categories to Top Categories widget
        const gradients = [
          'from-emerald-500 to-teal-500',
          'from-blue-500 to-cyan-500',
          'from-purple-500 to-pink-500',
          'from-orange-500 to-red-500',
          'from-violet-500 to-fuchsia-500'
        ];
        const topCats = categories.slice(0, 5).map((c, idx) => ({
          name: c._id || 'general',
          count: c.count || 0,
          accuracy: Math.min(100, Math.max(0, Math.round(((c.averageQuality || 0) / 5) * 100))),
          color: gradients[idx % gradients.length]
        }));

        // Use categories as a proxy for mastery by type (category mastery % learned)
        const mastery = categories.slice(0, 5).map((c, idx) => ({
          type: c._id || 'general',
          value: c.count ? Math.round(((c.learned || 0) / c.count) * 100) : 0,
          color: gradients[idx % gradients.length]
        }));

        // Achievements mapping
        const earned = Array.isArray(ach.earned) ? ach.earned : [];
        const available = Array.isArray(ach.available) ? ach.available : [];
        const toIcon = (category) => {
          switch (category) {
            case 'streak': return Flame;
            case 'vocabulary': return BookOpen;
            case 'time': return Clock;
            case 'conversation': return Trophy;
            default: return Award;
          }
        };
        const achList = [...earned.map(a => ({ id: a.id, title: a.name, desc: a.description, icon: toIcon(a.category), earned: true, glow: 'from-emerald-500 to-teal-500' })),
                         ...available.slice(0, Math.max(0, 6 - earned.length)).map(a => ({ id: a.id, title: a.name, desc: a.description, icon: toIcon(a.category), earned: false, glow: 'from-purple-500 to-pink-500' }))];

        // Core overview stats
        const overview = vocabulary.overview || {};
        const currentStreak = streaks.current || dashboard.overview?.currentStreak || 0;
        const longestStreak = streaks.longest || dashboard.overview?.longestStreak || 0;
        const studyMinutes = dashboard.overview?.studyTimeToday || 0;
        const studyHours = Math.round((studyMinutes / 60) * 10) / 10;
        const accuracy = Math.round((overview.averageAccuracy || 0));
        const retention = Math.round((vocabulary.masteryRate || 0));

        if (!mounted) return;

        setWeeklyData(weeklyBars);
        setStreakData(streakSeries);
        setTopCategories(topCats);
        setMasteryByType(mastery.length ? mastery : []);
        setAchievements(achList);
        // Optional hardest words: placeholder for now
        setHardestWords([]);
        setStats({
          dailyGoal: 10,
          dailyProgress,
          weeklyWords,
          lastWeekWords,
          currentStreak,
          longestStreak,
          totalWords: overview.totalWords || 0,
          masteredWords: overview.masteredWords || 0,
          accuracy,
          studyTime: studyHours,
          weekImprovement: 0,
          retention
        });

        setDemoMode(false);
      } catch (e) {
        console.error('Failed to load progress data:', e);
        setError(e?.response?.data?.message || e.message || 'Failed to load progress data');
        setDemoMode(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchData();
    return () => { mounted = false; };
  }, [api]);

  // Calculate daily progress percentage
  const dailyProgressPercent = useMemo(() => {
    return stats.dailyGoal ? (stats.dailyProgress / stats.dailyGoal) * 100 : 0;
  }, [stats.dailyProgress, stats.dailyGoal]);

  const weeklyGrowth = useMemo(() => {
    if (!stats.lastWeekWords) return '0.0';
    return (((stats.weeklyWords - stats.lastWeekWords) / (stats.lastWeekWords || 1)) * 100).toFixed(1);
  }, [stats.weeklyWords, stats.lastWeekWords]);

  const maxWeeklyValue = useMemo(() => {
    return Math.max(1, ...weeklyData.map(d => Math.max(d.current, d.previous)));
  }, [weeklyData]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-100 relative overflow-hidden">
      {/* Animated gradient waves background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-0 left-0 w-full h-full"
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%'],
          }}
          transition={{ duration: 20, repeat: Infinity, repeatType: 'reverse' }}
          style={{
            background: 'radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(168, 85, 247, 0.15) 0%, transparent 50%)',
            backgroundSize: '200% 200%'
          }}
        />
        <motion.div
          className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-full blur-[128px]"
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
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-500 to-purple-500 p-3 rounded-2xl">
                <Activity className="w-8 h-8 text-white" />
              </div>
              Progress Analytics
            </h1>
            {/* Live/Demo mode badge */}
            <div className="mt-1">
              {demoMode ? (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-violet-500/10 border border-cyan-500/30 text-cyan-300">
                  Demo data
                  <span className="hidden sm:inline text-cyan-200/80">— connect backend to show real stats</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 text-emerald-300">
                  Live data
                </span>
              )}
            </div>
          </div>
          <p className="text-gray-400 text-lg">
            Track your learning journey with AI-powered insights
          </p>
        </motion.div>

        {/* Loading / Error states */}
        {loading && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-6">
            <div className="animate-pulse text-gray-400">Loading your progress…</div>
          </div>
        )}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-2xl p-4 mb-6">
            {String(error)}
          </div>
        )}

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Left Column: Main Charts (2 columns) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Daily Goal Progress Circle */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover:border-purple-500/30 transition-all"
            >
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Target className="w-6 h-6 text-blue-400" />
                Daily Goal Progress
              </h2>

              <div className="flex flex-col md:flex-row items-center gap-8">
                {/* Circular Progress */}
                <div className="relative w-48 h-48">
                  <svg className="w-48 h-48 transform -rotate-90">
                    {/* Background circle */}
                    <circle
                      cx="96"
                      cy="96"
                      r="88"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.1)"
                      strokeWidth="12"
                    />
                    {/* Progress circle */}
                    <motion.circle
                      cx="96"
                      cy="96"
                      r="88"
                      fill="none"
                      stroke="url(#progressGradient)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 88}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 88 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 88 * (1 - dailyProgressPercent / 100) }}
                      transition={{ duration: 1.5, ease: 'easeOut' }}
                    />
                    <defs>
                      <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="50%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#ec4899" />
                      </linearGradient>
                    </defs>
                  </svg>
                  
                  {/* Center text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.5, type: 'spring' }}
                      className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
                    >
                      {Math.round(dailyProgressPercent)}%
                    </motion.div>
                    <div className="text-sm text-gray-400 mt-1">Complete</div>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex-1 space-y-4">
                  <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Today's Progress</span>
                      <span className="text-2xl font-bold text-blue-400">{stats.dailyProgress}/{stats.dailyGoal}</span>
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                      {stats.dailyGoal - stats.dailyProgress} words to reach goal
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Words Mastered</span>
                      <span className="text-2xl font-bold text-emerald-400">{stats.masteredWords}</span>
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                      Out of {stats.totalWords} total words
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Study Time Today</span>
                      <span className="text-2xl font-bold text-purple-400">{stats.studyTime}h</span>
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                      Keep up the great work!
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Weekly Comparison Bar Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover:border-blue-500/30 transition-all"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <BarChart3 className="w-6 h-6 text-blue-400" />
                  Weekly Progress
                </h2>
                <div className="flex items-center gap-2 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 rounded-full px-4 py-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400 font-semibold">+{weeklyGrowth}%</span>
                  <span className="text-gray-400 text-sm">vs last week</span>
                </div>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded"></div>
                  <span className="text-sm text-gray-400">This Week ({stats.weeklyWords})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-white/20 rounded"></div>
                  <span className="text-sm text-gray-400">Last Week ({stats.lastWeekWords})</span>
                </div>
              </div>

              {/* Bar Chart */}
              <div className="flex items-end justify-between gap-3 h-64">
                {weeklyData.map((day, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div className="w-full flex gap-1 items-end justify-center h-48">
                      {/* Last week bar */}
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${(day.previous / maxWeeklyValue) * 100}%` }}
                        transition={{ delay: index * 0.1, duration: 0.5 }}
                        className="w-full bg-white/20 rounded-t hover:bg-white/30 transition-colors relative group"
                        style={{ minHeight: '8px' }}
                      >
                        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          {day.previous} words
                        </div>
                      </motion.div>

                      {/* This week bar */}
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${(day.current / maxWeeklyValue) * 100}%` }}
                        transition={{ delay: index * 0.1 + 0.2, duration: 0.5 }}
                        className="w-full bg-gradient-to-t from-blue-500 to-cyan-500 rounded-t hover:shadow-lg hover:shadow-blue-500/50 transition-all relative group"
                        style={{ minHeight: '8px' }}
                      >
                        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          {day.current} words
                        </div>
                      </motion.div>
                    </div>
                    
                    {/* Day label */}
                    <span className="text-xs text-gray-500 mt-3 font-medium">{day.day}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Mastery Radar Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover:border-purple-500/30 transition-all"
            >
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <PieChart className="w-6 h-6 text-purple-400" />
                Mastery by Word Type
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Radar-style visualization */}
                <div className="space-y-4">
                  {masteryByType.map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-300">{item.type}</span>
                        <span className="text-sm font-bold text-gray-100">{item.value}%</span>
                      </div>
                      <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.value}%` }}
                          transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                          className={`h-full bg-gradient-to-r ${item.color} rounded-full relative`}
                        >
                          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-r from-transparent to-white/30 rounded-r-full"></div>
                        </motion.div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Summary stats */}
                <div className="flex flex-col justify-center space-y-4">
                  <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-2">
                      <CheckCircle className="w-8 h-8 text-emerald-400" />
                      <div>
                        <div className="text-3xl font-bold text-emerald-400">92%</div>
                        <div className="text-sm text-gray-400">Best Category</div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      You're excelling at Adjectives! 🎉
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-2">
                      <Target className="w-8 h-8 text-orange-400" />
                      <div>
                        <div className="text-3xl font-bold text-orange-400">70%</div>
                        <div className="text-sm text-gray-400">Needs Focus</div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      Practice more Adverbs to improve
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Learning Streak Line Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover:border-orange-500/30 transition-all"
            >
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <LineChart className="w-6 h-6 text-orange-400" />
                Learning Streak Progression
              </h2>

              {/* Streak Stats */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Flame className="w-5 h-5 text-orange-400" />
                    <span className="text-gray-400 text-sm">Current Streak</span>
                  </div>
                  <div className="text-3xl font-bold text-orange-400">{stats.currentStreak} days</div>
                </div>

                <div className="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border border-yellow-500/20 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <span className="text-gray-400 text-sm">Longest Streak</span>
                  </div>
                  <div className="text-3xl font-bold text-yellow-400">{stats.longestStreak} days</div>
                </div>
              </div>

              {/* Line Chart */}
              <div className="relative h-48">
                <svg className="w-full h-full">
                  {/* Grid lines */}
                  {[0, 25, 50, 75, 100].map((y, i) => (
                    <line
                      key={i}
                      x1="0"
                      y1={`${100 - y}%`}
                      x2="100%"
                      y2={`${100 - y}%`}
                      stroke="rgba(255, 255, 255, 0.05)"
                      strokeWidth="1"
                    />
                  ))}

                  {/* Line path */}
                  <motion.path
                    d={streakData.map((point, i) => {
                      const x = (i / (streakData.length - 1)) * 100;
                      const y = 100 - (point.value / stats.currentStreak) * 80 - 10;
                      return `${i === 0 ? 'M' : 'L'} ${x}% ${y}%`;
                    }).join(' ')}
                    fill="none"
                    stroke="url(#streakGradient)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2, ease: 'easeInOut' }}
                  />

                  {/* Gradient fill under line */}
                  <motion.path
                    d={`${streakData.map((point, i) => {
                      const x = (i / (streakData.length - 1)) * 100;
                      const y = 100 - (point.value / stats.currentStreak) * 80 - 10;
                      return `${i === 0 ? 'M' : 'L'} ${x}% ${y}%`;
                    }).join(' ')} L 100% 100% L 0% 100% Z`}
                    fill="url(#streakFillGradient)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1, duration: 1 }}
                  />

                  {/* Data points */}
                  {streakData.map((point, i) => {
                    const x = (i / (streakData.length - 1)) * 100;
                    const y = 100 - (point.value / stats.currentStreak) * 80 - 10;
                    return (
                      <motion.circle
                        key={i}
                        cx={`${x}%`}
                        cy={`${y}%`}
                        r="4"
                        fill="#f97316"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 1.5 + i * 0.05 }}
                        className="drop-shadow-lg"
                      />
                    );
                  })}

                  <defs>
                    <linearGradient id="streakGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f97316" />
                      <stop offset="100%" stopColor="#ef4444" />
                    </linearGradient>
                    <linearGradient id="streakFillGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="rgba(249, 115, 22, 0.3)" />
                      <stop offset="100%" stopColor="rgba(249, 115, 22, 0)" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Sidebar Insights */}
          <div className="space-y-6">
            {/* AI Summary Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 backdrop-blur-xl border border-blue-500/30 rounded-3xl p-6"
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-gradient-to-br from-blue-500 to-purple-500 p-2 rounded-xl">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-lg">AI Insights</h3>
              </div>

              <div className="space-y-3">
                {aiInsights.map((insight, index) => (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className={`bg-gradient-to-r ${insight.color} bg-opacity-10 border border-white/20 rounded-xl p-4`}
                  >
                    <p className="text-sm leading-relaxed text-gray-200">{insight.text}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Streak Counter Widget */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 hover:border-orange-500/30 transition-all relative overflow-hidden"
            >
              <div className="flex items-center gap-2 mb-4">
                <Flame className="w-6 h-6 text-orange-400" />
                <h3 className="font-semibold text-lg">Streak Counter</h3>
              </div>

              <div className="text-center mb-4">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-7xl font-bold bg-gradient-to-r from-orange-400 via-red-400 to-pink-400 bg-clip-text text-transparent mb-2"
                >
                  {stats.currentStreak}
                </motion.div>
                <div className="text-gray-400 text-sm">days in a row 🔥</div>
              </div>

              <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-xl p-3 text-center">
                <div className="text-xs text-gray-400 mb-1">Next Milestone</div>
                <div className="text-lg font-semibold text-orange-400">
                  {stats.currentStreak < 30 ? '30 days' : '100 days'}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {(stats.currentStreak < 30 ? 30 - stats.currentStreak : 100 - stats.currentStreak)} days to go
                </div>
              </div>

              {/* Confetti animation on milestones */}
              {stats.currentStreak % 7 === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ duration: 2, repeat: 3 }}
                  className="absolute inset-0 pointer-events-none"
                >
                  {[...Array(20)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-2 h-2 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full"
                      initial={{
                        x: '50%',
                        y: '50%',
                        scale: 0
                      }}
                      animate={{
                        x: `${Math.random() * 100}%`,
                        y: `${Math.random() * 100}%`,
                        scale: [0, 1, 0],
                        rotate: Math.random() * 360
                      }}
                      transition={{
                        duration: 1.5,
                        delay: i * 0.05,
                        repeat: 3
                      }}
                    />
                  ))}
                </motion.div>
              )}
            </motion.div>

            {/* Top Performing Categories */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6"
            >
              <div className="flex items-center gap-2 mb-4">
                <Star className="w-6 h-6 text-yellow-400" />
                <h3 className="font-semibold text-lg">Top Categories</h3>
              </div>

              <div className="space-y-3">
                {topCategories.map((category, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="bg-white/5 rounded-xl p-3"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-300">{category.name}</span>
                      <span className="text-xs text-gray-500">{category.count} words</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${category.accuracy}%` }}
                          transition={{ delay: 0.6 + index * 0.1, duration: 0.8 }}
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                        />
                      </div>
                      <span className="text-xs font-semibold text-emerald-400">{category.accuracy}%</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Hardest Words */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6"
            >
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-6 h-6 text-orange-400" />
                <h3 className="font-semibold text-lg">Need Practice</h3>
              </div>

              <div className="space-y-3">
                {hardestWords.map((word, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-xl p-3"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{word.language}</span>
                        <span className="text-sm font-medium text-gray-200">{word.word}</span>
                      </div>
                      <span className="text-xs text-orange-400">{word.attempts} attempts</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                          style={{ width: `${word.accuracy}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-orange-400">{word.accuracy}%</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Achievements Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
        >
          <div className="flex items-center gap-2 mb-6">
            <Trophy className="w-6 h-6 text-yellow-400" />
            <h2 className="text-xl font-semibold">Achievements</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((achievement, index) => {
              const Icon = achievement.icon;
              return (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className={`relative rounded-2xl p-6 transition-all ${
                    achievement.earned
                      ? `bg-gradient-to-br ${achievement.glow} bg-opacity-20 border border-white/30 shadow-lg`
                      : 'bg-white/5 border border-white/10 opacity-60'
                  }`}
                >
                  {/* Glow effect for earned badges */}
                  {achievement.earned && (
                    <div className={`absolute inset-0 bg-gradient-to-br ${achievement.glow} opacity-20 blur-xl rounded-2xl`} />
                  )}

                  <div className="relative z-10">
                    <div className={`inline-flex p-4 rounded-2xl mb-4 ${
                      achievement.earned
                        ? `bg-gradient-to-br ${achievement.glow}`
                        : 'bg-white/10'
                    }`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    
                    <h3 className="text-lg font-semibold mb-2">{achievement.title}</h3>
                    <p className="text-sm text-gray-400 mb-4">{achievement.desc}</p>
                    
                    {achievement.earned ? (
                      <div className="flex items-center gap-2 text-emerald-400">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">Earned!</span>
                      </div>
                    ) : (
                      <div className="text-sm text-gray-500">Locked</div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* AI Coach Bar (Floating Bottom) */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50 max-w-2xl w-full px-4"
        >
          <div className="bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 backdrop-blur-2xl border border-white/30 rounded-2xl p-4 shadow-2xl">
            <div className="flex items-center gap-4">
              <motion.div
                animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="bg-gradient-to-br from-purple-500 to-pink-500 p-3 rounded-xl flex-shrink-0"
              >
                <Sparkles className="w-6 h-6 text-white" />
              </motion.div>
              
              <div className="flex-1">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={Math.floor(Date.now() / 5000)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-sm text-gray-200 leading-relaxed"
                  >
                    {[
                      "Keep going, you're building linguistic superpowers! 💪",
                      "AI recommends a quick review session now 🔁",
                      "You're on track to master 300 words this month! 🎯",
                      "Great progress! Your retention rate is above average 📈"
                    ][Math.floor(Date.now() / 5000) % 4]}
                  </motion.p>
                </AnimatePresence>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-2 rounded-xl font-semibold text-sm hover:shadow-lg hover:shadow-purple-500/50 transition-all flex-shrink-0"
              >
                Start Review
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Progress;
