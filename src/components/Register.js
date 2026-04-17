import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Globe,
  Upload,
  Check,
  X,
  ArrowRight,
  Sparkles,
  Brain,
  Zap,
  Shield,
  Languages,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Search,
  BookOpenText
} from 'lucide-react';
import toast from 'react-hot-toast';
import { LANGUAGES } from '../data/languages';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    nativeLanguage: 'en',
    targetLanguages: [],
    avatar: null
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [selectedLang, setSelectedLang] = useState('EN');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [aiMessage, setAiMessage] = useState('');
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  // Animated neural particles
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    // Generate floating particles
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 25 + 15,
      delay: Math.random() * 5
    }));
    setParticles(newParticles);
  }, []);

  // AI micro-messages
  useEffect(() => {
    if (formData.name.length > 2 && !aiMessage) {
      setTimeout(() => {
        setAiMessage(`Nice to meet you, ${formData.name.split(' ')[0]} 👋`);
      }, 800);
    }
    
    if (formData.targetLanguages.length > 0 && formData.name.length > 2) {
      setTimeout(() => {
        setAiMessage(`Preparing your personalized AI learning path...`);
      }, 1500);
    }
  }, [formData.name, formData.targetLanguages]);

  // Password strength calculator
  useEffect(() => {
    const calculateStrength = (pwd) => {
      let strength = 0;
      if (pwd.length >= 6) strength += 25;
      if (pwd.length >= 10) strength += 25;
      if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength += 25;
      if (/\d/.test(pwd)) strength += 15;
      if (/[^a-zA-Z0-9]/.test(pwd)) strength += 10;
      return Math.min(strength, 100);
    };
    
    setPasswordStrength(calculateStrength(formData.password));
  }, [formData.password]);

  const getStrengthColor = () => {
    if (passwordStrength < 40) return 'from-red-500 to-rose-500';
    if (passwordStrength < 70) return 'from-yellow-500 to-amber-500';
    return 'from-emerald-500 to-green-500';
  };

  const getStrengthLabel = () => {
    if (passwordStrength < 40) return 'Weak';
    if (passwordStrength < 70) return 'Medium';
    return 'Strong';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    setIsTyping(true);
    
    setTimeout(() => setIsTyping(false), 500);
    validateField(name, value);
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5000000) {
        toast.error('File size must be less than 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
        setFormData({ ...formData, avatar: file });
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleTargetLanguage = (langCode) => {
    const isSelected = formData.targetLanguages.includes(langCode);
    const updatedLanguages = isSelected 
      ? formData.targetLanguages.filter(code => code !== langCode)
      : [...formData.targetLanguages, langCode];
    
    setFormData({
      ...formData,
      targetLanguages: updatedLanguages
    });
  };

  const validateField = (name, value) => {
    const errors = { ...validationErrors };
    
    if (name === 'name') {
      if (!value.trim()) {
        errors.name = 'Name is required';
      } else if (value.trim().length < 2) {
        errors.name = 'Name must be at least 2 characters';
      } else {
        delete errors.name;
      }
    }
    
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
    
    if (name === 'confirmPassword') {
      if (value !== formData.password) {
        errors.confirmPassword = 'Passwords do not match';
      } else {
        delete errors.confirmPassword;
      }
    }
    
    setValidationErrors(errors);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all fields
    validateField('name', formData.name);
    validateField('email', formData.email);
    validateField('password', formData.password);
    validateField('confirmPassword', formData.confirmPassword);
    
    if (Object.keys(validationErrors).length > 0 || !formData.name || !formData.email || !formData.password) {
      toast.error('Please fix the errors before submitting');
      return;
    }
    
    if (formData.targetLanguages.length === 0) {
      toast.error('Please select at least one language to learn');
      return;
    }

    setIsLoading(true);
    setAiMessage('Creating your personalized learning environment...');
    
    try {
      const userData = {
        name: formData.name.trim(),
        email: formData.email,
        password: formData.password,
        nativeLanguage: LANGUAGES.find(l => l.code === formData.nativeLanguage)?.name || 'English',
        targetLanguages: formData.targetLanguages.map(code => 
          LANGUAGES.find(l => l.code === code)?.name || code
        )
      };

      await register(userData);
      
      // Welcome animation
      setAiMessage('✨ Welcome to LinguaMind! Let\'s begin your journey...');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      toast.success(`🎉 Welcome aboard, ${formData.name.split(' ')[0]}!`);
      navigate('/dashboard');
    } catch (error) {
      setAiMessage('');
      toast.error(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialSignup = (provider) => {
    toast.info(`${provider} signup coming soon!`);
  };

  // Popular languages for quick selection
  const popularLanguages = LANGUAGES.filter(l => l.priority <= 8);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-100 relative overflow-hidden flex items-center justify-center py-12 px-4">
      
      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Gradient Orbs */}
        <motion.div
          className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-violet-500/20 rounded-full blur-[150px]"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[150px]"
          animate={{
            scale: [1.3, 1, 1.3],
            opacity: [0.4, 0.2, 0.4],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        {/* Neural Network Particles */}
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute bg-cyan-400/20 rounded-full"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
            }}
            animate={{
              y: [0, -40, 0],
              x: [0, Math.random() * 30 - 15, 0],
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
        <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          
          {/* Left Section - Welcome & Animation */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="text-left space-y-6 lg:pr-12 lg:sticky lg:top-8"
          >
            {/* Logo/Brand */}
            <div className="flex items-center space-x-3 mb-8">
              <div className="relative">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-violet-500 rounded-2xl blur-xl opacity-50"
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
              <span className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
                LinguaMind
              </span>
            </div>

            {/* Hero Text */}
            <div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="text-4xl lg:text-5xl font-bold mb-4 leading-tight"
              >
                <span className="bg-gradient-to-r from-white via-cyan-100 to-violet-100 bg-clip-text text-transparent">
                  Let's start your
                </span>
                <br />
                <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                  AI-powered language journey
                </span>
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="text-lg text-gray-400 leading-relaxed"
              >
                Create your free account and unlock the power of intelligent learning.
              </motion.p>
            </div>

            {/* DNA Spiral Animation */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, duration: 1 }}
              className="relative w-72 h-72 mx-auto lg:mx-0"
            >
              {/* Central Brain Orb */}
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                animate={{
                  rotate: 360,
                }}
                transition={{
                  duration: 30,
                  repeat: Infinity,
                  ease: "linear"
                }}
              >
                <div className="relative">
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500 rounded-full blur-3xl"
                    animate={{
                      scale: [1, 1.4, 1],
                      opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                    }}
                  />
                  <div className="relative w-40 h-40 bg-gradient-to-br from-cyan-500 via-violet-500 to-pink-500 rounded-full flex items-center justify-center">
                    <Brain className="w-20 h-20 text-white" />
                  </div>
                </div>
              </motion.div>

              {/* DNA Strand Effect */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, index) => (
                <motion.div
                  key={index}
                  className="absolute w-3 h-3 rounded-full"
                  style={{
                    top: '50%',
                    left: '50%',
                    marginTop: '-6px',
                    marginLeft: '-6px',
                    background: index % 2 === 0 
                      ? 'linear-gradient(135deg, #06b6d4, #8b5cf6)'
                      : 'linear-gradient(135deg, #8b5cf6, #ec4899)'
                  }}
                  animate={{
                    x: Math.cos((angle * Math.PI) / 180) * 120,
                    y: Math.sin((angle * Math.PI) / 180) * 120 + Math.sin((Date.now() / 1000 + index) * 2) * 20,
                    scale: [1, 1.5, 1],
                    opacity: [0.4, 1, 0.4],
                  }}
                  transition={{
                    duration: 5,
                    delay: index * 0.15,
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
              className="space-y-3"
            >
              {[
                { icon: Brain, text: 'AI-Powered Personalized Learning', color: 'text-cyan-400' },
                { icon: Zap, text: 'Smart Spaced Repetition System', color: 'text-violet-400' },
                { icon: Globe, text: '14+ World Languages Available', color: 'text-pink-400' },
                { icon: Shield, text: 'Secure & Private by Design', color: 'text-emerald-400' }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  whileHover={{ x: 4 }}
                  className="flex items-center space-x-3"
                >
                  <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                    <feature.icon className={`w-5 h-5 ${feature.color}`} />
                  </div>
                  <span className="text-gray-300">{feature.text}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Section - Signup Form */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            {/* Floating AI Orb with Messages */}
            <AnimatePresence>
              {(isTyping || aiMessage) && (
                <motion.div
                  initial={{ opacity: 0, scale: 0, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0, y: 20 }}
                  className="absolute -top-16 left-1/2 -translate-x-1/2 z-20"
                >
                  <div className="relative">
                    <motion.div
                      className="absolute inset-0 bg-violet-500 rounded-2xl blur-2xl"
                      animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.4, 0.7, 0.4],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                      }}
                    />
                    <div className="relative bg-gradient-to-br from-violet-500/20 to-pink-500/20 backdrop-blur-xl border border-white/20 px-6 py-3 rounded-2xl flex items-center space-x-3">
                      <div className="relative w-10 h-10 bg-gradient-to-br from-violet-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                      <p className="text-sm text-white font-medium whitespace-nowrap">
                        {aiMessage || 'AI is thinking...'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Glassmorphic Card Glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 rounded-3xl blur-2xl" />
            
            {/* Signup Card */}
            <div className="relative bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl">
              
              {/* Card Header */}
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold mb-2">Create your account</h2>
                <p className="text-gray-400 text-sm">Join thousands of learners worldwide</p>
              </div>

              {/* Signup Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Avatar Upload */}
                <div className="flex justify-center mb-6">
                  <div className="relative group">
                    <input
                      type="file"
                      id="avatar-upload"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    <label
                      htmlFor="avatar-upload"
                      className="cursor-pointer block"
                    >
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="relative"
                      >
                        {/* Glow */}
                        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 to-violet-500 rounded-full blur-xl opacity-0 group-hover:opacity-50 transition-opacity" />
                        
                        {/* Avatar Circle */}
                        <div className="relative w-24 h-24 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center overflow-hidden">
                          {avatarPreview ? (
                            <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                            <div className="text-center">
                              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-1" />
                              <span className="text-xs text-gray-500">Upload</span>
                            </div>
                          )}
                        </div>
                        
                        {/* Plus Icon */}
                        {!avatarPreview && (
                          <div className="absolute bottom-0 right-0 w-7 h-7 bg-gradient-to-br from-cyan-500 to-violet-500 rounded-full flex items-center justify-center border-2 border-slate-900">
                            <span className="text-white text-lg leading-none">+</span>
                          </div>
                        )}
                      </motion.div>
                    </label>
                    <p className="text-xs text-gray-500 text-center mt-2">Optional</p>
                  </div>
                </div>

                {/* Name Input */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                      <User className="w-5 h-5 text-gray-500" />
                    </div>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 bg-white/5 border ${
                        validationErrors.name ? 'border-red-500/50' : 'border-white/10'
                      } rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent transition-all text-white placeholder-gray-500`}
                      placeholder="Enter your full name"
                    />
                  </div>
                  <AnimatePresence>
                    {validationErrors.name && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-2 text-xs text-red-400 flex items-center space-x-1"
                      >
                        <AlertCircle className="w-3 h-3" />
                        <span>{validationErrors.name}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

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
                      } rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent transition-all text-white placeholder-gray-500`}
                      placeholder="you@example.com"
                    />
                  </div>
                  <AnimatePresence>
                    {validationErrors.email && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-2 text-xs text-red-400 flex items-center space-x-1"
                      >
                        <AlertCircle className="w-3 h-3" />
                        <span>{validationErrors.email}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Password Input with Strength Indicator */}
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
                      } rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent transition-all text-white placeholder-gray-500`}
                      placeholder="Create a strong password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  
                  {/* Password Strength Bar */}
                  {formData.password && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-2"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-400">Password Strength</span>
                        <span className="text-xs font-medium text-gray-300">{getStrengthLabel()}</span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full bg-gradient-to-r ${getStrengthColor()} rounded-full relative`}
                          initial={{ width: 0 }}
                          animate={{ width: `${passwordStrength}%` }}
                          transition={{ duration: 0.3 }}
                        >
                          <motion.div
                            className="absolute inset-0 bg-white/20"
                            animate={{
                              x: [-100, 200],
                            }}
                            transition={{
                              duration: 1.5,
                              repeat: Infinity,
                              ease: "linear"
                            }}
                          />
                        </motion.div>
                      </div>
                    </motion.div>
                  )}
                  
                  <AnimatePresence>
                    {validationErrors.password && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-2 text-xs text-red-400 flex items-center space-x-1"
                      >
                        <AlertCircle className="w-3 h-3" />
                        <span>{validationErrors.password}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Confirm Password */}
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                      <Lock className="w-5 h-5 text-gray-500" />
                    </div>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-12 py-3 bg-white/5 border ${
                        validationErrors.confirmPassword ? 'border-red-500/50' : 'border-white/10'
                      } rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent transition-all text-white placeholder-gray-500`}
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <AnimatePresence>
                    {validationErrors.confirmPassword && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-2 text-xs text-red-400 flex items-center space-x-1"
                      >
                        <AlertCircle className="w-3 h-3" />
                        <span>{validationErrors.confirmPassword}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Language Selection */}
                <div className="pt-2">
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    <Languages className="w-4 h-4 inline mr-2" />
                    Native Language
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-left flex items-center justify-between hover:bg-white/10 transition-colors"
                    >
                      <span className="flex items-center space-x-2">
                        <span className="text-2xl">{LANGUAGES.find(l => l.code === formData.nativeLanguage)?.flag}</span>
                        <span>{LANGUAGES.find(l => l.code === formData.nativeLanguage)?.name}</span>
                      </span>
                      <ChevronRight className={`w-5 h-5 transition-transform ${showLanguageDropdown ? 'rotate-90' : ''}`} />
                    </button>
                    
                    <AnimatePresence>
                      {showLanguageDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute z-50 w-full mt-2 max-h-60 overflow-y-auto bg-slate-800/95 backdrop-blur-xl border border-white/20 rounded-xl shadow-2xl"
                        >
                          {LANGUAGES.slice(0, 10).map((lang) => (
                            <button
                              key={lang.code}
                              type="button"
                              onClick={() => {
                                setFormData({ ...formData, nativeLanguage: lang.code });
                                setShowLanguageDropdown(false);
                              }}
                              className="w-full px-4 py-3 text-left hover:bg-white/10 transition-colors flex items-center space-x-3 border-b border-white/5 last:border-0"
                            >
                              <span className="text-2xl">{lang.flag}</span>
                              <div>
                                <div className="font-medium">{lang.name}</div>
                                <div className="text-xs text-gray-400">{lang.nativeName}</div>
                              </div>
                              {formData.nativeLanguage === lang.code && (
                                <CheckCircle2 className="w-5 h-5 text-cyan-400 ml-auto" />
                              )}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Target Languages */}
                <div className="pt-2">
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    <Globe className="w-4 h-4 inline mr-2" />
                    Languages to Learn <span className="text-xs text-gray-500">(select at least one)</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 bg-white/5 rounded-xl border border-white/10">
                    {popularLanguages.map((lang) => {
                      const isSelected = formData.targetLanguages.includes(lang.code);
                      return (
                        <motion.button
                          key={lang.code}
                          type="button"
                          onClick={() => toggleTargetLanguage(lang.code)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`p-3 rounded-lg border transition-all ${
                            isSelected 
                              ? 'bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border-cyan-500/50' 
                              : 'bg-white/5 border-white/10 hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <span className="text-xl">{lang.flag}</span>
                              <span className="text-sm font-medium">{lang.name}</span>
                            </div>
                            {isSelected && (
                              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                            )}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Create Account Button */}
                <motion.button
                  type="submit"
                  disabled={isLoading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative w-full py-4 rounded-xl font-semibold text-white overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed group mt-6"
                >
                  {/* Gradient Background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500 transition-transform group-hover:scale-105" />
                  
                  {/* Glow Effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-violet-500 blur-xl opacity-0 group-hover:opacity-50 transition-opacity"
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
                        <span>Creating your account...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Account</span>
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
                  LinguaMind is preparing your personalized path...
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
                    gradient: 'from-cyan-400 to-violet-400',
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
                    onClick={() => handleSocialSignup(provider.name)}
                    className="relative group"
                  >
                    {/* Glassmorphic Card */}
                    <div className={`relative p-6 bg-gradient-to-br from-blue-500/10 to-purple-500/10 
                                    border border-white/10 rounded-2xl backdrop-blur-sm
                                    hover:border-cyan-500/40 transition-all duration-300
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
                                <stop offset="0%" stopColor={provider.gradient.includes('blue') ? '#60a5fa' : provider.gradient.includes('purple') ? '#a78bfa' : '#22d3ee'} />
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
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-purple-500/5 
                                    rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </motion.button>
                ))}
              </div>

              {/* Login Link */}
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-400">
                  Already have an account?{' '}
                  <Link
                    to="/login"
                    className="text-cyan-400 hover:text-cyan-300 font-semibold relative group"
                  >
                    <span className="relative">
                      Login here
                      <motion.span
                        className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-400 to-violet-400 group-hover:w-full transition-all duration-300"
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
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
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

export default Register;
