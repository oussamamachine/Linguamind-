import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useStreamChat } from '../hooks/useStreamChat';
import { LANGUAGES, getPopularLanguages } from '../data/languages';
import { 
  Send,
  Mic,
  Image as ImageIcon,
  Sparkles,
  Volume2,
  Clock,
  Zap,
  ChevronDown,
  Plus,
  Settings,
  User,
  Bot,
  Lightbulb,
  Globe,
  Search,
  MoreVertical
} from 'lucide-react';
import toast from 'react-hot-toast';

const Chat = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedLanguage] = useState('en');
  const [conversationMode] = useState('free');
  const [isListening, setIsListening] = useState(false);
  const [showPrompts, setShowPrompts] = useState(true);
  const [aiStatus, setAiStatus] = useState({ configured: null, provider: null });
  const [chatHistory] = useState([
    { id: 1, title: 'French Basics', timestamp: '2 hours ago', language: '🇫🇷' },
    { id: 2, title: 'German Grammar', timestamp: 'Yesterday', language: '🇩🇪' },
    { id: 3, title: 'Spanish Practice', timestamp: '2 days ago', language: '🇪🇸' }
  ]);
  const messagesEndRef = useRef(null);

  const { sendMessage: sendStreamingMessage, isStreaming, streamingMessage } = useStreamChat();

  const promptTemplates = [
    { icon: '💬', text: 'Let\'s have a casual conversation', category: 'Practice' },
    { icon: '📚', text: 'Teach me common phrases', category: 'Learn' },
    { icon: '✍️', text: 'Help me write a paragraph', category: 'Writing' },
    { icon: '🗣️', text: 'Correct my pronunciation', category: 'Speaking' }
  ];

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage]);

  useEffect(() => {
    // Add welcome message on mount
    if (messages.length === 0) {
      const welcomeMsg = {
        id: Date.now(),
        text: `Hello ${user?.name || 'there'}! 👋 I'm your AI language tutor. I can help you practice conversations, explain grammar, or just chat naturally. What would you like to learn today?`,
        isAI: true,
        timestamp: new Date()
      };
      setMessages([welcomeMsg]);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    let isMounted = true;
    async function checkHealth() {
      try {
        const res = await fetch(`${API_BASE}/api/ai/health`);
        const json = await res.json();
        if (!isMounted) return;
        if (json?.success) {
          setAiStatus({ configured: json.data?.configured, provider: json.data?.provider || null });
        } else {
          setAiStatus({ configured: false, provider: null });
        }
      } catch (e) {
        if (!isMounted) return;
        setAiStatus({ configured: false, provider: null });
      }
    }
    checkHealth();
    const id = setInterval(checkHealth, 60_000); // refresh every minute
    return () => { isMounted = false; clearInterval(id); };
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: newMessage,
      isAI: false,
      timestamp: new Date(),
      language: selectedLanguage
    };

    setMessages(prev => [...prev, userMessage]);
    const messageText = newMessage;
    setNewMessage('');
    setShowPrompts(false);

    try {
      const response = await sendStreamingMessage({
        message: messageText,
        language: selectedLanguage,
        mode: conversationMode,
        history: messages.slice(-5)
      });

      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: response,
        isAI: true,
        timestamp: new Date(),
        language: selectedLanguage
      }]);
    } catch (error) {
      toast.error('Failed to send message');
      console.error(error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const startVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    const recognition = new SpeechRecognition();
    // Map selectedLanguage (e.g., 'en') to a reasonable locale
    const localeMap = {
      en: 'en-US', fr: 'fr-FR', es: 'es-ES', de: 'de-DE', ar: 'ar-SA',
      it: 'it-IT', pt: 'pt-PT', zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR'
    };
    recognition.lang = localeMap[selectedLanguage] || 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    setIsListening(true);

    recognition.onresult = (event) => {
      try {
        const transcript = event.results[0][0].transcript;
        setNewMessage(transcript);
      } finally {
        setIsListening(false);
      }
    };

    recognition.onerror = (e) => {
      console.error('Speech recognition error:', e);
      toast.error('Speech recognition failed');
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const playMessage = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = selectedLanguage || 'en';
      utterance.rate = 0.9;
      speechSynthesis.speak(utterance);
    }
  };

  const handlePromptClick = (prompt) => {
    setNewMessage(prompt);
    setShowPrompts(false);
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-100 overflow-hidden relative">
      
      {/* Animated Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[128px]"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[128px]"
          animate={{
            scale: [1.3, 1, 1.3],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      <div className="relative z-10 h-full flex">
        
        {/* Left Sidebar */}
        <motion.div
          initial={{ x: -300 }}
          animate={{ x: 0 }}
          className="w-80 border-r border-white/10 backdrop-blur-xl bg-white/5 flex flex-col"
        >
          {/* Sidebar Header */}
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center space-x-3 mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur-lg opacity-50" />
                <div className="relative w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                  <img src="/logol.png" alt="LinguaMind" className="w-6 h-6 object-contain" />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  LinguaMind
                </h1>
                <p className="text-xs text-gray-500">Your AI Language Tutor</p>
              </div>
            </div>

            {/* New Chat Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setMessages([]);
                setShowPrompts(true);
              }}
              className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 hover:shadow-lg hover:shadow-blue-500/50 transition-all flex items-center justify-center space-x-2 font-medium"
            >
              <Plus className="w-5 h-5" />
              <span>New Chat</span>
            </motion.button>
          </div>

          {/* Chat History */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="mb-4 flex items-center justify-between px-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recent</span>
              <Search className="w-4 h-4 text-gray-600" />
            </div>
            <div className="space-y-2">
              {chatHistory.map((chat) => (
                <motion.button
                  key={chat.id}
                  whileHover={{ x: 4 }}
                  className="w-full p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-all text-left group"
                >
                  <div className="flex items-start justify-between mb-1">
                    <span className="text-sm font-medium truncate flex-1">{chat.title}</span>
                    <span className="text-xl ml-2">{chat.language}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-3 h-3 text-gray-600" />
                    <span className="text-xs text-gray-600">{chat.timestamp}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-white/10 space-y-2">
            {/* Language Selector */}
            <div className="relative">
              <button className="w-full px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <Globe className="w-4 h-4 text-blue-400" />
                  <span>{LANGUAGES.find(l => l.code === selectedLanguage)?.name || 'English'}</span>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {/* User Profile */}
            <button className="w-full px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-medium">{user?.name || 'User'}</div>
                <div className="text-xs text-gray-500">Premium</div>
              </div>
              <Settings className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </motion.div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          
          {/* Top Bar */}
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="h-16 border-b border-white/10 backdrop-blur-xl bg-white/5 flex items-center justify-between px-6"
          >
            <div className="flex items-center space-x-3">
              {/* AI Avatar with Glow */}
              <div className="relative">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-md"
                  animate={{
                    opacity: [0.5, 0.8, 0.5],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-sm font-semibold">AI Tutor</h2>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-xs text-gray-500">Online</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {/* AI Provider status */}
              <div className="hidden sm:flex items-center px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-400 mr-2">
                <span
                  className={`w-2 h-2 rounded-full mr-2 ${
                    aiStatus.configured === null ? 'bg-gray-500' : aiStatus.configured ? 'bg-emerald-500' : 'bg-red-500'
                  }`}
                />
                <span>{aiStatus.configured ? (aiStatus.provider || 'AI ready') : 'AI not configured'}</span>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <Zap className="w-5 h-5 text-gray-400" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <MoreVertical className="w-5 h-5 text-gray-400" />
              </motion.button>
            </div>
          </motion.div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            
            {/* Prompt Templates (Show when no messages) */}
            <AnimatePresence>
              {showPrompts && messages.length <= 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="max-w-3xl mx-auto"
                >
                  <div className="text-center mb-8">
                    <motion.div
                      animate={{
                        rotate: [0, 10, -10, 0],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className="inline-block mb-4"
                    >
                      <Sparkles className="w-16 h-16 text-blue-400" />
                    </motion.div>
                    <h3 className="text-2xl font-bold mb-2">How can I help you today?</h3>
                    <p className="text-gray-500">Choose a prompt or type your own message</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {promptTemplates.map((prompt, index) => (
                      <motion.button
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02, y: -4 }}
                        onClick={() => handlePromptClick(prompt.text)}
                        className="relative group"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 group-hover:border-white/20 transition-all text-left">
                          <div className="text-3xl mb-3">{prompt.icon}</div>
                          <div className="text-sm font-semibold mb-1">{prompt.text}</div>
                          <div className="text-xs text-gray-500">{prompt.category}</div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Chat Messages */}
            <AnimatePresence>
              {messages.map((message, index) => (
                <motion.div
                  key={message.id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex ${message.isAI ? 'justify-start' : 'justify-end'}`}
                >
                  <div className={`max-w-2xl ${message.isAI ? 'flex items-start space-x-3' : ''}`}>
                    
                    {/* AI Avatar */}
                    {message.isAI && (
                      <div className="relative flex-shrink-0">
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-md"
                          animate={{
                            opacity: [0.3, 0.6, 0.3],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                          }}
                        />
                        <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                          <Bot className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    )}

                    {/* Message Bubble */}
                    <div className="flex-1">
                      <motion.div
                        whileHover={{ scale: 1.01 }}
                        className={`relative group ${
                          message.isAI ? '' : 'ml-auto'
                        }`}
                      >
                        {/* Glow Effect */}
                        {message.isAI && (
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                        
                        {/* Bubble */}
                        <div className={`relative px-6 py-4 rounded-2xl ${
                          message.isAI
                            ? 'bg-white/5 backdrop-blur-xl border border-white/10'
                            : 'bg-gradient-to-r from-blue-500 to-purple-500'
                        }`}>
                          <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>
                          
                          {/* Message Actions */}
                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
                            <span className="text-xs text-gray-500">
                              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <div className="flex items-center space-x-2">
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => playMessage(message.text)}
                                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                              >
                                <Volume2 className="w-4 h-4 text-gray-400" />
                              </motion.button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Streaming Message with Typing Indicator */}
            {isStreaming && streamingMessage && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="flex items-start space-x-3 max-w-2xl">
                  <div className="relative flex-shrink-0">
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-md"
                      animate={{
                        opacity: [0.3, 0.6, 0.3],
                      }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                      }}
                    />
                    <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                  </div>

                  <div className="relative">
                    <div className="px-6 py-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10">
                      <p className="whitespace-pre-wrap leading-relaxed mb-2">{streamingMessage}</p>
                      <div className="flex items-center space-x-1">
                        <motion.div
                          className="w-2 h-2 bg-blue-400 rounded-full"
                          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                        />
                        <motion.div
                          className="w-2 h-2 bg-purple-400 rounded-full"
                          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                        />
                        <motion.div
                          className="w-2 h-2 bg-pink-400 rounded-full"
                          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Smart Suggestions Bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="px-6 pb-2"
          >
            <div className="max-w-4xl mx-auto flex items-center space-x-2 overflow-x-auto pb-2">
              <Lightbulb className="w-4 h-4 text-yellow-400 flex-shrink-0" />
              {['Ask for examples', 'Explain grammar', 'Give me a quiz'].map((suggestion, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setNewMessage(suggestion)}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all text-sm whitespace-nowrap"
                >
                  {suggestion}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Input Area */}
          <div className="border-t border-white/10 backdrop-blur-xl bg-white/5 p-6">
            <div className="max-w-4xl mx-auto">
              <div className="relative">
                {/* Floating Action Buttons */}
                <div className="flex items-center space-x-2 mb-3">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={startVoiceInput}
                    disabled={isListening || isStreaming}
                    className={`p-3 rounded-xl transition-all ${
                      isListening 
                        ? 'bg-gradient-to-r from-red-500 to-pink-500 shadow-lg shadow-red-500/50' 
                        : 'bg-white/5 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    <Mic className={`w-5 h-5 ${isListening ? 'text-white animate-pulse' : 'text-gray-400'}`} />
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
                  >
                    <ImageIcon className="w-5 h-5 text-gray-400" />
                  </motion.button>

                  <div className="flex-1" />

                  <span className="text-xs text-gray-600">
                    {newMessage.length}/2000
                  </span>
                </div>

                {/* Input Field */}
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl blur-xl" />
                  <div className="relative flex items-end space-x-3 p-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 focus-within:border-white/20 transition-all">
                    <textarea
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message here..."
                      className="flex-1 bg-transparent border-none focus:outline-none resize-none max-h-32 text-gray-100 placeholder-gray-600"
                      rows="1"
                      disabled={isStreaming}
                      style={{
                        minHeight: '24px',
                        height: 'auto'
                      }}
                    />
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={sendMessage}
                      disabled={!newMessage.trim() || isStreaming}
                      className="p-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 hover:shadow-lg hover:shadow-blue-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                    >
                      <Send className="w-5 h-5 text-white" />
                    </motion.button>
                  </div>
                </div>

                {/* Helper Text */}
                <p className="text-xs text-gray-600 mt-2 text-center">
                  Press <kbd className="px-2 py-1 rounded bg-white/5 border border-white/10">Enter</kbd> to send, 
                  <kbd className="px-2 py-1 rounded bg-white/5 border border-white/10 ml-1">Shift + Enter</kbd> for new line
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
