import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Brain,
  Globe,
  ChevronRight,
  Zap,
  Shield,
  Search,
  BookOpenText
} from 'lucide-react';
import toast from 'react-hot-toast';

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [selectedLang, setSelectedLang] = useState('EN');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  // Animated neural particles
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    // Generate floating particles
    const newParticles = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 20 + 10,
      delay: Math.random() * 5
    }));
    setParticles(newParticles);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    setIsTyping(true);
    
    // Clear typing state after delay
    setTimeout(() => setIsTyping(false), 500);
    
    // Real-time validation
    validateField(name, value);
  };

  const validateField = (name, value) => {
    const errors = { ...validationErrors };
    
    if (name === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value) {
        errors.email = 'Email is required';
      } else if (!emailRegex.test(value)) {
        errors.email = 'Invalid email format';
      } else {
        delete errors.email;
      }
    }
    
    if (name === 'password') {
      if (!value) {
        errors.password = 'Password is required';
      } else if (value.length < 6) {
        errors.password = 'Password must be at least 6 characters';
      } else {
        delete errors.password;
      }
    }
    
    setValidationErrors(errors);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all fields
    validateField('email', formData.email);
    validateField('password', formData.password);
    
    if (Object.keys(validationErrors).length > 0 || !formData.email || !formData.password) {
      toast.error('Please fix the errors before submitting');
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await login({ email: formData.email, password: formData.password });
      if (result?.success) {
        toast.success('🎉 Welcome back to LinguaMind!');
        navigate('/dashboard');
      } else {
        toast.error(result?.message || 'Login failed. Please check your credentials.');
      }
    } catch (error) {
      toast.error(error.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    toast.info(`${provider} login coming soon!`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-100 relative overflow-hidden flex items-center justify-center">
      
      {/* Animated Background Elements */}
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
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-violet-500/20 rounded-full blur-[128px]"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        {/* Neural Network Particles */}
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute w-1 h-1 bg-blue-400/30 rounded-full"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, Math.random() * 20 - 10, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Section - Welcome Text & Animation */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="text-left space-y-6 lg:pr-12"
          >
            {/* Logo/Brand */}
            <div className="flex items-center space-x-3 mb-8">
              <div className="relative">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-blue-500 to-violet-500 rounded-2xl blur-xl opacity-50"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 0.7, 0.5],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                  }}
                />
                <div className="relative w-12 h-12 rounded-2xl overflow-hidden flex items-center justify-center">
                  <img src="/logol.png" alt="LinguaMind" className="w-full h-full object-contain" />
                </div>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
                LinguaMind
              </span>
            </div>

            {/* Hero Text */}
            <div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="text-5xl lg:text-6xl font-bold mb-4"
              >
                <span className="bg-gradient-to-r from-white via-blue-100 to-violet-100 bg-clip-text text-transparent">
                  Welcome back to
                </span>
                <br />
                <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                  LinguaMind.
                </span>
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="text-xl text-gray-400 leading-relaxed"
              >
                Continue your journey to mastering languages with AI-powered learning.
              </motion.p>
            </div>

            {/* Animated Neural Network Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, duration: 1 }}
              className="relative w-64 h-64 mx-auto lg:mx-0"
            >
              {/* Central Orb */}
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                animate={{
                  rotate: 360,
                }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  ease: "linear"
                }}
              >
                <div className="relative">
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-blue-500 to-violet-500 rounded-full blur-2xl"
                    animate={{
                      scale: [1, 1.3, 1],
                      opacity: [0.4, 0.7, 0.4],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                    }}
                  />
                  <div className="relative w-32 h-32 bg-gradient-to-br from-blue-500 via-violet-500 to-pink-500 rounded-full flex items-center justify-center">
                    <Sparkles className="w-16 h-16 text-white" />
                  </div>
                </div>
              </motion.div>

              {/* Orbiting Nodes */}
              {[0, 60, 120, 180, 240, 300].map((angle, index) => (
                <motion.div
                  key={index}
                  className="absolute w-4 h-4 bg-blue-400 rounded-full"
                  style={{
                    top: '50%',
                    left: '50%',
                    marginTop: '-8px',
                    marginLeft: '-8px',
                  }}
                  animate={{
                    x: Math.cos((angle * Math.PI) / 180) * 100,
                    y: Math.sin((angle * Math.PI) / 180) * 100,
                    scale: [1, 1.5, 1],
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{
                    duration: 4,
                    delay: index * 0.2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </motion.div>

            {/* Features */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="space-y-3 pt-6"
            >
              {[
                { icon: Brain, text: 'AI-Powered Language Tutor' },
                { icon: Zap, text: 'Smart Spaced Repetition' },
                { icon: Globe, text: 'Arabic & African Languages' }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  whileHover={{ x: 4 }}
                  className="flex items-center space-x-3 text-gray-400"
                >
                  <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                    <feature.icon className="w-5 h-5 text-blue-400" />
                  </div>
                  <span>{feature.text}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Section - Login Card */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            {/* Floating AI Orb */}
            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  className="absolute -top-12 -right-12 z-20"
                >
                  <div className="relative">
                    <motion.div
                      className="absolute inset-0 bg-violet-500 rounded-full blur-2xl"
                      animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.5, 0.8, 0.5],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                      }}
                    />
                    <div className="relative w-16 h-16 bg-gradient-to-br from-violet-500 to-pink-500 rounded-full flex items-center justify-center">
                      <Sparkles className="w-8 h-8 text-white" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Glassmorphic Card Glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-violet-500/20 rounded-3xl blur-2xl" />
            
            {/* Login Card */}
            <div className="relative bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl">
              
              {/* Card Header */}
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-2">Sign in to your account</h2>
                <p className="text-gray-400 text-sm">Enter your credentials to continue</p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                
                {/* Email Input */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                      <Mail className="w-5 h-5 text-gray-500" />
                    </div>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 bg-white/5 border ${
                        validationErrors.email ? 'border-red-500/50' : 'border-white/10'
                      } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all text-white placeholder-gray-500`}
                      placeholder="you@example.com"
                    />
                    {/* Glow effect on focus */}
                    <motion.div
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500 to-violet-500 opacity-0 -z-10 blur-xl"
                      whileFocus={{ opacity: 0.2 }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  {/* Validation Tooltip */}
                  <AnimatePresence>
                    {validationErrors.email && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-2 text-xs text-red-400 flex items-center space-x-1"
                      >
                        <span>⚠️</span>
                        <span>{validationErrors.email}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Password Input */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                      <Lock className="w-5 h-5 text-gray-500" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={formData.password}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-12 py-3 bg-white/5 border ${
                        validationErrors.password ? 'border-red-500/50' : 'border-white/10'
                      } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all text-white placeholder-gray-500`}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                    <motion.div
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500 to-violet-500 opacity-0 -z-10 blur-xl"
                      whileFocus={{ opacity: 0.2 }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <AnimatePresence>
                    {validationErrors.password && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-2 text-xs text-red-400 flex items-center space-x-1"
                      >
                        <span>⚠️</span>
                        <span>{validationErrors.password}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Forgot Password */}
                <div className="text-right">
                  <button
                    type="button"
                    className="text-sm text-blue-400 hover:text-blue-300 transition-colors relative group"
                  >
                    <span className="relative">
                      Forgot password?
                      <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-400 group-hover:w-full transition-all duration-300" />
                    </span>
                  </button>
                </div>

                {/* Login Button */}
                <motion.button
                  type="submit"
                  disabled={isLoading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative w-full py-4 rounded-xl font-semibold text-white overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {/* Gradient Background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-violet-500 transition-transform group-hover:scale-105" />
                  
                  {/* Glow Effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-blue-500 to-violet-500 blur-xl opacity-0 group-hover:opacity-50 transition-opacity"
                  />
                  
                  {/* Button Content */}
                  <div className="relative flex items-center justify-center space-x-2">
                    {isLoading ? (
                      <>
                        <motion.div
                          className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In</span>
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </div>
                </motion.button>

                {/* AI Learning Status */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="text-center text-xs text-gray-500 italic"
                >
                  <Sparkles className="w-3 h-3 inline mr-1" />
                  LinguaMind is learning with you…
                </motion.div>
              </form>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-transparent text-gray-500">or continue with</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { 
                    name: 'Google', 
                    icon: Search,
                    gradient: 'from-blue-400 to-cyan-400',
                    hoverGlow: 'group-hover:shadow-blue-500/50'
                  },
                  { 
                    name: 'Apple', 
                    icon: Brain,
                    gradient: 'from-purple-400 to-pink-400',
                    hoverGlow: 'group-hover:shadow-purple-500/50'
                  },
                  { 
                    name: 'Facebook', 
                    icon: BookOpenText,
                    gradient: 'from-blue-400 to-violet-400',
                    hoverGlow: 'group-hover:shadow-violet-500/50'
                  }
                ].map((provider, index) => (
                  <motion.button
                    key={provider.name}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSocialLogin(provider.name)}
                    className="relative group"
                  >
                    {/* Glassmorphic Card */}
                    <div className={`relative p-6 bg-gradient-to-br from-blue-500/10 to-purple-500/10 
                                    border border-white/10 rounded-2xl backdrop-blur-sm
                                    hover:border-blue-500/40 transition-all duration-300
                                    shadow-lg ${provider.hoverGlow}`}>
                      {/* Icon with Gradient */}
                      <div className="flex justify-center mb-3">
                        <div className={`p-3 rounded-xl bg-gradient-to-br ${provider.gradient} bg-opacity-10`}>
                          <provider.icon className={`w-8 h-8 bg-gradient-to-r ${provider.gradient} 
                                                     text-transparent bg-clip-text`} 
                                         style={{ 
                                           filter: 'drop-shadow(0 0 8px currentColor)',
                                           stroke: `url(#gradient-${provider.name})`,
                                           strokeWidth: 1.5
                                         }} 
                          />
                          {/* SVG Gradient Definition */}
                          <svg width="0" height="0" style={{ position: 'absolute' }}>
                            <defs>
                              <linearGradient id={`gradient-${provider.name}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor={provider.gradient.includes('blue') ? '#60a5fa' : provider.gradient.includes('purple') ? '#a78bfa' : '#60a5fa'} />
                                <stop offset="100%" stopColor={provider.gradient.includes('cyan') ? '#22d3ee' : provider.gradient.includes('pink') ? '#f472b6' : '#8b5cf6'} />
                              </linearGradient>
                            </defs>
                          </svg>
                        </div>
                      </div>
                      
                      {/* Provider Name */}
                      <p className={`text-sm font-semibold text-center bg-gradient-to-r ${provider.gradient} 
                                    bg-clip-text text-transparent`}>
                        {provider.name}
                      </p>
                    </div>

                    {/* Glow Effect on Hover */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 
                                    rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </motion.button>
                ))}
              </div>

              {/* Sign Up Link */}
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-400">
                  New here?{' '}
                  <Link
                    to="/register"
                    className="text-blue-400 hover:text-blue-300 font-semibold relative group"
                  >
                    <span className="relative">
                      Create an account
                      <motion.span
                        className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-400 to-violet-400 group-hover:w-full transition-all duration-300"
                      />
                    </span>
                    <ChevronRight className="w-4 h-4 inline ml-1 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </p>
              </div>

              {/* Language Switcher */}
              <div className="mt-6 flex items-center justify-center space-x-2">
                <Globe className="w-4 h-4 text-gray-500" />
                <div className="flex items-center space-x-1">
                  {['EN', 'AR', 'FR'].map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setSelectedLang(lang)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                        selectedLang === lang
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : 'text-gray-500 hover:text-gray-300'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Security Badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20"
      >
        <div className="flex items-center space-x-2 px-4 py-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full text-xs text-gray-400">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span>Secured with 256-bit encryption</span>
        </div>
      </motion.div>
    </div>
  );
}

export default Login;
