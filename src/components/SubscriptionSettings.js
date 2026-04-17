import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Crown, Check, X, AlertCircle, CreditCard, Calendar, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const SubscriptionSettings = () => {
  const { user, isPremium, subscriptionStatus } = useAuth();
  const [loading, setLoading] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [billingHistory, setBillingHistory] = useState([]);

  useEffect(() => {
    if (user) {
      fetchSubscriptionDetails();
      fetchBillingHistory();
    }
  }, [user]);

  const fetchSubscriptionDetails = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/subscriptions/current`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      setSubscription(response.data.subscription);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const fetchBillingHistory = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/subscriptions/billing-history`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      setBillingHistory(response.data.history || []);
    } catch (error) {
      console.error('Error fetching billing history:', error);
    }
  };

  const handleCancelSubscription = async () => {
    if (!window.confirm('Are you sure you want to cancel your subscription? You\'ll keep access until the end of your billing period.')) {
      return;
    }

    setLoading(true);
    try {
      await axios.put(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/subscriptions/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      toast.success('Subscription cancelled successfully');
      fetchSubscriptionDetails();
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      toast.error(error.response?.data?.message || 'Failed to cancel subscription');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Current Plan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-8 rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 backdrop-blur-sm"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl ${
              isPremium() 
                ? 'bg-gradient-to-br from-blue-500 to-purple-500' 
                : 'bg-gradient-to-br from-gray-500 to-gray-600'
            }`}>
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">
                {subscription?.tier || 'Free'} Plan
              </h2>
              <p className="text-gray-400 text-sm">
                {subscription?.status === 'active' ? 'Active' : 'Inactive'}
              </p>
            </div>
          </div>
          
          {isPremium() && subscription?.status === 'active' && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <Check className="w-4 h-4 text-emerald-400" />
              <span className="text-sm text-emerald-400 font-medium">Premium</span>
            </div>
          )}
        </div>

        {subscription && subscription.status === 'active' && (
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 text-gray-400 mb-2">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">Renewal Date</span>
              </div>
              <p className="text-lg font-semibold">{formatDate(subscription.endDate)}</p>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 text-gray-400 mb-2">
                <CreditCard className="w-4 h-4" />
                <span className="text-sm">Billing Cycle</span>
              </div>
              <p className="text-lg font-semibold capitalize">{subscription.plan || 'Monthly'}</p>
            </div>
          </div>
        )}

        {isPremium() && subscription?.status === 'active' && (
          <motion.button
            className="w-full py-3 px-6 rounded-2xl bg-white/5 border border-white/10 text-gray-300
                       hover:bg-white/10 transition-all font-medium"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={handleCancelSubscription}
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Cancel Subscription'}
          </motion.button>
        )}

        {!isPremium() && (
          <motion.a
            href="/pricing"
            className="block w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-500 text-white text-center
                       hover:shadow-lg hover:shadow-purple-500/50 transition-all font-semibold"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            Upgrade to Premium
          </motion.a>
        )}
      </motion.div>

      {/* Premium Features */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-8 rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 backdrop-blur-sm"
      >
        <h3 className="text-xl font-bold mb-6">Premium Features</h3>
        <div className="space-y-4">
          {[
            { label: 'Unlimited Vocabulary', active: isPremium() },
            { label: 'Unlimited AI Chat', active: isPremium() },
            { label: 'Pronunciation Coach', active: isPremium() },
            { label: 'Advanced Analytics', active: isPremium() },
            { label: 'Offline Mode', active: isPremium() },
            { label: 'Priority Support', active: isPremium() }
          ].map((feature, index) => (
            <div key={index} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-gray-300">{feature.label}</span>
              {feature.active ? (
                <Check className="w-5 h-5 text-emerald-400" />
              ) : (
                <X className="w-5 h-5 text-gray-500" />
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Billing History */}
      {billingHistory.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-8 rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 backdrop-blur-sm"
        >
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Billing History
          </h3>
          <div className="space-y-3">
            {billingHistory.slice(0, 5).map((item, index) => (
              <div key={index} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                <div>
                  <p className="font-medium">{item.description || 'Subscription Payment'}</p>
                  <p className="text-sm text-gray-400">{formatDate(item.date)}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">${(item.amount / 100).toFixed(2)}</p>
                  <p className={`text-xs ${
                    item.status === 'paid' ? 'text-emerald-400' : 'text-gray-400'
                  }`}>
                    {item.status || 'completed'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Info Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="p-6 rounded-2xl bg-blue-500/10 border border-blue-500/20 backdrop-blur-sm"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-blue-300 font-medium mb-1">Need help with your subscription?</p>
            <p className="text-blue-400/80 text-sm">
              Contact our support team at support@linguamind.com or visit our help center for assistance.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SubscriptionSettings;
