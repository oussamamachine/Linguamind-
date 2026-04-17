

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

// API base URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create axios instance with interceptors
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

const getStoredTokens = () => {
  try {
    return {
      accessToken: localStorage.getItem('accessToken'),
      refreshToken: localStorage.getItem('refreshToken'),
    };
  } catch (error) {
    return { accessToken: null, refreshToken: null };
  }
};

const setStoredTokens = (accessToken, refreshToken) => {
  try {
    if (accessToken) {
      localStorage.setItem('accessToken', accessToken);
    }
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
  } catch (error) {
    console.error('Error storing tokens:', error);
  }
};

const clearStoredTokens = () => {
  try {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  } catch (error) {
    console.error('Error clearing tokens:', error);
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tokens, setTokens] = useState(getStoredTokens());

  api.interceptors.request.use(
    (config) => {
      if (tokens.accessToken) {
        config.headers.Authorization = `Bearer ${tokens.accessToken}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          const refreshedTokens = await refreshAccessToken();
          if (refreshedTokens) {
            originalRequest.headers.Authorization = `Bearer ${refreshedTokens.accessToken}`;
            return api(originalRequest);
          }
        } catch (refreshError) {
          await logout();
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    }
  );

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { accessToken, refreshToken } = getStoredTokens();
        
        if (accessToken && refreshToken) {
          const userData = await getCurrentUser();
          if (userData) {
            setUser(userData);
          } else {
            const refreshedTokens = await refreshAccessToken();
            if (refreshedTokens) {
              const retryUserData = await getCurrentUser();
              setUser(retryUserData);
            }
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        clearStoredTokens();
        setTokens({ accessToken: null, refreshToken: null });
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Register user
  const register = async (userData) => {
    try {
      setIsLoading(true);
      
      const response = await api.post('/api/auth/register', userData);
      const { user: newUser, tokens: newTokens } = response.data.data;

      setStoredTokens(newTokens.accessToken, newTokens.refreshToken);
      setTokens(newTokens);
      setUser(newUser);

      toast.success('Registration successful! Welcome to LinguaMind!');
      return { success: true, user: newUser };

    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  // Login user
  const login = async (credentials) => {
    try {
      setIsLoading(true);
      
      const response = await api.post('/api/auth/login', credentials);
      const { user: userData, tokens: newTokens } = response.data.data;

      setStoredTokens(newTokens.accessToken, newTokens.refreshToken);
      setTokens(newTokens);
      setUser(userData);

      toast.success(`Welcome back, ${userData.name}!`);
      return { success: true, user: userData };

    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  // Logout user
  const logout = async () => {
    try {
      if (tokens.refreshToken) {
        await api.post('/api/auth/logout', {
          refreshToken: tokens.refreshToken
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearStoredTokens();
      setTokens({ accessToken: null, refreshToken: null });
      setUser(null);
      toast.success('Logged out successfully');
    }
  };

  const refreshAccessToken = async () => {
    try {
      const { refreshToken } = getStoredTokens();
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await axios.post(`${API_BASE_URL}/api/auth/refresh`, {
        refreshToken
      });

      const { accessToken } = response.data.data || {};
      if (!accessToken) {
        throw new Error('No access token returned from refresh');
      }

      const newTokens = { accessToken, refreshToken };
      setStoredTokens(newTokens.accessToken, newTokens.refreshToken);
      setTokens(newTokens);

      return newTokens;

    } catch (error) {
      console.error('Token refresh failed:', error);
      clearStoredTokens();
      setTokens({ accessToken: null, refreshToken: null });
      setUser(null);
      return null;
    }
  };

  // Get current user profile
  const getCurrentUser = async () => {
    try {
  const response = await api.get('/api/auth/me');
  const userData = response.data?.data?.user;
      
      localStorage.setItem('user', JSON.stringify(userData));
      return userData;

    } catch (error) {
      console.error('Get user error:', error);
      return null;
    }
  };

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      setIsLoading(true);
      
  const response = await api.put('/api/auth/profile', profileData);
  const updatedUser = response.data?.data?.user;
      
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      toast.success('Profile updated successfully');
      return { success: true, user: updatedUser };

    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed';
      toast.error(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  // Forgot password
  const forgotPassword = async (email) => {
    try {
      setIsLoading(true);
      
      await api.post('/api/auth/forgot-password', { email });
      
      toast.success('Password reset instructions sent to your email');
      return { success: true };

    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send reset email';
      toast.error(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  // Reset password
  const resetPassword = async (resetData) => {
    try {
      setIsLoading(true);
      
      await api.post('/api/auth/reset-password', resetData);
      
      toast.success('Password reset successfully');
      return { success: true };

    } catch (error) {
      const message = error.response?.data?.message || 'Password reset failed';
      toast.error(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!(user && tokens.accessToken);
  };

  // Check if user has premium subscription
  const isPremium = () => {
    return user?.subscription?.status === 'active';
  };

  // Get user's subscription status
  const getSubscriptionStatus = () => {
    if (!user?.subscription) {
      return { status: 'inactive', plan: null, daysRemaining: 0 };
    }

    const { subscription } = user;
    const now = new Date();
    const endDate = new Date(subscription.endDate);
    const daysRemaining = Math.max(0, Math.ceil((endDate - now) / (1000 * 60 * 60 * 24)));

    return {
      status: subscription.status,
      plan: subscription.plan,
      daysRemaining,
      isActive: subscription.status === 'active' && endDate > now
    };
  };

  const contextValue = {
    user,
    isLoading,
    isAuthenticated: isAuthenticated(),
    isPremium: isPremium(),
    subscriptionStatus: getSubscriptionStatus(),
    
    // Auth methods
    register,
    login,
    logout,
    updateProfile,
    forgotPassword,
    resetPassword,
    refreshAccessToken,
    
    // API instance for authenticated requests
    api,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;