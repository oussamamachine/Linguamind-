import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import toast from 'react-hot-toast';
import {
  Settings,
  User,
  Globe,
  Bell,
  Volume2,
  Moon,
  Sun,
  Target,
  Zap,
  Check,
  Save,
  RotateCcw,
  Crown,
  Shield,
  Sparkles,
  ChevronRight
} from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const { settings, updateSettings } = useSettings();
  const { i18n } = useTranslation();
  
  const [formData, setFormData] = useState({
    dailyGoal: settings?.dailyGoal || 20,
    notifications: settings?.notifications !== false,
    soundEffects: settings?.soundEffects !== false,
    autoPlayAudio: settings?.autoPlayAudio !== false,
    theme: settings?.theme || 'dark',
    targetLanguage: settings?.targetLanguage || 'english',
    difficulty: settings?.difficulty || 'intermediate',
    reviewReminders: settings?.reviewReminders !== false,
  });

  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('profile');

  const languages = [
    { value: 'english', label: 'English', flag: '🇬🇧', code: 'EN', gradient: 'from-blue-500 to-red-500' },
    { value: 'french', label: 'French', flag: '🇫🇷', code: 'FR', gradient: 'from-blue-600 to-red-600' },
    { value: 'german', label: 'German', flag: '🇩🇪', code: 'DE', gradient: 'from-yellow-500 to-red-500' },
    { value: 'spanish', label: 'Spanish', flag: '🇪🇸', code: 'ES', gradient: 'from-yellow-500 to-red-600' },
    { value: 'italian', label: 'Italian', flag: '🇮🇹', code: 'IT', gradient: 'from-green-500 to-red-500' },
    { value: 'portuguese', label: 'Portuguese', flag: '🇵🇹', code: 'PT', gradient: 'from-green-600 to-red-600' },
    { value: 'mandarin', label: 'Mandarin', flag: '🇨🇳', code: 'ZH', gradient: 'from-red-600 to-yellow-500' },
    { value: 'japanese', label: 'Japanese', flag: '🇯🇵', code: 'JA', gradient: 'from-red-500 to-white' },
    { value: 'korean', label: 'Korean', flag: '🇰🇷', code: 'KO', gradient: 'from-blue-600 to-red-600' },
    { value: 'russian', label: 'Russian', flag: '🇷🇺', code: 'RU', gradient: 'from-blue-600 to-red-600' },
    { value: 'arabic', label: 'Arabic', flag: '🇸🇦', code: 'AR', gradient: 'from-green-600 to-white' },
    { value: 'hindi', label: 'Hindi', flag: '🇮🇳', code: 'HI', gradient: 'from-orange-500 to-green-600' },
  ];

  const difficultyLevels = [
    { value: 'beginner', label: 'Beginner', icon: '🌱', description: 'Just starting out' },
    { value: 'intermediate', label: 'Intermediate', icon: '🚀', description: 'Building momentum' },
    { value: 'advanced', label: 'Advanced', icon: '⚡', description: 'Master level' }
  ];

  const sections = [
    { id: 'profile', label: 'Profile', icon: User, color: 'cyan' },
    { id: 'learning', label: 'Learning', icon: Target, color: 'blue' },
    { id: 'notifications', label: 'Notifications', icon: Bell, color: 'purple' },
    { id: 'appearance', label: 'Appearance', icon: Sparkles, color: 'pink' },
  ];

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings(formData);
      toast.success('✨ Settings saved successfully!', {
        style: {
          background: '#0f172a',
          color: '#fff',
          border: '1px solid rgba(34, 211, 238, 0.3)',
        },
        iconTheme: {
          primary: '#22d3ee',
          secondary: '#0f172a',
        },
      });
    } catch (error) {
      toast.error('Failed to save settings');
      console.error('Settings save error:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setFormData({
      dailyGoal: 20,
      notifications: true,
      soundEffects: true,
      autoPlayAudio: true,
      theme: 'dark',
      targetLanguage: 'english',
      difficulty: 'intermediate',
      reviewReminders: true,
    });
    toast.success('Settings reset to defaults');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      {/* Animated background gradient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse delay-700" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-4 mb-2">
            <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl shadow-lg shadow-cyan-500/30">
              <Settings className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-cyan-100 to-blue-100 bg-clip-text text-transparent">
                Settings
              </h1>
              <p className="text-gray-400 mt-1">Customize your learning experience</p>
            </div>
          </div>

          {/* User badge */}
          {user && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center space-x-3 px-4 py-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm mt-4"
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                {user.isPremium && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-slate-950">
                    <Crown className="w-3 h-3 text-slate-900" />
                  </div>
                )}
              </div>
              <div>
                <div className="text-white font-semibold">{user.name || user.username}</div>
                <div className="text-xs text-gray-400">{user.email}</div>
              </div>
              {user.isPremium && (
                <div className="ml-auto px-3 py-1 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 text-xs font-bold text-white">
                  PREMIUM
                </div>
              )}
            </motion.div>
          )}
        </motion.div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sticky top-24">
              <div className="space-y-2">
                {sections.map((section) => {
                  const Icon = section.icon;
                  const isActive = activeSection === section.id;
                  
                  return (
                    <motion.button
                      key={section.id}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 text-white'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400' : ''}`} />
                      <span className="font-medium">{section.label}</span>
                      {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            <AnimatePresence mode="wait">
              {/* Profile Section */}
              {activeSection === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <SettingCard
                    title="Profile Information"
                    description="Manage your account details"
                    icon={User}
                    gradient="from-cyan-500 to-blue-500"
                  >
                    <div className="grid md:grid-cols-2 gap-4">
                      <InputField
                        label="Display Name"
                        value={user?.name || 'User'}
                        readOnly
                        icon={User}
                      />
                      <InputField
                        label="Email Address"
                        value={user?.email || 'user@linguamind.app'}
                        readOnly
                        icon={Shield}
                      />
                    </div>
                  </SettingCard>
                </motion.div>
              )}

              {/* Learning Section */}
              {activeSection === 'learning' && (
                <motion.div
                  key="learning"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <SettingCard
                    title="Target Language"
                    description="Choose the language you want to master"
                    icon={Globe}
                    gradient="from-blue-500 to-violet-500"
                  >
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {languages.map((lang) => (
                        <motion.button
                          key={lang.value}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleChange('targetLanguage', lang.value)}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            formData.targetLanguage === lang.value
                              ? 'border-cyan-500 bg-cyan-500/10'
                              : 'border-white/10 bg-white/5 hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <span className="text-2xl">{lang.flag}</span>
                              <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                                formData.targetLanguage === lang.value
                                  ? 'bg-cyan-500/20 text-cyan-300'
                                  : 'bg-white/10 text-gray-400'
                              }`}>
                                {lang.code || lang.value.slice(0, 2).toUpperCase()}
                              </span>
                            </div>
                            {formData.targetLanguage === lang.value && (
                              <div className="w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center">
                                <Check className="w-4 h-4 text-white" />
                              </div>
                            )}
                          </div>
                          <div className="text-left">
                            <div className="font-semibold text-white text-sm">{lang.label}</div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </SettingCard>

                  <SettingCard
                    title="Difficulty Level"
                    description="Match your current skill level"
                    icon={Target}
                    gradient="from-violet-500 to-purple-500"
                  >
                    <div className="grid md:grid-cols-3 gap-4">
                      {difficultyLevels.map((level) => (
                        <motion.button
                          key={level.value}
                          whileHover={{ y: -4 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleChange('difficulty', level.value)}
                          className={`p-6 rounded-2xl border-2 transition-all ${
                            formData.difficulty === level.value
                              ? 'border-violet-500 bg-violet-500/10 shadow-lg shadow-violet-500/20'
                              : 'border-white/10 bg-white/5 hover:border-white/20'
                          }`}
                        >
                          <div className="text-4xl mb-3">{level.icon}</div>
                          <div className="font-bold text-white mb-1">{level.label}</div>
                          <div className="text-xs text-gray-400">{level.description}</div>
                        </motion.button>
                      ))}
                    </div>
                  </SettingCard>

                  <SettingCard
                    title="Daily Learning Goal"
                    description="Set your daily vocabulary target"
                    icon={Zap}
                    gradient="from-orange-500 to-red-500"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="text-5xl font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
                          {formData.dailyGoal}
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-400">words per day</div>
                          <div className="text-xs text-gray-500">~{Math.round(formData.dailyGoal * 0.7)} reviews</div>
                        </div>
                      </div>
                      
                      <div className="relative pt-2">
                        <input
                          type="range"
                          min="5"
                          max="100"
                          step="5"
                          value={formData.dailyGoal}
                          onChange={(e) => handleChange('dailyGoal', parseInt(e.target.value))}
                          className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider-thumb"
                          style={{
                            background: `linear-gradient(to right, rgb(249, 115, 22) 0%, rgb(239, 68, 68) ${formData.dailyGoal}%, rgba(255,255,255,0.1) ${formData.dailyGoal}%, rgba(255,255,255,0.1) 100%)`
                          }}
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-2">
                          <span>Easy (5)</span>
                          <span>Moderate (50)</span>
                          <span>Intense (100)</span>
                        </div>
                      </div>
                    </div>
                  </SettingCard>
                </motion.div>
              )}

              {/* Notifications Section */}
              {activeSection === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <SettingCard
                    title="Notification Preferences"
                    description="Manage how you receive updates"
                    icon={Bell}
                    gradient="from-purple-500 to-pink-500"
                  >
                    <div className="space-y-4">
                      <ToggleItem
                        label="Enable Notifications"
                        description="Receive app notifications and updates"
                        checked={formData.notifications}
                        onChange={() => handleChange('notifications', !formData.notifications)}
                      />
                      <ToggleItem
                        label="Review Reminders"
                        description="Get reminded when words are due for review"
                        checked={formData.reviewReminders}
                        onChange={() => handleChange('reviewReminders', !formData.reviewReminders)}
                      />
                      <ToggleItem
                        label="Sound Effects"
                        description="Play sounds for correct/incorrect answers"
                        checked={formData.soundEffects}
                        onChange={() => handleChange('soundEffects', !formData.soundEffects)}
                        icon={Volume2}
                      />
                      <ToggleItem
                        label="Auto-play Audio"
                        description="Automatically play pronunciation when reviewing"
                        checked={formData.autoPlayAudio}
                        onChange={() => handleChange('autoPlayAudio', !formData.autoPlayAudio)}
                        icon={Volume2}
                      />
                    </div>
                  </SettingCard>
                </motion.div>
              )}

              {/* Appearance Section */}
              {activeSection === 'appearance' && (
                <motion.div
                  key="appearance"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <SettingCard
                    title="Theme Preference"
                    description="Choose your preferred color scheme"
                    icon={Sparkles}
                    gradient="from-pink-500 to-rose-500"
                  >
                    <div className="grid md:grid-cols-3 gap-4">
                      {[
                        { value: 'light', icon: Sun, label: 'Light Mode', gradient: 'from-yellow-400 to-orange-400' },
                        { value: 'dark', icon: Moon, label: 'Dark Mode', gradient: 'from-slate-600 to-slate-800' },
                        { value: 'system', icon: Settings, label: 'System', gradient: 'from-cyan-400 to-blue-400' }
                      ].map((theme) => {
                        const Icon = theme.icon;
                        return (
                          <motion.button
                            key={theme.value}
                            whileHover={{ y: -4 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleChange('theme', theme.value)}
                            className={`p-6 rounded-2xl border-2 transition-all ${
                              formData.theme === theme.value
                                ? 'border-pink-500 bg-pink-500/10 shadow-lg shadow-pink-500/20'
                                : 'border-white/10 bg-white/5 hover:border-white/20'
                            }`}
                          >
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${theme.gradient} flex items-center justify-center mx-auto mb-3`}>
                              <Icon className="w-6 h-6 text-white" />
                            </div>
                            <div className="font-semibold text-white">{theme.label}</div>
                            {formData.theme === theme.value && (
                              <div className="mt-2 w-2 h-2 rounded-full bg-pink-400 mx-auto animate-pulse" />
                            )}
                          </motion.button>
                        );
                      })}
                    </div>
                  </SettingCard>

                  <SettingCard
                    title="Interface Language"
                    description="Change the app's display language"
                    icon={Globe}
                    gradient="from-cyan-500 to-teal-500"
                  >
                    <div className="grid md:grid-cols-2 gap-3">
                      {[
                        { code: 'en', flag: '🇬🇧', name: 'English' },
                        { code: 'fr', flag: '🇫🇷', name: 'Français' },
                        { code: 'ar', flag: '🇸🇦', name: 'العربية' },
                        { code: 'de', flag: '🇩🇪', name: 'Deutsch' }
                      ].map((lang) => (
                        <motion.button
                          key={lang.code}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => i18n.changeLanguage(lang.code)}
                          className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all ${
                            i18n.language === lang.code
                              ? 'border-cyan-500 bg-cyan-500/10'
                              : 'border-white/10 bg-white/5 hover:border-white/20'
                          }`}
                        >
                          <span className="text-2xl">{lang.flag}</span>
                          <span className="font-medium text-white flex-1 text-left">{lang.name}</span>
                          {i18n.language === lang.code && (
                            <Check className="w-5 h-5 text-cyan-400" />
                          )}
                        </motion.button>
                      ))}
                    </div>
                  </SettingCard>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col sm:flex-row gap-4 pt-6"
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleReset}
                className="flex items-center justify-center space-x-2 px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 hover:text-white transition-all"
              >
                <RotateCcw className="w-5 h-5" />
                <span className="font-semibold">Reset to Defaults</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                disabled={saving}
                className="flex items-center justify-center space-x-2 px-8 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-semibold shadow-lg shadow-cyan-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex-1 sm:flex-initial"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    <span>Save Settings</span>
                  </>
                )}
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Reusable Components

const SettingCard = ({ title, description, icon: Icon, gradient, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl"
  >
    <div className="flex items-start space-x-4 mb-6">
      <div className={`p-3 bg-gradient-to-br ${gradient} rounded-xl shadow-lg`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div className="flex-1">
        <h3 className="text-xl font-bold text-white mb-1">{title}</h3>
        <p className="text-sm text-gray-400">{description}</p>
      </div>
    </div>
    {children}
  </motion.div>
);

const InputField = ({ label, value, readOnly, icon: Icon }) => (
  <div>
    <label className="block text-sm font-medium text-gray-400 mb-2">{label}</label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2">
          <Icon className="w-5 h-5 text-gray-500" />
        </div>
      )}
      <input
        type="text"
        value={value}
        readOnly={readOnly}
        className={`w-full ${Icon ? 'pl-10' : 'pl-4'} pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all ${
          readOnly ? 'cursor-not-allowed opacity-60' : ''
        }`}
      />
    </div>
  </div>
);

const ToggleItem = ({ label, description, checked, onChange, icon: Icon }) => (
  <motion.div
    whileHover={{ x: 4 }}
    className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all"
  >
    <div className="flex items-start space-x-3 flex-1">
      {Icon && (
        <div className="mt-1">
          <Icon className="w-5 h-5 text-gray-400" />
        </div>
      )}
      <div>
        <h4 className="font-semibold text-white mb-1">{label}</h4>
        <p className="text-sm text-gray-400">{description}</p>
      </div>
    </div>
    <button
      onClick={onChange}
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 ${
        checked
          ? 'bg-gradient-to-r from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/30'
          : 'bg-white/10'
      }`}
    >
      <motion.span
        animate={{ x: checked ? 20 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className={`inline-block h-5 w-5 rounded-full shadow-lg ${
          checked ? 'bg-white' : 'bg-gray-400'
        }`}
      />
    </button>
  </motion.div>
);

export default Settings;
