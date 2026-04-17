import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Check, Star, Zap, Crown, Sparkles, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const PricingPage = () => {
  const navigate = useNavigate();
  const { user, isPremium } = useAuth();
  const [loading, setLoading] = useState(null);

  const pricingTiers = [
    {
      id: 'free',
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
      popular: false,
      stripeProductId: null
    },
    {
      id: 'pro',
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
      popular: true,
      stripeProductId: 'price_pro_monthly'
    },
    {
      id: 'master',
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
      popular: false,
      stripeProductId: 'price_master_monthly'
    }
  ];

  const handleSelectPlan = async (tier) => {
    if (!user) {
      toast.error('Please sign in to upgrade');
      navigate('/login');
      return;
    }

    if (tier.id === 'free') {
      toast.success('You\'re already on the free plan!');
      return;
    }

    if (isPremium()) {
      toast.info('You already have a premium subscription');
      navigate('/settings?tab=subscription');
      return;
    }

    setLoading(tier.id);
    
    try {
      // Create Stripe checkout session
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/subscriptions/stripe/create-checkout`,
        {
          priceId: tier.stripeProductId,
          successUrl: `${window.location.origin}/subscription/success`,
          cancelUrl: `${window.location.origin}/pricing`
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      if (response.data.url) {
        // Redirect to Stripe Checkout
        window.location.href = response.data.url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.message || 'Failed to start checkout. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white py-24 px-6">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,112,243,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,112,243,0.03)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]" />
      </div>
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-[128px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[600px] h-[600px] bg-purple-500/20 rounded-full blur-[128px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Choose Your Learning Path
            </span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Start free and upgrade when you're ready to unlock your full potential
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {pricingTiers.map((tier, index) => (
            <PricingCard 
              key={tier.id} 
              tier={tier} 
              onSelect={handleSelectPlan}
              loading={loading === tier.id}
              isPremium={isPremium()}
              index={index}
            />
          ))}
        </div>

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mt-24"
        >
          <h2 className="text-3xl font-bold text-center mb-12">
            <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Frequently Asked Questions
            </span>
          </h2>

          <div className="max-w-3xl mx-auto space-y-6">
            <FAQItem 
              question="Can I cancel anytime?"
              answer="Yes! You can cancel your subscription at any time from your settings. You'll keep access until the end of your billing period."
            />
            <FAQItem 
              question="What payment methods do you accept?"
              answer="We accept all major credit cards (Visa, Mastercard, Amex) through our secure Stripe integration."
            />
            <FAQItem 
              question="Is there a free trial?"
              answer="The free plan is available forever! Upgrade when you're ready to unlock premium features."
            />
            <FAQItem 
              question="Can I switch plans?"
              answer="Absolutely! You can upgrade or downgrade your plan at any time. Changes take effect immediately."
            />
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mt-24 text-center"
        >
          <div className="inline-block p-8 rounded-3xl bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 border border-white/10 backdrop-blur-xl">
            <p className="text-gray-300 mb-6">
              Not sure which plan is right for you?
            </p>
            <motion.button
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl font-semibold
                         hover:shadow-lg hover:shadow-purple-500/50 transition-all inline-flex items-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/register')}
            >
              Start Free Today
              <ArrowRight className="w-5 h-5 ml-2" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const PricingCard = ({ tier, onSelect, loading, isPremium, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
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
        <div className={`inline-flex p-3 rounded-2xl bg-gradient-to-br ${tier.gradient} mb-4`}>
          {tier.id === 'free' && <Sparkles className="w-6 h-6 text-white" />}
          {tier.id === 'pro' && <Zap className="w-6 h-6 text-white" />}
          {tier.id === 'master' && <Crown className="w-6 h-6 text-white" />}
        </div>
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
        {tier.features.map((feature, idx) => (
          <li key={idx} className="flex items-start gap-3">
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
        } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        whileHover={!loading ? { scale: 1.02 } : {}}
        whileTap={!loading ? { scale: 0.98 } : {}}
        onClick={() => !loading && onSelect(tier)}
        disabled={loading || (isPremium && tier.id !== 'free')}
      >
        {loading ? (
          <span className="inline-flex items-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </span>
        ) : isPremium && tier.id !== 'free' ? (
          'Current Plan'
        ) : (
          'Get Started'
        )}
      </motion.button>
    </motion.div>
  );
};

const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm cursor-pointer"
      onClick={() => setIsOpen(!isOpen)}
      whileHover={{ scale: 1.01 }}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{question}</h3>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </motion.div>
      </div>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <p className="text-gray-400 mt-4 leading-relaxed">{answer}</p>
      </motion.div>
    </motion.div>
  );
};

export default PricingPage;
