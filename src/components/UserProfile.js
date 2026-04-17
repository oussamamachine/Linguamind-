import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Mail,
  Calendar,
  Star,
  TrendingUp,
  Award,
  Target,
  Flame,
  Globe,
  Crown,
  Camera,
  Edit3,
  Check,
  X
} from 'lucide-react';
import { toast } from 'react-hot-toast';

function UserProfile() {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  // Mock stats - in real app, fetch from backend
  const stats = [
    { 
      label: 'Words Learned', 
      value: '1,247', 
      change: '+12%',
      icon: TrendingUp, 
      color: 'cyan',
      gradient: 'from-cyan-500 to-blue-500'
    },
    { 
      label: 'Current Streak', 
      value: '23 days', 
      change: '🔥',
      icon: Flame, 
      color: 'orange',
      gradient: 'from-orange-500 to-red-500'
    },
    { 
      label: 'Total XP', 
      value: '8,450', 
      change: '+245',
      icon: Star, 
      color: 'purple',
      gradient: 'from-purple-500 to-pink-500'
    },
    { 
      label: 'Achievements', 
      value: '18', 
      change: '+3',
      icon: Award, 
      color: 'yellow',
      gradient: 'from-yellow-500 to-orange-500'
    },
  ];

  const achievements = [
    { title: 'Early Bird', description: 'Complete 5 lessons before 9 AM', icon: '🌅', earned: true },
    { title: 'Word Master', description: 'Learn 1000 words', icon: '📚', earned: true },
    { title: 'Streak Legend', description: '30 day streak', icon: '🔥', earned: false },
    { title: 'Perfect Week', description: 'Complete all goals for 7 days', icon: '⭐', earned: true },
    { title: 'Polyglot', description: 'Study 5 different languages', icon: '🌍', earned: false },
    { title: 'Night Owl', description: 'Complete 10 lessons after 10 PM', icon: '🦉', earned: true },
  ];

  const recentActivity = [
    { type: 'lesson', title: 'Completed Spanish Basics', time: '2 hours ago', icon: '📖' },
    { type: 'achievement', title: 'Earned "Word Master" badge', time: '5 hours ago', icon: '🏆' },
    { type: 'streak', title: '23 day streak!', time: '1 day ago', icon: '🔥' },
    { type: 'quiz', title: 'Perfect score on French Quiz', time: '2 days ago', icon: '✨' },
  ];

  const handleSave = async () => {
    try {
      await updateProfile(formData);
      setIsEditing(false);
      toast.success('✨ Profile updated successfully!', {
        style: {
          background: '#0f172a',
          color: '#fff',
          border: '1px solid rgba(34, 211, 238, 0.3)',
        },
      });
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
    });
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header with Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/90 to-slate-800/90 backdrop-blur-xl border border-white/10"
        >
          {/* Animated Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-purple-500/10" />
          <div className="absolute inset-0">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse delay-700" />
          </div>

          <div className="relative p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center space-x-6">
                {/* Avatar */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="relative group cursor-pointer"
                >
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 p-1">
                    <div className="w-full h-full rounded-2xl bg-slate-900 flex items-center justify-center">
                      <User className="w-12 h-12 text-cyan-400" />
                    </div>
                  </div>
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    className="absolute inset-0 rounded-2xl bg-black/50 flex items-center justify-center"
                  >
                    <Camera className="w-6 h-6 text-white" />
                  </motion.div>
                </motion.div>

                {/* User Info */}
                <div className="space-y-2">
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="text-3xl font-bold bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-white focus:outline-none focus:border-cyan-500"
                    />
                  ) : (
                    <h1 className="text-3xl font-bold text-white">{user?.name}</h1>
                  )}
                  
                  <div className="flex items-center space-x-2 text-gray-400">
                    <Mail className="w-4 h-4" />
                    {isEditing ? (
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="bg-white/5 border border-white/10 rounded px-2 py-1 text-white focus:outline-none focus:border-cyan-500"
                      />
                    ) : (
                      <span>{user?.email}</span>
                    )}
                  </div>

                  <div className="flex items-center space-x-3">
                    {user?.isPremium && (
                      <span className="flex items-center space-x-1 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 text-yellow-400 text-xs font-bold px-3 py-1 rounded-full">
                        <Crown className="w-3 h-3" />
                        <span>PREMIUM</span>
                      </span>
                    )}
                    <span className="flex items-center space-x-1 text-xs text-gray-400">
                      <Calendar className="w-3 h-3" />
                      <span>Joined {new Date(user?.createdAt || Date.now()).toLocaleDateString()}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Edit Button */}
              <div className="flex items-center space-x-2">
                {isEditing ? (
                  <>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSave}
                      className="flex items-center space-x-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl font-medium transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      <span>Save</span>
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleCancel}
                      className="flex items-center space-x-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl font-medium transition-colors"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </motion.button>
                  </>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsEditing(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl font-medium transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </motion.button>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs font-bold text-green-400">{stat.change}</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400 mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold text-white">{stat.value}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Achievements */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                  <Award className="w-6 h-6 text-cyan-400" />
                  <span>Achievements</span>
                </h2>
                <span className="text-sm text-gray-400">
                  {achievements.filter(a => a.earned).length}/{achievements.length} earned
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {achievements.map((achievement, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.02 }}
                    className={`p-4 rounded-xl border transition-all ${
                      achievement.earned
                        ? 'bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/30'
                        : 'bg-white/5 border-white/10 opacity-50'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <span className="text-2xl">{achievement.icon}</span>
                      <div className="flex-1">
                        <h3 className="font-semibold text-white text-sm">{achievement.title}</h3>
                        <p className="text-xs text-gray-400 mt-1">{achievement.description}</p>
                      </div>
                      {achievement.earned && (
                        <Check className="w-5 h-5 text-cyan-400" />
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
                <TrendingUp className="w-6 h-6 text-cyan-400" />
                <span>Recent Activity</span>
              </h2>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start space-x-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <span className="text-xl">{activity.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm text-white font-medium">{activity.title}</p>
                      <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Language Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
        >
          <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
            <Globe className="w-6 h-6 text-cyan-400" />
            <span>Language Progress</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { lang: 'Spanish', flag: '🇪🇸', progress: 75, words: 450 },
              { lang: 'French', flag: '🇫🇷', progress: 60, words: 320 },
              { lang: 'German', flag: '🇩🇪', progress: 45, words: 280 },
            ].map((item, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02 }}
                className="p-4 rounded-xl bg-white/5 border border-white/10"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{item.flag}</span>
                    <span className="font-semibold text-white">{item.lang}</span>
                  </div>
                  <span className="text-xs font-bold text-cyan-400">{item.progress}%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden mb-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.progress}%` }}
                    transition={{ duration: 1, delay: 0.2 }}
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                  />
                </div>
                <p className="text-xs text-gray-400">{item.words} words learned</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  );
}

export default UserProfile;
