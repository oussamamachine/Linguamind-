

const Conversation = require('../models/Conversation');
const aiTutorService = require('./aiTutorService');

class ConversationService {
  constructor() {
    this.activeSessions = new Map(); // In-memory session cache
  }

  
  async startSession(userId, sessionConfig) {
    try {
      const {
        topic = 'general',
        targetLanguage,
        difficulty = 'beginner',
        personality = 'friendly',
        correctionLevel = 'moderate',
        focusAreas = ['grammar', 'vocabulary']
      } = sessionConfig;

      // Generate unique session ID
      const sessionId = `session_${userId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Create conversation document
      const conversation = new Conversation({
        sessionId,
        userId,
        topic,
        targetLanguage,
        difficulty,
        aiConfig: {
          personality,
          correctionLevel,
          responseStyle: 'conversational',
          focusAreas
        },
        status: 'active',
        isPremium: false // Set based on user subscription
      });

      await conversation.save();

      // Cache session for quick access
      this.activeSessions.set(sessionId, {
        conversation,
        lastActivity: Date.now()
      });

      // Send welcome message from AI
      const welcomeContext = conversation.getContext(0);
      const welcomeMessage = await this.generateWelcomeMessage(welcomeContext);

      if (welcomeMessage) {
        await conversation.addMessage({
          sender: 'ai',
          text: welcomeMessage.message,
          aiData: {
            corrections: [],
            suggestions: welcomeMessage.suggestions || [],
            sentiment: 'positive',
            confidence: welcomeMessage.confidence || 0.9
          }
        });
      }

      return conversation;

    } catch (error) {
      console.error('Start session error:', error);
      throw new Error(`Failed to start conversation session: ${error.message}`);
    }
  }

  
  async handleMessage(messageData) {
    try {
      const { sessionId, message, userId } = messageData;

      // Get conversation
      let sessionCache = this.activeSessions.get(sessionId);
      let conversation;

      if (sessionCache) {
        conversation = sessionCache.conversation;
      } else {
        conversation = await Conversation.findOne({ sessionId, userId });
        if (!conversation) {
          throw new Error('Conversation session not found');
        }
      }

      // Check if session is still active
      if (conversation.status !== 'active') {
        throw new Error('Conversation session is not active');
      }

      // Add user message
      await conversation.addMessage({
        sender: 'user',
        text: message,
        userData: {
          needsHelp: false,
          difficulty: 'medium'
        }
      });

      // Generate AI response
      const context = conversation.getContext(10); // Last 10 messages
      const aiResponse = await aiTutorService.processConversation(message, context);

      // Add AI message
      await conversation.addMessage({
        sender: 'ai',
        text: aiResponse.message,
        aiData: {
          corrections: aiResponse.corrections || [],
          suggestions: aiResponse.suggestions || [],
          sentiment: this.analyzeSentiment(aiResponse.message),
          confidence: aiResponse.confidence || 0.8
        }
      });

      // Update session cache
      if (sessionCache) {
        sessionCache.lastActivity = Date.now();
        sessionCache.conversation = conversation;
      } else {
        this.activeSessions.set(sessionId, {
          conversation,
          lastActivity: Date.now()
        });
      }

      // Return response for real-time transmission
      return {
        sessionId,
        message: aiResponse.message,
        translation: aiResponse.translation,
        corrections: aiResponse.corrections || [],
        suggestions: aiResponse.suggestions || [],
        vocabulary: aiResponse.vocabulary || [],
        timestamp: new Date(),
        messageId: conversation.messages[conversation.messages.length - 1].id
      };

    } catch (error) {
      console.error('Handle message error:', error);
      throw error;
    }
  }

  
  async generateWelcomeMessage(context) {
    try {
      const { targetLanguage, topic, difficulty } = context;
      
      const welcomePrompts = {
        general: `Hello! I'm your ${targetLanguage} tutor. Let's start a conversation to practice your ${targetLanguage} skills!`,
        vocabulary: `Welcome! Today we'll focus on expanding your ${targetLanguage} vocabulary. What topics interest you?`,
        grammar: `Hi there! I'm here to help you with ${targetLanguage} grammar. Shall we start with some practice?`,
        pronunciation: `Hello! Let's work on your ${targetLanguage} pronunciation today. Try saying something!`,
        culture: `Welcome! Let's explore ${targetLanguage} culture while practicing the language. What would you like to know?`,
        business: `Good day! Let's practice professional ${targetLanguage} conversation. What's your industry?`,
        travel: `Hello, traveler! Let's practice ${targetLanguage} for your adventures. Where are you planning to go?`,
        casual: `Hey! Let's have a casual conversation in ${targetLanguage}. How was your day?`
      };

      const welcomeText = welcomePrompts[topic] || welcomePrompts.general;

      return {
        message: welcomeText,
        suggestions: [
          "Tell me about yourself",
          "What would you like to practice?",
          "I'm new to this language",
          "Let's start with basics"
        ],
        confidence: 1.0
      };

    } catch (error) {
      console.error('Generate welcome message error:', error);
      return null;
    }
  }

  
  async endSession(sessionId, userId) {
    try {
      const conversation = await Conversation.findOne({ sessionId, userId });
      
      if (!conversation) {
        throw new Error('Conversation not found');
      }

      await conversation.endSession();
      
      // Remove from active sessions cache
      this.activeSessions.delete(sessionId);

      return {
        sessionId,
        status: 'completed',
        stats: {
          duration: conversation.stats.sessionDuration,
          messageCount: conversation.stats.messageCount,
          correctionsCount: conversation.stats.correctionsCount,
          engagementScore: conversation.getEngagementScore()
        }
      };

    } catch (error) {
      console.error('End session error:', error);
      throw error;
    }
  }

  
  async getConversationHistory(userId, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        status = null,
        targetLanguage = null
      } = options;

      const query = { userId };
      if (status) query.status = status;
      if (targetLanguage) query.targetLanguage = targetLanguage;

      const skip = (page - 1) * limit;

      const [conversations, totalCount] = await Promise.all([
        Conversation.find(query)
          .select('-messages') // Exclude detailed messages for list view
          .sort({ lastActivity: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Conversation.countDocuments(query)
      ]);

      return {
        conversations,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit
        }
      };

    } catch (error) {
      console.error('Get conversation history error:', error);
      throw error;
    }
  }

  
  async getConversationDetail(sessionId, userId) {
    try {
      const conversation = await Conversation.findOne({ sessionId, userId });
      
      if (!conversation) {
        throw new Error('Conversation not found');
      }

      return conversation;

    } catch (error) {
      console.error('Get conversation detail error:', error);
      throw error;
    }
  }

  
  async getConversationStats(userId) {
    try {
      const stats = await Conversation.getUserStats(userId);
      
      // Get recent activity
      const recentConversations = await Conversation.find({ userId })
        .select('sessionId topic targetLanguage stats.sessionDuration createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean();

      return {
        ...stats,
        recentConversations
      };

    } catch (error) {
      console.error('Get conversation stats error:', error);
      throw error;
    }
  }

  
  analyzeSentiment(text) {
    // Simple sentiment analysis - in production, use a proper NLP library
    const positiveWords = ['good', 'great', 'excellent', 'wonderful', 'amazing', 'perfect', 'correct'];
    const negativeWords = ['bad', 'wrong', 'terrible', 'awful', 'incorrect', 'mistake'];
    
    const words = text.toLowerCase().split(/\s+/);
    let positiveCount = 0;
    let negativeCount = 0;
    
    words.forEach(word => {
      if (positiveWords.includes(word)) positiveCount++;
      if (negativeWords.includes(word)) negativeCount++;
    });
    
    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
  }

  
  async cleanupInactiveSessions(inactiveMinutes = 30) {
    try {
      const cutoffTime = Date.now() - (inactiveMinutes * 60 * 1000);
      let cleanedCount = 0;

      // Clean up memory cache
      for (const [sessionId, sessionData] of this.activeSessions.entries()) {
        if (sessionData.lastActivity < cutoffTime) {
          this.activeSessions.delete(sessionId);
          cleanedCount++;
        }
      }

      // Mark database sessions as inactive
      const result = await Conversation.updateMany(
        {
          status: 'active',
          lastActivity: { $lt: new Date(cutoffTime) }
        },
        {
          $set: { status: 'paused' }
        }
      );

      console.log(`Cleaned up ${cleanedCount} memory sessions and ${result.modifiedCount} database sessions`);
      return cleanedCount + result.modifiedCount;

    } catch (error) {
      console.error('Session cleanup error:', error);
      return 0;
    }
  }

  
  getActiveSessionCount() {
    return this.activeSessions.size;
  }

  
  async resumeSession(sessionId, userId) {
    try {
      const conversation = await Conversation.findOneAndUpdate(
        { sessionId, userId, status: 'paused' },
        { 
          $set: { 
            status: 'active',
            lastActivity: new Date()
          }
        },
        { new: true }
      );

      if (!conversation) {
        throw new Error('Conversation not found or cannot be resumed');
      }

      // Add to active sessions cache
      this.activeSessions.set(sessionId, {
        conversation,
        lastActivity: Date.now()
      });

      return conversation;

    } catch (error) {
      console.error('Resume session error:', error);
      throw error;
    }
  }
}

module.exports = new ConversationService();