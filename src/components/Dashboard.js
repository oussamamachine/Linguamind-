import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useVocabulary } from '../context/VocabularyContext';
import { 
  Brain,
  BookOpen,
  MessageSquare,
  TrendingUp,
  Target,
  Clock,
  CheckCircle2,
  Sparkles,
  BarChart3,
  Activity,
  Flame,
  Trophy,
  ArrowUpRight,
  PlayCircle,
  Headphones,
  Plus,
  ChevronRight
} from 'lucide-react';

const Dashboard = () => {
  const { user, api } = useAuth();
  const { dueReviews } = useVocabulary();
  const [timeOfDay, setTimeOfDay] = useState('');
  const [fetchError, setFetchError] = useState(null);
  const [liveStats, setLiveStats] = useState({
    totalWords: 0,
    masteredWords: 0,
    accuracy: 0,
    currentStreak: 0,
    weeklyGoal: 0,
    weeklyProgress: 0
  });
  const [weeklyProgressBars, setWeeklyProgressBars] = useState([
    { day: 'Mon', words: 0, target: 10 },
    { day: 'Tue', words: 0, target: 10 },
    { day: 'Wed', words: 0, target: 10 },
    { day: 'Thu', words: 0, target: 10 },
    { day: 'Fri', words: 0, target: 10 },
    { day: 'Sat', words: 0, target: 10 },
    { day: 'Sun', words: 0, target: 10 }
  ]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [aiInsights, setAiInsights] = useState([]);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setTimeOfDay('Morning');
    else if (hour < 18) setTimeOfDay('Afternoon');
    else setTimeOfDay('Evening');
  }, []);

  // Fetch dashboard + vocab stats live
  useEffect(() => {
    let mounted = true;
    const fetchStats = async () => {
  setFetchError(null);
      try {
        const [dashboardRes, vocabStatsRes] = await Promise.all([
          api.get('/api/progress/dashboard'),
          api.get('/api/vocab/stats')
        ]);

        const dashboard = dashboardRes.data?.data || {};
        const vocabStats = vocabStatsRes.data?.data?.stats || {};

        if (!mounted) return;
        // Weekly goal and progress from backend
        const weeklyGoal = dashboard.overview?.weeklyGoalTarget || 70;
        const weeklyProgress = dashboard.overview?.weeklyProgressCount || 0;

        // Build weekly bars from weeklySeries
        const series = Array.isArray(dashboard.weeklySeries) ? dashboard.weeklySeries : [];
        const map = Object.fromEntries(series.map(d => [d._id, d.wordsReviewed || 0]));
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const last7 = [...Array(7)].map((_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          const key = d.toISOString().slice(0, 10);
          return { day: days[d.getDay()], words: map[key] || 0, target: Math.ceil(weeklyGoal / 7) };
        });

        setWeeklyProgressBars(last7);
        setRecentActivity(Array.isArray(dashboard.recentActivity) ? dashboard.recentActivity : []);

        // Lightweight insights from data
        const insights = [];
        insights.push({ title: 'Peak Day', description: `${last7.reduce((a,b)=> a.words>b.words?a:b, {day:'',words:0}).day} had your most reviews`, icon: Clock, color: 'blue' });
        insights.push({ title: 'Mastery Trend', description: `Mastered ${vocabStats.masteredWords || 0} of ${vocabStats.totalWords || 0} words`, icon: TrendingUp, color: 'emerald' });
        insights.push({ title: 'Next Goal', description: `${Math.max(0, weeklyGoal - weeklyProgress)} reviews left to hit your weekly goal`, icon: Trophy, color: 'amber' });
        setAiInsights(insights);

        setLiveStats({
          totalWords: vocabStats.totalWords || 0,
          masteredWords: vocabStats.masteredWords || 0,
          accuracy: Math.round(vocabStats.averageSuccess || 0),
          currentStreak: dashboard.overview?.currentStreak || 0,
          weeklyGoal,
          weeklyProgress
        });
      } catch (e) {
        console.error('Dashboard load error:', e);
        setFetchError(e?.response?.data?.message || e.message || 'Failed to load dashboard');
      } finally {
      }
    };
    fetchStats();
    return () => { mounted = false; };
  }, [api]);

  const learningStats = [
    {
      label: 'Words Mastered',
      value: liveStats.masteredWords || liveStats.totalWords,
      change: '+23',
      trend: 'up',
      icon: BookOpen,
      gradient: 'from-blue-500 to-cyan-500',
      glow: 'blue'
    },
    {
      label: 'Due for Review',
      value: (dueReviews || []).length,
      change: '-5',
      trend: 'down',
      icon: Clock,
      gradient: 'from-purple-500 to-pink-500',
      glow: 'purple'
    },
    {
      label: 'Accuracy Rate',
      value: `${liveStats.accuracy}%`,
      change: '+4%',
      trend: 'up',
      icon: Target,
      gradient: 'from-emerald-500 to-teal-500',
      glow: 'emerald'
    },
    {
      label: 'Study Streak',
      value: liveStats.currentStreak,
      change: 'days',
      trend: 'neutral',
      icon: Flame,
      gradient: 'from-orange-500 to-red-500',
      glow: 'orange'
    }
  ];

  const quickActions = [
    {
      title: 'AI Tutor Chat',
      description: 'Practice with AI',
      icon: Brain,
      link: '/chat',
      gradient: 'from-violet-500 to-purple-500'
    },
    {
      title: 'Add Words',
      description: 'Expand vocabulary',
      icon: Plus,
      link: '/add-word',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      title: 'Review Cards',
  description: `${(dueReviews || []).length} pending`,
      icon: BookOpen,
      link: '/review',
      gradient: 'from-pink-500 to-rose-500'
    },
    {
      title: 'Pronunciation',
      description: 'Voice practice',
      icon: Headphones,
      link: '/chat',
      gradient: 'from-emerald-500 to-teal-500'
    }
  ];

  // removed hardcoded recentActivity/weeklyProgress/aiInsights in favor of live state

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-100 relative overflow-hidden">
      
      {/* Animated Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Gradient Orbs */}
        <motion.div
          className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/20 rounded-full blur-[128px]"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/20 rounded-full blur-[128px]"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-[1600px] mx-auto px-6 py-8">
        
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
                Good {timeOfDay}, {user?.name || user?.username} 👋
              </h1>
              <p className="text-gray-400 text-lg">
                You're making great progress. Let's keep the momentum going!
              </p>
            </div>
            
            {/* Premium Badge */}
            {user?.isPremium && (
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                <div className="relative px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl font-semibold flex items-center space-x-2">
                  <Sparkles className="w-5 h-5" />
                  <span>Premium</span>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>

          {/* Error banner */}
          {fetchError && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
              {String(fetchError)}
            </div>
          )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {learningStats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="relative group"
            >
              {/* Glow Effect */}
              <div className={`absolute inset-0 bg-gradient-to-r ${stat.gradient} rounded-2xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity`} />
              
              {/* Card */}
              <div className="relative h-full p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 group-hover:border-white/20 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.gradient}`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  
                  {stat.trend !== 'neutral' && (
                    <div className={`flex items-center space-x-1 text-sm ${
                      stat.trend === 'up' ? 'text-emerald-400' : 'text-red-400'
                    }`}>
                      <ArrowUpRight className={`w-4 h-4 ${stat.trend === 'down' ? 'rotate-90' : ''}`} />
                      <span>{stat.change}</span>
                    </div>
                  )}
                </div>
                
                <div>
                  <div className="text-3xl font-bold mb-1">{stat.value}</div>
                  <div className="text-sm text-gray-400">{stat.label}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          
          {/* Weekly Progress Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 relative group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl blur-2xl opacity-50" />
            <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 h-full">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold mb-1">Weekly Progress</h3>
                  <p className="text-sm text-gray-400">{liveStats.weeklyProgress}/{liveStats.weeklyGoal} weekly goal</p>
                </div>
                <div className="flex items-center space-x-2">
                  <BarChart3 className="w-5 h-5 text-blue-400" />
                </div>
              </div>
              
              {/* Bar Chart */}
              <div className="flex items-end justify-between h-48 space-x-3">
                {weeklyProgressBars.map((day, index) => (
                  <motion.div
                    key={index}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: index * 0.1, type: "spring" }}
                    className="flex-1 flex flex-col items-center justify-end"
                  >
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className="w-full relative group/bar cursor-pointer"
                      style={{ height: `${(day.words / 15) * 100}%` }}
                    >
                      <div className={`absolute inset-0 rounded-t-lg ${
                        day.words >= day.target 
                          ? 'bg-gradient-to-t from-blue-500 to-cyan-400' 
                          : 'bg-gradient-to-t from-purple-500/50 to-pink-500/50'
                      }`} />
                      
                      {/* Tooltip */}
                      <div className="absolute -top-12 left-1/2 -translate-x-1/2 px-3 py-1 bg-slate-800 rounded-lg text-xs font-semibold opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap">
                        {day.words} words
                      </div>
                    </motion.div>
                    
                    <div className="text-xs text-gray-500 mt-2">{day.day}</div>
                  </motion.div>
                ))}
              </div>
              
              {/* Progress Bar */}
              <div className="mt-6 pt-6 border-t border-white/10">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Weekly Goal</span>
                  <span className="font-semibold text-blue-400">{liveStats.weeklyProgress}/{liveStats.weeklyGoal}</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(liveStats.weeklyGoal ? (liveStats.weeklyProgress / liveStats.weeklyGoal) * 100 : 0)}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full relative"
                  >
                    <div className="absolute inset-0 bg-white/20 animate-pulse" />
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* AI Insights Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl blur-2xl opacity-50" />
            <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 h-full">
                <div className="flex items-center space-x-2 mb-6">
                <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold">AI Insights</h3>
              </div>
              
              <div className="space-y-4">
                {aiInsights.map((insight, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    whileHover={{ x: 4 }}
                    className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all cursor-pointer group/insight"
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-lg bg-${insight.color}-500/20 group-hover/insight:bg-${insight.color}-500/30 transition-colors`}>
                        <insight.icon className={`w-4 h-4 text-${insight.color}-400`} />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-sm mb-1">{insight.title}</div>
                        <div className="text-xs text-gray-400">{insight.description}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-600 group-hover/insight:text-gray-400 transition-colors" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                to={action.link}
              >
                <motion.div
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative group cursor-pointer"
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${action.gradient} rounded-xl blur-lg opacity-0 group-hover:opacity-40 transition-opacity`} />
                  <div className="relative p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 group-hover:border-white/20 transition-all">
                    <div className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${action.gradient} mb-3`}>
                      <action.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="font-semibold mb-1">{action.title}</div>
                    <div className="text-sm text-gray-400">{action.description}</div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="relative group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 rounded-2xl blur-2xl" />
            <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Recent Activity</h3>
                <Activity className="w-5 h-5 text-gray-400" />
              </div>
              
              <div className="space-y-3">
                {recentActivity.map((activity, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    whileHover={{ x: 4 }}
                    className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer group/activity"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-blue-500/20">
                        <CheckCircle2 className="w-4 h-4 text-blue-400" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-semibold text-sm">{activity.word}</span>
                          <span className="text-gray-500">•</span>
                          <span className="text-sm text-gray-400">{activity.translation}</span>
                        </div>
                        <div className="text-xs text-gray-500">{activity.language}</div>
                      </div>
                      <div className="text-xs text-gray-600">{new Date(activity.time).toLocaleString()}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              <Link to="/review">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full mt-4 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all flex items-center justify-center space-x-2 text-sm font-medium"
                >
                  <span>View All Activity</span>
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              </Link>
            </div>
          </motion.div>

          {/* Learning Recommendations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="relative group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-2xl blur-2xl" />
            <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 h-full">
              <div className="flex items-center space-x-2 mb-6">
                <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold">Recommended Next</h3>
              </div>
              
              <div className="space-y-4">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="p-5 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 cursor-pointer group/rec"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-semibold">Daily Review Session</div>
                    <Clock className="w-5 h-5 text-blue-400" />
                  </div>
                  <p className="text-sm text-gray-400 mb-4">
                    {(dueReviews || []).length} cards waiting for review. Perfect time to reinforce your memory!
                  </p>
                  <Link to="/review">
                    <button className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-lg hover:shadow-blue-500/50 transition-all font-medium text-sm flex items-center justify-center space-x-2">
                      <PlayCircle className="w-4 h-4" />
                      <span>Start Review</span>
                    </button>
                  </Link>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="p-5 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 cursor-pointer group/rec"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-semibold">AI Conversation Practice</div>
                    <MessageSquare className="w-5 h-5 text-purple-400" />
                  </div>
                  <p className="text-sm text-gray-400 mb-4">
                    Practice real conversations with AI. Best for evening learning!
                  </p>
                  <Link to="/chat">
                    <button className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:shadow-lg hover:shadow-purple-500/50 transition-all font-medium text-sm flex items-center justify-center space-x-2">
                      <Brain className="w-4 h-4" />
                      <span>Start Chat</span>
                    </button>
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Motivational Banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-8 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-2xl blur-2xl" />
          <div className="relative p-8 rounded-2xl bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 border border-white/10 backdrop-blur-xl">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center space-x-4">
                <div className="p-4 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold mb-1">Almost There! 🎯</div>
                  <p className="text-gray-400">Just 3 more words to hit your 250 milestone. Keep going!</p>
                </div>
              </div>
              <Link to="/add-word">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 hover:shadow-2xl hover:shadow-orange-500/50 transition-all font-bold flex items-center space-x-2"
                >
                  <span>Add Words Now</span>
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              </Link>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default Dashboard;
