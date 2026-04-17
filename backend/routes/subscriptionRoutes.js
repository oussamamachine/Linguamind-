

const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const { authenticateToken, requirePremium } = require('../middleware/auth');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');

// Validation middleware
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Subscription plans configuration
const SUBSCRIPTION_PLANS = {
  monthly: {
    id: 'monthly_premium',
    name: 'Monthly Premium',
    description: 'Full access to all features',
    price: 9.99,
    currency: 'usd',
    interval: 'month',
    features: [
      'Unlimited vocabulary lists',
      'AI tutor conversations',
      'Advanced analytics',
      'Offline mode',
      'Export/Import data',
      'Priority support',
      'Ad-free experience',
      'Multiple languages'
    ],
    stripePriceId: process.env.STRIPE_MONTHLY_PRICE_ID,
    paypalPlanId: process.env.PAYPAL_MONTHLY_PLAN_ID
  },
  yearly: {
    id: 'yearly_premium',
    name: 'Yearly Premium',
    description: 'Full access with 2 months free',
    price: 99.99,
    currency: 'usd',
    interval: 'year',
    savings: 20,
    features: [
      'All Monthly Premium features',
      '2 months free (20% savings)',
      'Priority feature requests',
      'Early access to new features'
    ],
    stripePriceId: process.env.STRIPE_YEARLY_PRICE_ID,
    paypalPlanId: process.env.PAYPAL_YEARLY_PLAN_ID
  }
};


router.get('/plans',
  async (req, res) => {
    try {
      res.json({
        success: true,
        data: {
          plans: Object.values(SUBSCRIPTION_PLANS),
          currency: 'USD',
          taxIncluded: false
        }
      });

    } catch (error) {
      console.error('Get plans error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get subscription plans',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.post('/stripe/create-checkout',
  authenticateToken,
  [
    body('priceId')
      .notEmpty()
      .withMessage('Price ID is required'),
    body('successUrl')
      .notEmpty()
      .isURL()
      .withMessage('Valid success URL is required'),
    body('cancelUrl')
      .notEmpty()
      .isURL()
      .withMessage('Valid cancel URL is required')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { priceId, successUrl, cancelUrl } = req.body;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      if (user.subscription?.status === 'active') {
        return res.status(400).json({
          success: false,
          message: 'User already has an active subscription'
        });
      }

      let stripeCustomerId = user.subscription?.stripeCustomerId;
      
      if (!stripeCustomerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          name: user.name,
          metadata: {
            userId: userId.toString()
          }
        });
        stripeCustomerId = customer.id;
        
        await User.findByIdAndUpdate(userId, {
          'subscription.stripeCustomerId': stripeCustomerId
        });
      }

      const session = await stripe.checkout.sessions.create({
        customer: stripeCustomerId,
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          userId: userId.toString()
        },
        subscription_data: {
          metadata: {
            userId: userId.toString()
          }
        }
      });

      res.json({
        success: true,
        url: session.url,
        sessionId: session.id
      });

    } catch (error) {
      console.error('Create Stripe checkout error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create checkout session',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.post('/stripe/create-intent',
  authenticateToken,
  [
    body('planId')
      .notEmpty()
      .isIn(['monthly_premium', 'yearly_premium'])
      .withMessage('Invalid plan ID'),
    body('paymentMethodId')
      .optional()
      .isString()
      .withMessage('Invalid payment method ID')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { planId, paymentMethodId } = req.body;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      if (user.subscription?.status === 'active') {
        return res.status(400).json({
          success: false,
          message: 'User already has an active subscription'
        });
      }

      const plan = SUBSCRIPTION_PLANS[planId.replace('_premium', '')];
      if (!plan) {
        return res.status(400).json({
          success: false,
          message: 'Invalid subscription plan'
        });
      }

      let stripeCustomerId = user.subscription?.stripeCustomerId;
      
      if (!stripeCustomerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          name: user.name,
          metadata: {
            userId: userId.toString()
          }
        });
        stripeCustomerId = customer.id;
      }

      // Create subscription
      const subscription = await stripe.subscriptions.create({
        customer: stripeCustomerId,
        items: [
          {
            price: plan.stripePriceId
          }
        ],
        payment_behavior: 'default_incomplete',
        payment_settings: {
          save_default_payment_method: 'on_subscription'
        },
        expand: ['latest_invoice.payment_intent'],
        metadata: {
          userId: userId.toString(),
          planId: planId
        }
      });

      await User.findByIdAndUpdate(userId, {
        'subscription.stripeCustomerId': stripeCustomerId,
        'subscription.stripeSubscriptionId': subscription.id
      });

      res.json({
        success: true,
        data: {
          subscriptionId: subscription.id,
          clientSecret: subscription.latest_invoice.payment_intent.client_secret,
          customerId: stripeCustomerId
        }
      });

    } catch (error) {
      console.error('Create Stripe intent error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create payment intent',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.post('/stripe/confirm',
  authenticateToken,
  [
    body('subscriptionId')
      .notEmpty()
      .withMessage('Subscription ID is required'),
    body('paymentIntentId')
      .notEmpty()
      .withMessage('Payment intent ID is required')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { subscriptionId, paymentIntentId } = req.body;

      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      
      if (subscription.metadata.userId !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Subscription does not belong to user'
        });
      }

      // Check payment status
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      if (paymentIntent.status !== 'succeeded') {
        return res.status(400).json({
          success: false,
          message: 'Payment not completed'
        });
      }

      const plan = SUBSCRIPTION_PLANS[subscription.metadata.planId.replace('_premium', '')];
      const now = new Date();
      const endDate = new Date(now);
      endDate.setMonth(endDate.getMonth() + (plan.interval === 'year' ? 12 : 1));

      await User.findByIdAndUpdate(userId, {
        'subscription.status': 'active',
        'subscription.plan': subscription.metadata.planId,
        'subscription.startDate': now,
        'subscription.endDate': endDate,
        'subscription.autoRenew': true,
        'subscription.paymentMethod': 'stripe',
        'subscription.stripeSubscriptionId': subscriptionId,
        'subscription.lastPayment': {
          amount: plan.price,
          currency: plan.currency,
          date: now,
          transactionId: paymentIntentId
        }
      });

      res.json({
        success: true,
        data: {
          status: 'active',
          plan: subscription.metadata.planId,
          endDate: endDate
        },
        message: 'Subscription activated successfully'
      });

    } catch (error) {
      console.error('Confirm Stripe subscription error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to confirm subscription',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.post('/paypal/create',
  authenticateToken,
  [
    body('planId')
      .notEmpty()
      .isIn(['monthly_premium', 'yearly_premium'])
      .withMessage('Invalid plan ID')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { planId } = req.body;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const plan = SUBSCRIPTION_PLANS[planId.replace('_premium', '')];
      if (!plan) {
        return res.status(400).json({
          success: false,
          message: 'Invalid subscription plan'
        });
      }

      const approvalUrl = `https://www.sandbox.paypal.com/cgi-bin/webscr?cmd=_express-checkout&token=MOCK_TOKEN_${Date.now()}`;

      // Store pending subscription info
      await User.findByIdAndUpdate(userId, {
        'subscription.paypalPendingPlan': planId,
        'subscription.paypalPendingCreated': new Date()
      });

      res.json({
        success: true,
        data: {
          approvalUrl,
          planId
        }
      });

    } catch (error) {
      console.error('Create PayPal subscription error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create PayPal subscription',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.get('/current',
  authenticateToken,
  async (req, res) => {
    try {
      const userId = req.user.userId;

      const user = await User.findById(userId)
        .select('subscription email')
        .lean();

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const subscription = user.subscription || {};
      
      // Check if subscription is expired
      const now = new Date();
      const isExpired = subscription.endDate && new Date(subscription.endDate) < now;
      const actualStatus = isExpired ? 'expired' : (subscription.status || 'inactive');

      // Get plan details
      const planId = subscription.plan;
      const plan = planId ? SUBSCRIPTION_PLANS[planId.replace('_premium', '')] : null;

      const currentSubscription = {
        status: actualStatus,
        plan: plan ? {
          id: planId,
          name: plan.name,
          price: plan.price,
          interval: plan.interval,
          features: plan.features
        } : null,
        startDate: subscription.startDate,
        endDate: subscription.endDate,
        autoRenew: subscription.autoRenew || false,
        paymentMethod: subscription.paymentMethod,
        isActive: actualStatus === 'active',
        isPremium: actualStatus === 'active',
        daysRemaining: subscription.endDate ? 
          Math.max(0, Math.ceil((new Date(subscription.endDate) - now) / (1000 * 60 * 60 * 24))) : 0
      };

      res.json({
        success: true,
        data: currentSubscription
      });

    } catch (error) {
      console.error('Get current subscription error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get subscription status',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.put('/cancel',
  authenticateToken,
  requirePremium,
  [
    body('reason')
      .optional()
      .isString()
      .withMessage('Cancellation reason must be a string'),
    body('feedback')
      .optional()
      .isString()
      .withMessage('Feedback must be a string')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { reason, feedback } = req.body;

      const user = await User.findById(userId);
      if (!user || user.subscription?.status !== 'active') {
        return res.status(400).json({
          success: false,
          message: 'No active subscription found'
        });
      }

      if (user.subscription.paymentMethod === 'stripe' && user.subscription.stripeSubscriptionId) {
        await stripe.subscriptions.update(user.subscription.stripeSubscriptionId, {
          cancel_at_period_end: true
        });
      }
      // PayPal cancellation would go here

      await User.findByIdAndUpdate(userId, {
        'subscription.status': 'cancelled',
        'subscription.autoRenew': false,
        'subscription.cancelledAt': new Date(),
        'subscription.cancellationReason': reason,
        'subscription.cancellationFeedback': feedback
      });

      res.json({
        success: true,
        message: 'Subscription cancelled successfully. Access will continue until the end of the current billing period.',
        data: {
          status: 'cancelled',
          accessUntil: user.subscription.endDate
        }
      });

    } catch (error) {
      console.error('Cancel subscription error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to cancel subscription',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);


router.post('/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    try {
      const sig = req.headers['stripe-signature'];
      const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

      let event;
      try {
        event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
      } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }

      // Handle the event
      switch (event.type) {
        case 'checkout.session.completed':
          await handleCheckoutCompleted(event.data.object);
          break;

        case 'invoice.payment_succeeded':
          await handleSuccessfulPayment(event.data.object);
          break;

        case 'invoice.payment_failed':
          await handleFailedPayment(event.data.object);
          break;

        case 'customer.subscription.deleted':
          await handleSubscriptionDeleted(event.data.object);
          break;

        case 'customer.subscription.updated':
          await handleSubscriptionUpdated(event.data.object);
          break;

        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      res.json({ received: true });

    } catch (error) {
      console.error('Stripe webhook error:', error);
      res.status(500).json({
        success: false,
        message: 'Webhook processing failed'
      });
    }
  }
);


router.get('/billing-history',
  authenticateToken,
  requirePremium,
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50')
  ],
  handleValidation,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;

      const user = await User.findById(userId).select('subscription');
      
      if (!user?.subscription?.stripeCustomerId) {
        return res.json({
          success: true,
          data: {
            invoices: [],
            pagination: {
              currentPage: page,
              totalPages: 0,
              totalItems: 0
            }
          }
        });
      }

      // Get invoices from Stripe
      const invoices = await stripe.invoices.list({
        customer: user.subscription.stripeCustomerId,
        limit: limit,
        starting_after: page > 1 ? undefined : undefined // Implement proper pagination
      });

      const formattedInvoices = invoices.data.map(invoice => ({
        id: invoice.id,
        amount: invoice.amount_paid / 100, // Convert from cents
        currency: invoice.currency.toUpperCase(),
        status: invoice.status,
        date: new Date(invoice.created * 1000),
        description: invoice.lines.data[0]?.description || 'Subscription payment',
        downloadUrl: invoice.hosted_invoice_url,
        paymentMethod: invoice.payment_intent ? 'stripe' : 'unknown'
      }));

      res.json({
        success: true,
        data: {
          invoices: formattedInvoices,
          pagination: {
            currentPage: page,
            totalItems: invoices.data.length,
            hasMore: invoices.has_more
          }
        }
      });

    } catch (error) {
      console.error('Get billing history error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get billing history',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// Webhook helper functions
async function handleCheckoutCompleted(session) {
  try {
    const userId = session.metadata.userId;
    
    if (!userId) {
      console.error('No userId in checkout session metadata');
      return;
    }

    // Get subscription details
    const subscription = await stripe.subscriptions.retrieve(session.subscription);
    
    // Determine plan from price
    const planId = subscription.items.data[0].price.id === process.env.STRIPE_YEARLY_PRICE_ID 
      ? 'yearly_premium' 
      : 'monthly_premium';
    
    const plan = SUBSCRIPTION_PLANS[planId.replace('_premium', '')];
    const now = new Date();
    const endDate = new Date(subscription.current_period_end * 1000);

    await User.findByIdAndUpdate(userId, {
      'subscription.status': 'active',
      'subscription.tier': 'premium',
      'subscription.plan': planId,
      'subscription.startDate': now,
      'subscription.endDate': endDate,
      'subscription.autoRenew': true,
      'subscription.paymentMethod': 'stripe',
      'subscription.stripeSubscriptionId': subscription.id
    });

    console.log(`Subscription activated for user ${userId}`);
  } catch (error) {
    console.error('Handle checkout completed error:', error);
  }
}

async function handleSuccessfulPayment(invoice) {
  try {
    const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
    const userId = subscription.metadata.userId;
    
    if (userId) {
      await User.findByIdAndUpdate(userId, {
        'subscription.status': 'active',
        'subscription.lastPayment': {
          amount: invoice.amount_paid / 100,
          currency: invoice.currency,
          date: new Date(invoice.created * 1000),
          transactionId: invoice.payment_intent
        }
      });
    }
  } catch (error) {
    console.error('Handle successful payment error:', error);
  }
}

async function handleFailedPayment(invoice) {
  try {
    const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
    const userId = subscription.metadata.userId;
    
    if (userId) {
      await User.findByIdAndUpdate(userId, {
        'subscription.status': 'past_due',
        'subscription.failedPayment': {
          amount: invoice.amount_due / 100,
          currency: invoice.currency,
          date: new Date(invoice.created * 1000),
          reason: 'payment_failed'
        }
      });
    }
  } catch (error) {
    console.error('Handle failed payment error:', error);
  }
}

async function handleSubscriptionDeleted(subscription) {
  try {
    const userId = subscription.metadata.userId;
    
    if (userId) {
      await User.findByIdAndUpdate(userId, {
        'subscription.status': 'cancelled',
        'subscription.endDate': new Date(subscription.ended_at * 1000)
      });
    }
  } catch (error) {
    console.error('Handle subscription deleted error:', error);
  }
}

async function handleSubscriptionUpdated(subscription) {
  try {
    const userId = subscription.metadata.userId;
    
    if (userId) {
      const updates = {
        'subscription.status': subscription.status
      };
      
      if (subscription.current_period_end) {
        updates['subscription.endDate'] = new Date(subscription.current_period_end * 1000);
      }
      
      await User.findByIdAndUpdate(userId, updates);
    }
  } catch (error) {
    console.error('Handle subscription updated error:', error);
  }
}

module.exports = router;