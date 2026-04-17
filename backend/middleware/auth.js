

const jwt = require('jsonwebtoken');
const User = require('../models/User');

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.trim().length > 0) return secret;

  if ((process.env.NODE_ENV || 'development') !== 'production') {
    if (!process.env.__JWT_DEV_FALLBACK_WARNED) {
      console.warn('[auth] JWT_SECRET not set. Using development fallback secret. Set JWT_SECRET in backend/.env for production.');
      process.env.__JWT_DEV_FALLBACK_WARNED = '1';
    }
    return 'dev_jwt_secret_change_me';
  }

  const err = new Error('JWT_SECRET is not configured. Set JWT_SECRET in environment variables.');
  err.code = 'JWT_SECRET_MISSING';
  throw err;
}


const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token or user not found'
      });
    }

    req.user = user;
    try {
      req.user.userId = user._id;
      req.userId = user._id;
    } catch {}
    next();

  } catch (error) {
    console.error('Authentication error:', error);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
        code: 'INVALID_TOKEN'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};


const requirePremium = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const hasPremium = req.user.hasPremiumAccess();
    
    if (!hasPremium) {
      return res.status(403).json({
        success: false,
        message: 'Premium subscription required',
        code: 'PREMIUM_REQUIRED',
        upgradeUrl: '/api/subscriptions/upgrade'
      });
    }

    next();

  } catch (error) {
    console.error('Premium check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to verify premium access'
    });
  }
};


const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
  const decoded = jwt.verify(token, getJwtSecret());
      const user = await User.findById(decoded.userId).select('-password');
      
      if (user && user.isActive) {
        req.user = user;
      }
    }

    next();

  } catch (error) {
    next();
  }
};


const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    getJwtSecret(),
    { 
      expiresIn: process.env.JWT_EXPIRE || '7d',
      issuer: 'vocabulary-app',
      audience: 'vocabulary-app-users'
    }
  );
};


const generateRefreshToken = (userId) => {
  return jwt.sign(
    { userId, type: 'refresh' },
    getJwtSecret(),
    { 
      expiresIn: '30d',
      issuer: 'vocabulary-app',
      audience: 'vocabulary-app-users'
    }
  );
};


const verifyRefreshToken = (token) => {
  try {
  const decoded = jwt.verify(token, getJwtSecret());
    
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid refresh token type');
    }
    
    return decoded;
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
};


const requireOwnership = (resourceUserIdField = 'userId') => {
  return (req, res, next) => {
    try {
      const resourceUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField];
      
      if (!resourceUserId) {
        return res.status(400).json({
          success: false,
          message: 'Resource user ID required'
        });
      }

      if (req.user._id.toString() !== resourceUserId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied - not resource owner'
        });
      }

      next();

    } catch (error) {
      console.error('Ownership check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to verify resource ownership'
      });
    }
  };
};


const requireAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Check if user has admin role (you'd need to add this field to User model)
    if (!req.user.isAdmin && req.user.email !== process.env.ADMIN_EMAIL) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    next();

  } catch (error) {
    console.error('Admin check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to verify admin access'
    });
  }
};


const validateApiKey = (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey) {
      return res.status(401).json({
        success: false,
        message: 'API key required'
      });
    }

    // Check against environment or database
    const validApiKeys = (process.env.API_KEYS || '').split(',');
    
    if (!validApiKeys.includes(apiKey)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid API key'
      });
    }

    next();

  } catch (error) {
    console.error('API key validation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to validate API key'
    });
  }
};

module.exports = {
  authenticateToken,
  requirePremium,
  optionalAuth,
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
  requireOwnership,
  requireAdmin,
  validateApiKey
};