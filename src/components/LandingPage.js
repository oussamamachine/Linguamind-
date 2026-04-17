import React, { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, 
  MessageSquare, 
  TrendingUp, 
  Mic,
  Sparkles,
  ChevronRight,
  Check,
  Star,
  Play,
  ArrowRight,
  Layers,
  Target
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.3], [1, 0.95]);

  // Auto-rotate testimonials (moved after testimonials definition to satisfy lint rules)

  const features = [
    {
      icon: Brain,
      title: 'AI Vocabulary Mastery',
      description: 'Smart algorithms adapt to your learning style, ensuring you remember words forever.',
      gradient: 'from-blue-500 to-cyan-400',
      delay: 0.1
    },
    {
      icon: MessageSquare,
      title: 'Smart Chat Practice',
      description: 'Talk with AI in real conversations. Get instant corrections and natural feedback.',
      gradient: 'from-purple-500 to-pink-400',
      delay: 0.2
    },
    {
      icon: TrendingUp,
      title: 'Progress Tracking',
      description: 'Beautiful analytics show your growth. Watch your fluency improve day by day.',
      gradient: 'from-emerald-500 to-teal-400',
      delay: 0.3
    },
    {
      icon: Mic,
      title: 'Pronunciation Coach',
      description: 'Perfect your accent with AI voice analysis. Sound like a native speaker.',
      gradient: 'from-orange-500 to-red-400',
      delay: 0.4
    }
  ];

  const steps = [
    {
      number: '01',
      title: 'Add Your Words',
      description: 'Import vocabulary from anywhere or let AI suggest what you need to learn.',
      icon: Layers
    },
    {
      number: '02',
      title: 'Practice with AI',
      description: 'Chat naturally, get corrections, and build confidence through conversation.',
      icon: MessageSquare
    },
    {
      number: '03',
      title: 'Track Progress',
      description: 'See your improvement with smart analytics and personalized insights.',
      icon: Target
    }
  ];

  const testimonials = [
    {
      name: 'Youssef Benali',
      role: 'Software Engineer',
      country: '🇲🇦 Morocco',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Youssef',
      quote: 'LinguaMind helped me land my dream job in Canada. The AI chat felt like talking to a real tutor!',
      rating: 5
    },
    {
      name: 'Amina Hassan',
      role: 'Medical Student',
      country: '🇪🇬 Egypt',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Amina',
      quote: 'I went from basic French to fluent in 6 months. The pronunciation coach is a game-changer.',
      rating: 5
    },
    {
      name: 'Ibrahim Okonkwo',
      role: 'Entrepreneur',
      country: '🇳🇬 Nigeria',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ibrahim',
      quote: 'The best investment I made this year. My English improved so much, I closed deals in London!',
      rating: 5
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  const chatDemo = [
    { user: true, text: "How do I say 'I love learning' in French?", lang: 'EN' },
    { user: false, text: "Great question! In French, you say: 'J'adore apprendre' (zhah-DOR ah-PRAHN-druh)", lang: 'FR' },
    { user: true, text: "Can you explain the pronunciation?", lang: 'EN' },
    { user: false, text: "Of course! 'J'adore' means 'I love' and 'apprendre' means 'to learn'. The 'J'' sound is soft, and the 'r' is guttural.", lang: 'FR' }
  ];

  const pricingTiers = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      description: 'Perfect to get started',
      features: [
        '50 vocabulary words',
        'Basic AI chat (5 msgs/day)',
        'Progress tracking',
        'Community access'
      ],
      gradient: 'from-gray-500 to-gray-600',
      popular: false
    },
    {
      name: 'Pro',
      price: '$9',
      period: 'per month',
      description: 'For serious learners',
      features: [
        'Unlimited vocabulary',
        'Unlimited AI chat',
        'Pronunciation coach',
        'Advanced analytics',
        'Offline mode',
        'Priority support'
      ],
      gradient: 'from-blue-500 to-purple-500',
      popular: true
    },
    {
      name: 'Master',
      price: '$19',
      period: 'per month',
      description: 'For professionals',
      features: [
        'Everything in Pro',
        'Multiple languages',
        '1-on-1 coaching sessions',
        'Custom learning paths',
        'Team collaboration',
        'API access'
      ],
      gradient: 'from-purple-500 to-pink-500',
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-[#0b1120] text-white overflow-hidden font-['Inter']">
      
      {/* Animated Background Grid */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,112,243,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,112,243,0.03)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]" />
      </div>

      {/* Gradient Orbs */}
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-[128px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[600px] h-[600px] bg-purple-500/20 rounded-full blur-[128px] pointer-events-none" />

      {/* Navigation */}
      <motion.nav 
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#0b1120]/80 border-b border-white/5"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <motion.div 
            className="flex items-center space-x-3"
            whileHover={{ scale: 1.02 }}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <img src="/logol.png" alt="LinguaMind" className="w-6 h-6 object-contain" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              LinguaMind
            </span>
          </motion.div>

          <div className="hidden md:flex items-center space-x-8 text-sm">
            <a href="#features" className="text-gray-400 hover:text-white transition-colors">{t('nav.features')}</a>
            <a href="#how-it-works" className="text-gray-400 hover:text-white transition-colors">{t('nav.how')}</a>
            <a href="#testimonials" className="text-gray-400 hover:text-white transition-colors">{t('nav.reviews')}</a>
            <a href="#pricing" className="text-gray-400 hover:text-white transition-colors">{t('nav.pricing')}</a>
          </div>

          <div className="flex items-center space-x-4">
            <motion.button
              className="px-5 py-2 text-sm text-gray-300 hover:text-white transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
            >
              {t('nav.signIn')}
            </motion.button>
            <motion.button
              className="px-6 py-2.5 text-sm bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-semibold
                         hover:shadow-lg hover:shadow-purple-500/50 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/register')}
            >
              {t('nav.startFree')}
            </motion.button>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <motion.section 
        className="relative min-h-screen flex items-center justify-center px-6 pt-24"
        style={{ opacity: heroOpacity, scale: heroScale }}
      >
        <div className="relative z-10 max-w-6xl mx-auto text-center">
          
          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-6xl md:text-8xl font-bold mb-6 leading-[1.1]"
          >
            <span className="block bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
              {t('hero.title1')}
            </span>
            <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              {t('hero.title2')}
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto leading-relaxed"
          >
            {t('hero.subtitle')}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <motion.button
              className="px-8 py-4 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-2xl font-bold text-lg
                         flex items-center group hover:shadow-2xl hover:shadow-purple-500/50 transition-all min-w-[200px] justify-center"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/register')}
            >
              {t('hero.ctaPrimary')}
              <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </motion.button>

            <motion.button
              className="px-8 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl font-semibold text-lg
                         hover:bg-white/10 transition-all flex items-center group min-w-[200px] justify-center"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => document.getElementById('demo').scrollIntoView({ behavior: 'smooth' })}
            >
              <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
              {t('hero.ctaSecondary')}
            </motion.button>
          </motion.div>

          {/* Hero Visual - 3D Floating Brain Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="relative mx-auto max-w-4xl"
          >
            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-br from-blue-500/10 to-purple-500/10 backdrop-blur-xl p-8 shadow-2xl">
              {/* Mockup Placeholder */}
              <div className="relative aspect-video rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    animate={{ 
                      rotate: 360,
                      scale: [1, 1.1, 1]
                    }}
                    transition={{ 
                      rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                      scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                    }}
                  >
                    <Brain className="w-32 h-32 text-blue-400 opacity-20" />
                  </motion.div>
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
                  
                  {/* Floating UI Elements */}
                  <motion.div
                    className="absolute top-8 left-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-xl"
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500" />
                      <div>
                        <div className="text-sm font-semibold">Daily Streak</div>
                        <div className="text-xs text-gray-400">15 days 🔥</div>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    className="absolute bottom-8 right-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-xl"
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, delay: 1 }}
                  >
                    <div className="flex items-center space-x-2">
                      <Check className="w-5 h-5 text-emerald-400" />
                      <span className="text-sm font-semibold">125 words mastered</span>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Floating Particles */}
            <motion.div
              className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 blur-2xl opacity-50"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 4, repeat: Infinity }}
            />
            <motion.div
              className="absolute -bottom-4 -left-4 w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 blur-2xl opacity-50"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 4, repeat: Infinity, delay: 2 }}
            />
          </motion.div>
        </div>
      </motion.section>

      {/* Features Section */}
      <section id="features" className="relative py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeader 
            title={t('sections.featuresTitle')}
            subtitle={t('sections.featuresSubtitle')}
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
            {features.map((feature, index) => (
              <FeatureCard key={index} feature={feature} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="relative py-32 px-6 bg-gradient-to-b from-transparent via-blue-500/5 to-transparent">
        <div className="max-w-6xl mx-auto">
          <SectionHeader 
            title={t('sections.howTitle')}
            subtitle={t('sections.howSubtitle')}
          />

          <div className="mt-20 space-y-12">
            {steps.map((step, index) => (
              <StepCard key={index} step={step} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* AI Chat Demo Section */}
      <section id="demo" className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <SectionHeader 
            title={t('sections.demoTitle')}
            subtitle={t('sections.demoSubtitle')}
          />

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mt-16 rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-xl"
          >
            <div className="p-8 space-y-4">
              {chatDemo.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: message.user ? 20 : -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.2 }}
                  className={`flex ${message.user ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-lg ${message.user ? 'order-2' : 'order-1'}`}>
                    <div className={`inline-block px-6 py-4 rounded-2xl ${
                      message.user 
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
                        : 'bg-white/5 border border-white/10 text-gray-100'
                    }`}>
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-xs font-semibold opacity-70">{message.lang}</span>
                        {!message.user && <Sparkles className="w-3 h-3 opacity-70" />}
                      </div>
                      <p className="text-sm leading-relaxed">{message.text}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <SectionHeader 
            title={t('sections.testimonialsTitle')}
            subtitle={t('sections.testimonialsSubtitle')}
          />

          <div className="mt-16 relative">
            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((testimonial, index) => (
                <TestimonialCard 
                  key={index} 
                  testimonial={testimonial} 
                  isActive={index === activeTestimonial}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="relative py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeader 
            title={t('sections.pricingTitle')}
            subtitle={t('sections.pricingSubtitle')}
          />

          <div className="grid md:grid-cols-3 gap-6 mt-16">
            {pricingTiers.map((tier, index) => (
              <PricingCard key={index} tier={tier} />
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative py-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="rounded-3xl bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 border border-white/10 p-12 backdrop-blur-xl"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                {t('sections.finalCtaTitle')}
              </span>
            </h2>
            <p className="text-xl text-gray-400 mb-8">
              Join over 100,000 learners from Morocco, the Arab world, and Africa.
            </p>
            <motion.button
              className="px-10 py-5 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-2xl font-bold text-xl
                         flex items-center mx-auto group hover:shadow-2xl hover:shadow-purple-500/50 transition-all"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/register')}
            >
              {t('sections.finalCtaButton')}
              <ArrowRight className="w-6 h-6 ml-3 group-hover:translate-x-2 transition-transform" />
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative py-12 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                  <img src="/logol.png" alt="LinguaMind" className="w-6 h-6 object-contain" />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  LinguaMind
                </span>
              </div>
              <p className="text-gray-400 text-sm max-w-md">
                Master languages with AI. Personalized learning for the modern world.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4 text-sm">Product</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#testimonials" className="hover:text-white transition-colors">Reviews</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4 text-sm">Company</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="/about" className="hover:text-white transition-colors">About</a></li>
                <li><a href="/contact" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="/terms" className="hover:text-white transition-colors">Terms</a></li>
                <li><a href="/privacy" className="hover:text-white transition-colors">Privacy</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between text-sm text-gray-500">
            <div className="mb-4 md:mb-0">
              © 2025 LinguaMind. All rights reserved.
            </div>
            <div className="flex items-center space-x-6">
              <a href="https://twitter.com/" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Twitter</a>
              <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">LinkedIn</a>
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Instagram</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

// Reusable Components

const SectionHeader = ({ title, subtitle }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="text-center"
    >
      <h2 className="text-4xl md:text-5xl font-bold mb-4">
        <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          {title}
        </span>
      </h2>
      <p className="text-lg text-gray-400 max-w-2xl mx-auto">
        {subtitle}
      </p>
    </motion.div>
  );
};

const FeatureCard = ({ feature }) => {
  const Icon = feature.icon;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: feature.delay }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="group relative p-8 rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 
                 hover:border-white/20 transition-all duration-300 backdrop-blur-sm"
    >
      {/* Gradient Glow on Hover */}
      <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 
                      blur-xl transition-opacity duration-300`} />
      
      <div className="relative">
        <div className={`inline-flex p-3 rounded-2xl bg-gradient-to-br ${feature.gradient} mb-6 
                        group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
        <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
      </div>
    </motion.div>
  );
};

const StepCard = ({ step, index }) => {
  const Icon = step.icon;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: index % 2 === 0 ? -40 : 40 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.8 }}
      className="flex items-center gap-8"
    >
      <div className="hidden md:block">
        <div className="relative">
          <motion.div 
            className="text-8xl font-bold bg-gradient-to-br from-blue-500/20 to-purple-500/20 bg-clip-text text-transparent"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity, delay: index * 0.5 }}
          >
            {step.number}
          </motion.div>
        </div>
      </div>

      <div className="flex-1 p-8 rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 backdrop-blur-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500">
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold mb-2">{step.title}</h3>
            <p className="text-gray-400 leading-relaxed">{step.description}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const TestimonialCard = ({ testimonial, isActive }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      whileHover={{ y: -8 }}
      className={`p-8 rounded-3xl border backdrop-blur-sm transition-all duration-300 ${
        isActive 
          ? 'bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/30' 
          : 'bg-white/5 border-white/10'
      }`}
    >
      <div className="flex items-center gap-4 mb-6">
        <img 
          src={testimonial.avatar} 
          alt={testimonial.name}
          className="w-14 h-14 rounded-full border-2 border-white/20"
        />
        <div>
          <h4 className="font-semibold">{testimonial.name}</h4>
          <p className="text-sm text-gray-400">{testimonial.role}</p>
          <p className="text-xs text-gray-500 mt-1">{testimonial.country}</p>
        </div>
      </div>

      <div className="flex gap-1 mb-4">
        {Array.from({ length: testimonial.rating }).map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
        ))}
      </div>

      <p className="text-gray-300 leading-relaxed italic">"{testimonial.quote}"</p>
    </motion.div>
  );
};

const PricingCard = ({ tier }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      whileHover={{ y: -8 }}
      className={`relative p-8 rounded-3xl border backdrop-blur-sm transition-all duration-300 ${
        tier.popular 
          ? 'bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-purple-500/30 shadow-2xl shadow-purple-500/20' 
          : 'bg-white/5 border-white/10'
      }`}
    >
      {tier.popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-xs font-bold text-white">
            <Star className="w-3 h-3 mr-1" />
            MOST POPULAR
          </span>
        </div>
      )}

      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
        <p className="text-sm text-gray-400 mb-6">{tier.description}</p>
        <div className="flex items-baseline justify-center gap-2">
          <span className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            {tier.price}
          </span>
          <span className="text-gray-400">/{tier.period}</span>
        </div>
      </div>

      <ul className="space-y-4 mb-8">
        {tier.features.map((feature, index) => (
          <li key={index} className="flex items-start gap-3">
            <Check className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span className="text-sm text-gray-300">{feature}</span>
          </li>
        ))}
      </ul>

      <motion.button
        className={`w-full py-4 rounded-2xl font-semibold transition-all ${
          tier.popular
            ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:shadow-lg hover:shadow-purple-500/50'
            : 'bg-white/5 border border-white/10 text-white hover:bg-white/10'
        }`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate('/register')}
      >
        {t('pricing.getStarted')}
      </motion.button>
    </motion.div>
  );
};

export default LandingPage;
