

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

const SOCKET_SERVER_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const [chatMessages, setChatMessages] = useState(new Map()); // sessionId -> messages[]
  const [activeSession, setActiveSession] = useState(null);

  // Initialize socket connection
  useEffect(() => {
    if (isAuthenticated && user) {
      const newSocket = io(SOCKET_SERVER_URL, {
        auth: {
          userId: (user && (user.id || user._id)) || undefined,
          token: localStorage.getItem('accessToken')
        },
        transports: ['websocket', 'polling'],
        timeout: 10000,
      });

      // Connection event handlers
      newSocket.on('connect', () => {
        console.log('✅ Socket connected:', newSocket.id);
        setIsConnected(true);
        setConnectionError(null);
        toast.success('Connected to AI tutor', { duration: 2000 });
      });

      newSocket.on('disconnect', (reason) => {
        console.log('❌ Socket disconnected:', reason);
        setIsConnected(false);
        if (reason === 'io server disconnect') {
          // Server initiated disconnect, try to reconnect
          newSocket.connect();
        }
      });

      newSocket.on('connect_error', (error) => {
        console.error('🔌 Socket connection error:', error);
        setConnectionError(error.message);
        setIsConnected(false);
        toast.error('Connection to AI tutor failed');
      });

      // Chat event handlers
      newSocket.on('receive-message', (data) => {
        console.log('📨 Received message:', data);
        addMessageToSession(data.sessionId, {
          id: data.messageId,
          sender: 'ai',
          text: data.message,
          translation: data.translation,
          corrections: data.corrections || [],
          suggestions: data.suggestions || [],
          vocabulary: data.vocabulary || [],
          timestamp: new Date(data.timestamp),
        });
      });

      newSocket.on('chat-error', (error) => {
        console.error('💬 Chat error:', error);
        toast.error(error.message || 'Chat error occurred');
      });

      // Progress update handlers
      newSocket.on('progress-update', (data) => {
        console.log('📈 Progress update:', data);
        toast.success(`Progress updated: ${data.message}`, { duration: 3000 });
      });

      // Vocabulary update handlers
      newSocket.on('vocabulary-update', (data) => {
        console.log('📚 Vocabulary update:', data);
        // You can emit this to vocabulary context if needed
      });

      setSocket(newSocket);

      // Cleanup on unmount
      return () => {
        newSocket.close();
      };
    } else {
      // User not authenticated, clean up socket
      if (socket) {
        socket.close();
        setSocket(null);
        setIsConnected(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user]);

  // Helper function to add message to session
  const addMessageToSession = (sessionId, message) => {
    setChatMessages(prev => {
      const newMap = new Map(prev);
      const existingMessages = newMap.get(sessionId) || [];
      newMap.set(sessionId, [...existingMessages, message]);
      return newMap;
    });
  };

  // Join conversation session
  const joinConversation = (sessionId) => {
    if (socket && isConnected) {
      console.log('🔗 Joining conversation:', sessionId);
      const uid = (user && (user.id || user._id)) || undefined;
      socket.emit('join-conversation', uid);
      setActiveSession(sessionId);
      
      // Initialize empty message array for this session if not exists
      if (!chatMessages.has(sessionId)) {
        setChatMessages(prev => {
          const newMap = new Map(prev);
          newMap.set(sessionId, []);
          return newMap;
        });
      }
    }
  };

  // Send message in chat
  const sendMessage = (sessionId, message, options = {}) => {
    if (socket && isConnected && sessionId && message.trim()) {
      console.log('📤 Sending message:', { sessionId, message });
      
      // Add user message to local state immediately
      const userMessage = {
        id: `temp_${Date.now()}`,
        sender: 'user',
        text: message,
        timestamp: new Date(),
        ...options
      };
      
      addMessageToSession(sessionId, userMessage);
      
      // Emit to server
      socket.emit('send-message', {
        sessionId,
        message: message.trim(),
        userId: (user && (user.id || user._id)) || undefined,
        needsHelp: options.needsHelp || false,
        difficulty: options.difficulty || 'medium'
      });
      
      return true;
    }
    
    toast.error('Cannot send message - not connected');
    return false;
  };

  // Leave conversation session
  const leaveConversation = () => {
    if (socket && activeSession) {
      console.log('🚪 Leaving conversation:', activeSession);
      socket.emit('leave-conversation', activeSession);
      setActiveSession(null);
    }
  };

  // Get messages for a session
  const getSessionMessages = (sessionId) => {
    return chatMessages.get(sessionId) || [];
  };

  // Clear messages for a session
  const clearSessionMessages = (sessionId) => {
    setChatMessages(prev => {
      const newMap = new Map(prev);
      newMap.delete(sessionId);
      return newMap;
    });
  };

  // Clear all messages
  const clearAllMessages = () => {
    setChatMessages(new Map());
  };

  // Send typing indicator
  const sendTyping = (sessionId, isTyping) => {
    if (socket && isConnected && sessionId) {
      socket.emit('typing', {
        sessionId,
        userId: (user && (user.id || user._id)) || undefined,
        isTyping
      });
    }
  };

  // Emit progress event
  const emitProgressUpdate = (data) => {
    if (socket && isConnected) {
      socket.emit('progress-update', {
        userId: (user && (user.id || user._id)) || undefined,
        ...data
      });
    }
  };

  // Emit vocabulary event
  const emitVocabularyUpdate = (data) => {
    if (socket && isConnected) {
      socket.emit('vocabulary-update', {
        userId: (user && (user.id || user._id)) || undefined,
        ...data
      });
    }
  };

  // Force reconnection
  const reconnect = () => {
    if (socket) {
      socket.disconnect();
      socket.connect();
    }
  };

  // Connection status helper
  const getConnectionStatus = () => {
    if (!socket) return 'disconnected';
    if (isConnected) return 'connected';
    if (connectionError) return 'error';
    return 'connecting';
  };

  const contextValue = {
    socket,
    isConnected,
    connectionError,
    activeSession,
    
    // Connection methods
    reconnect,
    getConnectionStatus: getConnectionStatus(),
    
    // Chat methods
    joinConversation,
    leaveConversation,
    sendMessage,
    sendTyping,
    getSessionMessages,
    clearSessionMessages,
    clearAllMessages,
    
    // Progress and vocabulary methods
    emitProgressUpdate,
    emitVocabularyUpdate,
    
    // Messages state
    chatMessages: Object.fromEntries(chatMessages), // Convert Map to Object for easier use
  };

  return (
    <SocketContext.Provider value={contextValue}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketContext;