

const axios = require('axios');

class AITutorService {
  constructor() {
    this.providers = {
      openrouter: {
        endpoint: 'https://openrouter.ai/api/v1/chat/completions',
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'HTTP-Referer': process.env.FRONTEND_URL,
          'X-Title': 'Language Learning Platform'
        },
        model: process.env.OPENROUTER_MODEL || 'anthropic/claude-3-haiku'
      },
      groq: {
        endpoint: 'https://api.groq.com/openai/v1/chat/completions',
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
        },
        model: process.env.GROQ_MODEL || 'llama-3.1-70b-versatile'
      },
      openai: {
        endpoint: 'https://api.openai.com/v1/chat/completions',
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
        },
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo'
      }
    };
    
    // Default provider priority (may be null if no keys configured)
    this.defaultProvider = this.getAvailableProvider();
  }

  
  getAvailableProvider() {
    const forced = (process.env.AI_PROVIDER || '').toLowerCase();
    if (forced && this.providers[forced] && process.env[`${forced.toUpperCase()}_API_KEY`]) {
      return forced;
    }
    if (process.env.OPENROUTER_API_KEY) return 'openrouter';
    if (process.env.GROQ_API_KEY) return 'groq';
    if (process.env.OPENAI_API_KEY) return 'openai';
    return null; // No provider configured
  }

  
  generateSystemPrompt(context) {
    const {
      targetLanguage,
      nativeLanguage,
      difficulty,
      topic,
      personality,
      correctionLevel,
      focusAreas
    } = context;

    return `You are an expert ${targetLanguage} language tutor with a ${personality} personality. 
You're helping a ${difficulty} level student whose native language is ${nativeLanguage}.

Current conversation topic: ${topic}
Focus areas: ${focusAreas ? focusAreas.join(', ') : 'general conversation'}
Correction level: ${correctionLevel}

Guidelines:
1. Always respond primarily in ${targetLanguage}, but provide explanations in ${nativeLanguage} when needed
2. Adapt your language complexity to the ${difficulty} level
3. ${this.getCorrectionInstructions(correctionLevel)}
4. Be encouraging and supportive
5. Provide cultural context when relevant
6. Use examples and practice exercises when helpful
7. If the user makes mistakes, gently correct them and explain why
8. Keep responses conversational and engaging
9. Ask follow-up questions to maintain dialogue
10. Provide pronunciation tips when requested

Format your responses as JSON with this structure:
{
  "message": "Your main response in ${targetLanguage}",
  "translation": "Translation to ${nativeLanguage} if needed",
  "corrections": [
    {
      "original": "incorrect text",
      "corrected": "correct text", 
      "explanation": "explanation in ${nativeLanguage}",
      "type": "grammar|spelling|vocabulary|pronunciation"
    }
  ],
  "suggestions": ["helpful suggestions"],
  "vocabulary": [
    {
      "word": "new word",
      "definition": "definition",
      "example": "example sentence"
    }
  ],
  "confidence": 0.95
}`;
  }

  
  getCorrectionInstructions(level) {
    switch (level) {
      case 'none':
        return 'Focus on communication, avoid corrections unless critical';
      case 'minimal':
        return 'Only correct major grammatical errors that impede understanding';
      case 'moderate':
        return 'Correct important grammar and vocabulary mistakes';
      case 'detailed':
        return 'Provide thorough corrections for grammar, vocabulary, and style';
      default:
        return 'Provide balanced corrections to help learning';
    }
  }

  
  async processConversation(userMessage, context, provider = null) {
    try {
      const selectedProvider = provider || this.defaultProvider;
      const providerConfig = selectedProvider ? this.providers[selectedProvider] : null;

      const systemPrompt = this.generateSystemPrompt(context);
      
      // Build conversation history
      const messages = [
        { role: 'system', content: systemPrompt }
      ];
      
      // Add recent conversation history
      if (context.recentMessages && context.recentMessages.length > 0) {
        context.recentMessages.forEach(msg => {
          messages.push({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.text
          });
        });
      }
      
      // Add current user message
      messages.push({ role: 'user', content: userMessage });

      // If no provider configured, return a friendly fallback
      if (!providerConfig) {
        const safeMessage = typeof userMessage === 'string' ? userMessage : '';
        return {
          message: safeMessage || 'Let\'s practice! Share something in your target language.',
          translation: null,
          corrections: [],
          suggestions: [
            'Introduce yourself',
            'Ask a simple question',
            'Practice greetings',
            'Talk about your day'
          ],
          vocabulary: [],
          confidence: 0.5
        };
      }

      const requestPayload = {
        model: providerConfig.model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000,
        response_format: { type: 'json_object' }
      };

      const response = await axios.post(providerConfig.endpoint, requestPayload, {
        headers: providerConfig.headers,
        timeout: 30000
      });

      const aiResponse = response.data.choices[0].message.content;
      
      try {
        return JSON.parse(aiResponse);
      } catch (parseError) {
        console.error('Failed to parse AI response as JSON:', aiResponse);
        // Fallback response
        return {
          message: aiResponse,
          translation: null,
          corrections: [],
          suggestions: [],
          vocabulary: [],
          confidence: 0.8
        };
      }

    } catch (error) {
      console.error('AI Tutor Service Error:', error);
      
      // Fallback to another provider if available
      if (provider === null) {
        const providers = Object.keys(this.providers);
        const nextProvider = providers.find(p => p !== this.defaultProvider && process.env[`${p.toUpperCase()}_API_KEY`]);
        
        if (nextProvider) {
          return this.processConversation(userMessage, context, nextProvider);
        }
      }
      // Final fallback with static response
      return {
        message: 'I\'m here to help you practice. Try writing a sentence in your target language!',
        translation: null,
        corrections: [],
        suggestions: ['Say hello', 'Describe an object', 'Ask a question'],
        vocabulary: [],
        confidence: 0.4
      };
    }
  }

  
  async generateVocabulary(word, sourceLanguage, targetLanguage, difficulty = 'beginner') {
    try {
      const provider = this.defaultProvider;
      const providerConfig = provider ? this.providers[provider] : null;

      // If no provider configured, return a simple stub so the app works offline
      if (!providerConfig) {
        return {
          translation: word,
          alternatives: [],
          definition: `Basic translation of "${word}"`,
          phonetic: '',
          grammarType: 'other',
          difficulty: difficulty,
          examples: [
            { sentence: word, translation: word, context: 'basic' }
          ],
          synonyms: [],
          antonyms: [],
          relatedWords: [],
          culturalNotes: '',
          confidence: 0.5
        };
      }

      const prompt = `Translate and analyze the ${sourceLanguage} word/phrase "${word}" to ${targetLanguage} for a ${difficulty} level learner.

Provide response as JSON:
{
  "translation": "primary translation",
  "alternatives": ["alternative translations"],
  "definition": "definition in ${targetLanguage}",
  "phonetic": "pronunciation guide",
  "grammarType": "noun|verb|adjective|adverb|phrase|other",
  "difficulty": "beginner|elementary|intermediate|advanced",
  "examples": [
    {
      "sentence": "example in ${sourceLanguage}",
      "translation": "example in ${targetLanguage}",
      "context": "when to use this"
    }
  ],
  "synonyms": ["similar words in ${targetLanguage}"],
  "antonyms": ["opposite words in ${targetLanguage}"],
  "relatedWords": ["related vocabulary"],
  "culturalNotes": "cultural context if relevant",
  "confidence": 0.95
}`;

      const response = await axios.post(providerConfig.endpoint, {
        model: providerConfig.model,
        messages: [
          { role: 'system', content: 'You are a professional language translator and teacher.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 800,
        response_format: { type: 'json_object' }
      }, {
        headers: providerConfig.headers,
        timeout: 20000
      });

      const result = JSON.parse(response.data.choices[0].message.content);
      return result;

    } catch (error) {
      console.error('Vocabulary generation error:', error);
      // Fallback to minimal stub
      return {
        translation: word,
        alternatives: [],
        definition: `Basic translation of "${word}"`,
        phonetic: '',
        grammarType: 'other',
        difficulty: difficulty,
        examples: [
          { sentence: word, translation: word, context: 'basic' }
        ],
        synonyms: [],
        antonyms: [],
        relatedWords: [],
        culturalNotes: '',
        confidence: 0.4
      };
    }
  }

  
  async explainGrammar(text, sourceLanguage, targetLanguage, userLevel = 'beginner') {
    try {
      const provider = this.defaultProvider;
      const providerConfig = provider ? this.providers[provider] : null;

      if (!providerConfig) {
        return {
          analysis: 'Basic grammar analysis is unavailable without an AI provider.',
          rules: [],
          corrections: [],
          suggestions: [
            'Try shorter sentences',
            'Focus on subject-verb agreement',
            'Practice common patterns'
          ],
          confidence: 0.3
        };
      }

      const prompt = `Analyze the grammar in this ${sourceLanguage} text: "${text}"

Explain it for a ${userLevel} level student learning ${targetLanguage}. Provide response as JSON:
{
  "analysis": "overall grammar analysis",
  "rules": [
    {
      "rule": "grammar rule name",
      "explanation": "simple explanation",
      "examples": ["example1", "example2"]
    }
  ],
  "corrections": [
    {
      "original": "incorrect part",
      "corrected": "corrected version",
      "reason": "why it should be corrected"
    }
  ],
  "suggestions": ["tips for improvement"],
  "confidence": 0.9
}`;

      const response = await axios.post(providerConfig.endpoint, {
        model: providerConfig.model,
        messages: [
          { role: 'system', content: 'You are a grammar expert and language teacher.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.2,
        max_tokens: 600
      }, {
        headers: providerConfig.headers,
        timeout: 20000
      });

      return JSON.parse(response.data.choices[0].message.content);

    } catch (error) {
      console.error('Grammar explanation error:', error);
      return {
        analysis: 'Could not analyze grammar. Please try again later.',
        rules: [],
        corrections: [],
        suggestions: [],
        confidence: 0.2
      };
    }
  }

  
  async generateExercises(vocabulary, targetLanguage, difficulty = 'beginner', count = 5) {
    try {
      const provider = this.defaultProvider;
      const providerConfig = provider ? this.providers[provider] : null;

      const vocabularyList = vocabulary.map(word => `${word.originalText || word} → ${word.translation || word}`).join(', ');

      if (!providerConfig) {
        return {
          exercises: Array.from({ length: count }).map((_, i) => ({
            type: 'translation',
            question: `Translate the word: ${vocabulary[i % vocabulary.length]?.originalText || 'word'}`,
            options: [],
            correctAnswer: vocabulary[i % vocabulary.length]?.translation || 'answer',
            explanation: 'Basic practice item',
            hints: [],
            points: 10
          })),
          difficulty,
          estimatedTime: `${Math.max(5, count * 2)} minutes`
        };
      }

      const prompt = `Create ${count} practice exercises for ${difficulty} level students learning ${targetLanguage}.
Use this vocabulary: ${vocabularyList}

Generate different types of exercises. Provide response as JSON:
{
  "exercises": [
    {
      "type": "multiple-choice|fill-blank|translation|matching",
      "question": "exercise question",
      "options": ["option1", "option2", "option3", "option4"],
      "correctAnswer": "correct answer",
      "explanation": "why this is correct",
      "hints": ["helpful hint"],
      "points": 10
    }
  ],
  "difficulty": "${difficulty}",
  "estimatedTime": "time in minutes"
}`;

      const response = await axios.post(providerConfig.endpoint, {
        model: providerConfig.model,
        messages: [
          { role: 'system', content: 'You are an expert language exercise creator.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.5,
        max_tokens: 1200,
        response_format: { type: 'json_object' }
      }, {
        headers: providerConfig.headers,
        timeout: 25000
      });

      return JSON.parse(response.data.choices[0].message.content);

    } catch (error) {
      console.error('Exercise generation error:', error);
      return {
        exercises: [],
        difficulty,
        estimatedTime: '0 minutes'
      };
    }
  }

  
  async healthCheck() {
    const results = {};
    
    for (const [name, config] of Object.entries(this.providers)) {
      const apiKeyEnv = `${name.toUpperCase()}_API_KEY`;
      if (!process.env[apiKeyEnv]) {
        results[name] = { status: 'disabled', reason: 'No API key' };
        continue;
      }
      
      try {
        await axios.post(config.endpoint, {
          model: config.model,
          messages: [{ role: 'user', content: 'Hello' }],
          max_tokens: 10
        }, {
          headers: config.headers,
          timeout: 10000
        });
        
        results[name] = { 
          status: 'healthy', 
          model: config.model,
          responseTime: Date.now() - Date.now() 
        };
      } catch (error) {
        results[name] = { 
          status: 'error', 
          error: error.message 
        };
      }
    }
    
    return results;
  }
}

module.exports = new AITutorService();