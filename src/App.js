import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { VocabularyProvider } from './context/VocabularyContext';

import Navbar from './components/Navbar';
import HomePage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import AddWord from './components/AddWord';
import Review from './components/Review';
import Chat from './components/Chat';
import Login from './components/Login';
import Register from './components/Register';
import UserProfile from './components/UserProfile';
import ProgressChart from './components/Progress';
import LearningPath from './components/LearningPath';
import SettingsPanel from './components/Settings';
import CategoryManager from './components/CategoryManager';
import PricingPage from './components/PricingPage';
import SubscriptionSettings from './components/SubscriptionSettings';
import ErrorBoundary from './components/ErrorBoundary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      cacheTime: 10 * 60 * 1000,
    },
  },
});

function ProtectedRoute({ children }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" />;
}

function PublicRoute({ children }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  return user ? <Navigate to="/dashboard" /> : children;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SocketProvider>
          <VocabularyProvider>
              <Router>
                <ErrorBoundary>
                  <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-900 to-gray-900">
                    <Navbar />
                    
                    <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/pricing" element={<PricingPage />} />
                    <Route 
                      path="/login" 
                      element={
                        <PublicRoute>
                          <Login />
                        </PublicRoute>
                      } 
                    />
                    <Route 
                      path="/register" 
                      element={
                        <PublicRoute>
                          <Register />
                        </PublicRoute>
                      } 
                    />
                    
                    <Route 
                      path="/dashboard" 
                      element={
                        <ProtectedRoute>
                          <Dashboard />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/add-word" 
                      element={
                        <ProtectedRoute>
                          <AddWord />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/review" 
                      element={
                        <ProtectedRoute>
                          <Review />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/chat" 
                      element={
                        <ProtectedRoute>
                          <Chat />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/profile" 
                      element={
                        <ProtectedRoute>
                          <UserProfile />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/progress" 
                      element={
                        <ProtectedRoute>
                          <ProgressChart />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/learning-path" 
                      element={
                        <ProtectedRoute>
                          <LearningPath />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/settings" 
                      element={
                        <ProtectedRoute>
                          <SettingsPanel />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/categories" 
                      element={
                        <ProtectedRoute>
                          <CategoryManager />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/subscription" 
                      element={
                        <ProtectedRoute>
                          <SubscriptionSettings />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/subscription/success" 
                      element={
                        <ProtectedRoute>
                          <div className="min-h-screen flex items-center justify-center">
                            <div className="max-w-md p-8 bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 border border-emerald-500/30 rounded-3xl text-center">
                              <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                              <h2 className="text-2xl font-bold mb-2">Subscription Activated!</h2>
                              <p className="text-gray-300 mb-6">Welcome to LinguaMind Premium. Your subscription is now active.</p>
                              <button 
                                onClick={() => window.location.href = '/dashboard'}
                                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl font-semibold hover:shadow-lg transition-all"
                              >
                                Go to Dashboard
                              </button>
                            </div>
                          </div>
                        </ProtectedRoute>
                      } 
                    />
                    
                    {/* Catch all route */}
                    <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                    
                    {/* Global Toast Notifications */}
                    <Toaster
                    position="top-right"
                    toastOptions={{
                      duration: 4000,
                      style: {
                        background: '#363636',
                        color: '#fff',
                      },
                      success: {
                        duration: 3000,
                        theme: {
                          primary: '#4aed88',
                        },
                      },
                    }}
                    />
                  </div>
                </ErrorBoundary>
              </Router>
          </VocabularyProvider>
        </SocketProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
