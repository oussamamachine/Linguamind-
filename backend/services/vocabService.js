

const Word = require('../models/Word');
const aiTutorService = require('./aiTutorService');
const audioService = require('./audioService');

class VocabularyService {
  
  async addWord(userId, wordData) {
    try {
      const { 
        originalText, 
        sourceLanguage, 
        targetLanguage, 
        category = 'general',
        personalNotes = '',
        difficulty = 'beginner'
      } = wordData;

      // Check if word already exists for this user
      const existingWord = await Word.findOne({
        userId,
        originalText: originalText.toLowerCase().trim(),
        sourceLanguage,
        targetLanguage
      });

      if (existingWord) {
        throw new Error('Word already exists in your vocabulary');
      }

      // Generate AI content for the word
      const aiContent = await aiTutorService.generateVocabulary(
        originalText,
        sourceLanguage,
        targetLanguage,
        difficulty
      );

      // Generate audio URLs
      let audioUrls = {};
      try {
        audioUrls = await audioService.generateAudio(
          originalText,
          aiContent.translation,
          sourceLanguage,
          targetLanguage
        );
      } catch (audioError) {
        console.warn('Audio generation failed:', audioError.message);
      }

      // Create new word document
      const newWord = new Word({
        originalText: originalText.trim(),
        sourceLanguage,
        targetLanguage,
        userId,
        category,
        personalNotes,
        
        aiGenerated: {
          translation: aiContent.translation,
          definition: aiContent.definition,
          phonetic: aiContent.phonetic,
          grammarType: aiContent.grammarType,
          difficulty: aiContent.difficulty,
          examples: aiContent.examples || [],
          synonyms: aiContent.synonyms || [],
          antonyms: aiContent.antonyms || [],
          relatedWords: aiContent.relatedWords || []
        },
        
        audio: {
          originalUrl: audioUrls.originalUrl,
          translationUrl: audioUrls.translationUrl,
          provider: audioUrls.provider || 'web-speech-api'
        },
        
        confidence: aiContent.confidence || 0.8,
        source: 'user-added'
      });

      await newWord.save();
      
      return newWord;

    } catch (error) {
      console.error('Add word error:', error);
      throw new Error(`Failed to add word: ${error.message}`);
    }
  }

  
  async getUserVocabulary(userId, options = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        category = null,
        sourceLanguage = null,
        targetLanguage = null,
        search = null,
        masteryLevel = null,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = options;

      // Build query
      const query = { userId };
      
      if (category) query.category = category;
      if (sourceLanguage) query.sourceLanguage = sourceLanguage;
      if (targetLanguage) query.targetLanguage = targetLanguage;
      if (masteryLevel) query['spacedRepetition.masteryLevel'] = masteryLevel;
      
      // Text search
      if (search) {
        query.$or = [
          { originalText: { $regex: search, $options: 'i' } },
          { 'aiGenerated.translation': { $regex: search, $options: 'i' } },
          { 'aiGenerated.definition': { $regex: search, $options: 'i' } },
          { personalNotes: { $regex: search, $options: 'i' } }
        ];
      }

      // Execute query with pagination
      const skip = (page - 1) * limit;
      const sortOption = {};
      sortOption[sortBy] = sortOrder === 'asc' ? 1 : -1;

      const [words, totalCount] = await Promise.all([
        Word.find(query)
          .sort(sortOption)
          .skip(skip)
          .limit(limit)
          .lean(),
        Word.countDocuments(query)
      ]);

      return {
        words,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit,
          hasNextPage: page < Math.ceil(totalCount / limit),
          hasPrevPage: page > 1
        }
      };

    } catch (error) {
      console.error('Get vocabulary error:', error);
      throw new Error(`Failed to retrieve vocabulary: ${error.message}`);
    }
  }

  
  async updateWord(userId, wordId, updates) {
    try {
      const word = await Word.findOne({ _id: wordId, userId });
      
      if (!word) {
        throw new Error('Word not found');
      }

      // Allow updates to specific fields only
      const allowedUpdates = [
        'category', 
        'personalNotes', 
        'isFavorite', 
        'tags'
      ];
      
      Object.keys(updates).forEach(key => {
        if (allowedUpdates.includes(key)) {
          word[key] = updates[key];
        }
      });

      await word.save();
      return word;

    } catch (error) {
      console.error('Update word error:', error);
      throw new Error(`Failed to update word: ${error.message}`);
    }
  }

  
  async deleteWord(userId, wordId) {
    try {
      const result = await Word.findOneAndDelete({ _id: wordId, userId });
      
      if (!result) {
        throw new Error('Word not found');
      }

      return { success: true, message: 'Word deleted successfully' };

    } catch (error) {
      console.error('Delete word error:', error);
      throw new Error(`Failed to delete word: ${error.message}`);
    }
  }

  
  async getDueWords(userId, limit = 20) {
    try {
      const dueWords = await Word.getDueWords(userId, limit);
      return dueWords;

    } catch (error) {
      console.error('Get due words error:', error);
      throw new Error(`Failed to get due words: ${error.message}`);
    }
  }

  
  async submitReview(userId, wordId, quality, responseTime = 0) {
    try {
      const word = await Word.findOne({ _id: wordId, userId });
      
      if (!word) {
        throw new Error('Word not found');
      }

      // Update spaced repetition algorithm
      await word.updateSpacedRepetition(quality);
      
      // Update statistics
      word.stats.timesSeen += 1;
      word.stats.lastSeenDate = new Date();
      
      if (quality >= 3) {
        word.stats.timesCorrect += 1;
      } else {
        word.stats.timesIncorrect += 1;
      }
      
      // Update average response time
      if (responseTime > 0) {
        const totalTime = word.stats.averageResponseTime * (word.stats.timesSeen - 1) + responseTime;
        word.stats.averageResponseTime = Math.round(totalTime / word.stats.timesSeen);
      }

      await word.save();
      
      return {
        word,
        nextReviewDate: word.spacedRepetition.nextReviewDate,
        masteryLevel: word.spacedRepetition.masteryLevel,
        successRate: word.getSuccessRate()
      };

    } catch (error) {
      console.error('Submit review error:', error);
      throw new Error(`Failed to submit review: ${error.message}`);
    }
  }

  
  async getLearningStats(userId) {
    try {
      const stats = await Word.getLearningStats(userId);
      
      // Get additional statistics
      const [
        totalWords,
        dueWordsCount,
        recentWords,
        categoryStats
      ] = await Promise.all([
        Word.countDocuments({ userId }),
        Word.countDocuments({ 
          userId, 
          'spacedRepetition.nextReviewDate': { $lte: new Date() },
          'spacedRepetition.isLearned': false 
        }),
        Word.find({ userId })
          .sort({ createdAt: -1 })
          .limit(5)
          .select('originalText aiGenerated.translation createdAt')
          .lean(),
        this.getCategoryStatistics(userId)
      ]);

      return {
        ...stats,
        totalWords,
        dueWordsCount,
        recentWords,
        categoryStats,
        learningRate: totalWords > 0 ? (stats.learnedWords / totalWords) * 100 : 0
      };

    } catch (error) {
      console.error('Get learning stats error:', error);
      throw new Error(`Failed to get learning statistics: ${error.message}`);
    }
  }

  
  async getCategoryStatistics(userId) {
    try {
      const mongoose = require('mongoose');
      const categoryStats = await Word.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            learned: {
              $sum: { $cond: ['$spacedRepetition.isLearned', 1, 0] }
            },
            averageQuality: { $avg: '$spacedRepetition.quality' }
          }
        },
        { $sort: { count: -1 } }
      ]);

      return categoryStats;

    } catch (error) {
      console.error('Category statistics error:', error);
      return [];
    }
  }

  
  async importWords(userId, wordsData, options = {}) {
    try {
      const { skipDuplicates = true, generateAI = true } = options;
      const results = {
        imported: 0,
        skipped: 0,
        errors: []
      };

      for (const wordData of wordsData) {
        try {
          // Check for duplicates if enabled
          if (skipDuplicates) {
            const existing = await Word.findOne({
              userId,
              originalText: wordData.originalText.toLowerCase().trim(),
              sourceLanguage: wordData.sourceLanguage,
              targetLanguage: wordData.targetLanguage
            });
            
            if (existing) {
              results.skipped++;
              continue;
            }
          }

          // Add word with or without AI generation
          if (generateAI) {
            await this.addWord(userId, wordData);
          } else {
            const newWord = new Word({
              ...wordData,
              userId,
              aiGenerated: {
                translation: wordData.translation || wordData.originalText,
                definition: wordData.definition || '',
                grammarType: 'other',
                difficulty: 'beginner',
                examples: []
              }
            });
            await newWord.save();
          }
          
          results.imported++;

        } catch (error) {
          results.errors.push({
            word: wordData.originalText,
            error: error.message
          });
        }
      }

      return results;

    } catch (error) {
      console.error('Import words error:', error);
      throw new Error(`Failed to import words: ${error.message}`);
    }
  }

  
  async exportWords(userId, format = 'json') {
    try {
      const words = await Word.find({ userId })
        .select('-userId -__v')
        .sort({ createdAt: -1 })
        .lean();

      if (format === 'csv') {
        const csvHeaders = [
          'Original Text',
          'Translation',
          'Source Language',
          'Target Language',
          'Category',
          'Definition',
          'Grammar Type',
          'Personal Notes',
          'Mastery Level',
          'Times Seen',
          'Success Rate',
          'Created At'
        ];

        const csvRows = words.map(word => [
          word.originalText,
          word.aiGenerated.translation,
          word.sourceLanguage,
          word.targetLanguage,
          word.category,
          word.aiGenerated.definition,
          word.aiGenerated.grammarType,
          word.personalNotes,
          word.spacedRepetition.masteryLevel,
          word.stats.timesSeen,
          word.getSuccessRate ? word.getSuccessRate() : 0,
          word.createdAt
        ]);

        return {
          format: 'csv',
          headers: csvHeaders,
          data: csvRows
        };
      }

      return {
        format: 'json',
        data: words
      };

    } catch (error) {
      console.error('Export words error:', error);
      throw new Error(`Failed to export words: ${error.message}`);
    }
  }

  
  async searchWords(userId, searchTerm, options = {}) {
    try {
      const {
        sourceLanguage = null,
        targetLanguage = null,
        category = null,
        limit = 50
      } = options;

      const query = {
        userId,
        $or: [
          { originalText: { $regex: searchTerm, $options: 'i' } },
          { 'aiGenerated.translation': { $regex: searchTerm, $options: 'i' } },
          { 'aiGenerated.definition': { $regex: searchTerm, $options: 'i' } }
        ]
      };

      if (sourceLanguage) query.sourceLanguage = sourceLanguage;
      if (targetLanguage) query.targetLanguage = targetLanguage;
      if (category) query.category = category;

      const words = await Word.find(query)
        .limit(limit)
        .sort({ 'stats.timesSeen': -1 })
        .lean();

      return words;

    } catch (error) {
      console.error('Search words error:', error);
      throw new Error(`Failed to search words: ${error.message}`);
    }
  }
}

module.exports = new VocabularyService();