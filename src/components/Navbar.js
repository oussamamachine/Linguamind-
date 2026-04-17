import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import {
  Home,
  Star,
  MessageSquare,
  TrendingUp,
  PlusCircle,
  Menu,
  X,
  ChevronDown,
  Globe,
  LogOut,
  User,
  Settings,
  Crown
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // Language options with flags and codes
  const languages = [
    { code: 'en', flag: '🇬🇧', label: 'EN', name: 'English' },
    { code: 'fr', flag: '🇫🇷', label: 'FR', name: 'Français' },
    { code: 'ar', flag: '🇸🇦', label: 'AR', name: 'العربية' },
    { code: 'de', flag: '🇩🇪', label: 'DE', name: 'Deutsch' }
  ];

  const currentLang = languages.find(lang => lang.code === i18n.language) || languages[0];

  // Public navigation items (for non-logged-in users)
  const publicNavItems = [
    { path: '/', label: t('nav.home') || 'Home', icon: Home },
    { path: '/#features', label: t('nav.features') || 'Features', icon: Star },
    { path: '/#reviews', label: t('nav.reviews') || 'Reviews', icon: MessageSquare },
    { path: '/#pricing', label: t('nav.pricing') || 'Pricing', icon: TrendingUp }
  ];

  // Authenticated navigation items (for logged-in users)
  const authNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Home },
    { path: '/add-word', label: t('nav.addWord') || 'Add Word', icon: PlusCircle },
    { path: '/review', label: 'Review', icon: Star },
    { path: '/chat', label: 'Chat', icon: MessageSquare },
    { path: '/progress', label: t('nav.progress') || 'Progress', icon: TrendingUp }
  ];

  // Choose items based on auth state
  const navItems = user ? authNavItems : publicNavItems;

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle language change
  const changeLanguage = async (langCode) => {
    await i18n.changeLanguage(langCode);
    localStorage.setItem('i18nextLng', langCode);
    setIsLangDropdownOpen(false);
    
    // Auto RTL for Arabic
    const isRTL = langCode === 'ar';
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = langCode;
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsProfileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Main Navbar */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? 'bg-slate-950/70 backdrop-blur-2xl shadow-2xl shadow-blue-500/5 border-b border-white/10'
            : 'bg-slate-950/40 backdrop-blur-xl border-b border-white/5'
        }`}
      >
        {/* Gradient top border */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="relative"
              >
                {/* Glowing background orb */}
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500 rounded-xl blur-md opacity-50 group-hover:opacity-75 transition-opacity" />
                
                {/* Logo container with image */}
                <div className="relative w-10 h-10 bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 rounded-xl flex items-center justify-center shadow-xl p-1.5">
                  <img 
                    src="/logol.png" 
                    alt="LinguaMind Logo" 
                    className="w-full h-full object-contain brightness-0 invert"
                  />
                </div>
              </motion.div>

              {/* Brand name with gradient */}
              <div className="flex flex-col">
                <motion.h1
                  className="text-xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 bg-clip-text text-transparent tracking-tight"
                  whileHover={{ scale: 1.02 }}
                >
                  LinguaMind
                </motion.h1>
                <div className="h-[2px] w-full bg-gradient-to-r from-cyan-500/0 via-blue-500/50 to-violet-500/0 rounded-full" />
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="relative px-4 py-2 group"
                  >
                    <motion.div
                      whileHover={{ y: -2 }}
                      className="flex items-center space-x-2"
                    >
                      <Icon className={`w-4 h-4 transition-colors ${
                        active ? 'text-cyan-400' : 'text-gray-400 group-hover:text-white'
                      }`} />
                      <span className={`text-sm font-medium transition-colors ${
                        active ? 'text-white' : 'text-gray-400 group-hover:text-white'
                      }`}>
                        {item.label}
                      </span>
                    </motion.div>

                    {/* Floating underline animation */}
                    {active ? (
                      <motion.div
                        layoutId="navbar-underline"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500 rounded-full"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    ) : (
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileHover={{ scaleX: 1 }}
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-500/30 via-blue-500/30 to-violet-500/30 rounded-full origin-left"
                        transition={{ duration: 0.3 }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Right Actions */}
            <div className="flex items-center space-x-3">
              
              {/* Language Switcher Dropdown */}
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all backdrop-blur-sm"
                >
                  <Globe className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm font-semibold text-white hidden sm:inline">
                    {currentLang.flag} {currentLang.label}
                  </span>
                  <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${
                    isLangDropdownOpen ? 'rotate-180' : ''
                  }`} />
                </motion.button>

                {/* Language Dropdown */}
                <AnimatePresence>
                  {isLangDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-48 bg-slate-900/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                    >
                      {/* Gradient top accent */}
                      <div className="h-[2px] bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500" />
                      
                      <div className="p-2">
                        {languages.map((lang) => (
                          <motion.button
                            key={lang.code}
                            whileHover={{ x: 4 }}
                            onClick={() => changeLanguage(lang.code)}
                            className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-all ${
                              currentLang.code === lang.code
                                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30'
                                : 'hover:bg-white/5'
                            }`}
                          >
                            <span className="text-2xl">{lang.flag}</span>
                            <div className="flex-1 text-left">
                              <div className="text-sm font-semibold text-white">{lang.name}</div>
                              <div className="text-xs text-gray-400">{lang.label}</div>
                            </div>
                            {currentLang.code === lang.code && (
                              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                            )}
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Menu / Auth Buttons */}
              {user ? (
                <div className="relative">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                    className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all backdrop-blur-sm"
                  >
                    <div className="relative">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center">
                        <User className="w-4 h-4 text-white" />
                      </div>
                      {user.isPremium && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-slate-950">
                          <Crown className="w-2.5 h-2.5 text-slate-900" />
                        </div>
                      )}
                    </div>
                    <span className="text-sm font-medium text-white hidden sm:inline">
                      {user.name || user.username}
                    </span>
                  </motion.button>

                  {/* Profile Dropdown */}
                  <AnimatePresence>
                    {isProfileMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-56 bg-slate-900/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                      >
                        <div className="h-[2px] bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500" />
                        
                        <div className="p-2">
                          <Link
                            to="/profile"
                            onClick={() => setIsProfileMenuOpen(false)}
                            className="flex items-center space-x-3 px-4 py-2.5 rounded-xl hover:bg-white/5 transition-all group"
                          >
                            <div className="bg-cyan-500/20 p-2 rounded-lg group-hover:bg-cyan-500/30 transition-colors">
                              <User className="w-4 h-4 text-cyan-400" />
                            </div>
                            <span className="text-sm text-white">Profile</span>
                          </Link>

                          <Link
                            to="/settings"
                            onClick={() => setIsProfileMenuOpen(false)}
                            className="flex items-center space-x-3 px-4 py-2.5 rounded-xl hover:bg-white/5 transition-all group"
                          >
                            <div className="bg-blue-500/20 p-2 rounded-lg group-hover:bg-blue-500/30 transition-colors">
                              <Settings className="w-4 h-4 text-blue-400" />
                            </div>
                            <span className="text-sm text-white">Settings</span>
                          </Link>

                          <div className="my-1 h-px bg-white/10" />

                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl hover:bg-red-500/10 transition-all group"
                          >
                            <div className="bg-red-500/20 p-2 rounded-lg group-hover:bg-red-500/30 transition-colors">
                              <LogOut className="w-4 h-4 text-red-400" />
                            </div>
                            <span className="text-sm text-red-400">Sign Out</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link to="/login">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
                    >
                      {t('nav.signIn') || 'Sign In'}
                    </motion.button>
                  </Link>
                  <Link to="/register">
                    <motion.button
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      className="relative px-5 py-2 rounded-xl font-semibold text-white overflow-hidden group"
                    >
                      {/* Animated gradient background */}
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500 transition-transform group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      <span className="relative text-sm">{t('nav.getStarted') || 'Get Started'}</span>
                    </motion.button>
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5 text-white" />
                ) : (
                  <Menu className="w-5 h-5 text-white" />
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu - Sliding Panel */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
            />

            {/* Sliding Menu Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-80 bg-slate-950/95 backdrop-blur-2xl border-l border-white/10 shadow-2xl z-50 md:hidden overflow-y-auto"
            >
              {/* Gradient accent */}
              <div className="h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500" />

              <div className="p-6 space-y-6">
                {/* Mobile Nav Items */}
                <div className="space-y-2">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.path);
                    
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                          active
                            ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30'
                            : 'hover:bg-white/5'
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${active ? 'text-cyan-400' : 'text-gray-400'}`} />
                        <span className={`text-sm font-medium ${active ? 'text-white' : 'text-gray-300'}`}>
                          {item.label}
                        </span>
                        {active && <div className="ml-auto w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />}
                      </Link>
                    );
                  })}
                </div>

                {/* Mobile Language Switcher */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4">
                    Language
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {languages.map((lang) => (
                      <motion.button
                        key={lang.code}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => changeLanguage(lang.code)}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all ${
                          currentLang.code === lang.code
                            ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30'
                            : 'bg-white/5 border border-white/10 hover:bg-white/10'
                        }`}
                      >
                        <span className="text-3xl mb-1">{lang.flag}</span>
                        <span className="text-xs font-semibold text-white">{lang.label}</span>
                        {currentLang.code === lang.code && (
                          <div className="mt-1 w-1 h-1 rounded-full bg-cyan-400 animate-pulse" />
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Mobile User Actions */}
                {!user && (
                  <div className="space-y-2 pt-4 border-t border-white/10">
                    <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                      <button className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-white font-medium">
                        Sign In
                      </button>
                    </Link>
                    <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>
                      <button className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all text-white font-semibold shadow-lg shadow-cyan-500/30">
                        Get Started
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Spacer to prevent content overlap */}
      <div className="h-16" />
    </>
  );
};

export default Navbar;
