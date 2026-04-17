

const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

class AudioService {
  constructor() {
    this.providers = {
      elevenlabs: {
        endpoint: 'https://api.elevenlabs.io/v1/text-to-speech',
        enabled: !!process.env.ELEVENLABS_API_KEY
      },
      playht: {
        endpoint: 'https://play.ht/api/v2/tts',
        enabled: !!(process.env.PLAYHT_API_KEY && process.env.PLAYHT_USER_ID)
      },
      'web-speech-api': {
        endpoint: null, // Client-side only
        enabled: true
      }
    };

    this.audioDir = path.join(__dirname, '../uploads/audio');
    this.ensureAudioDirectory();
  }

  
  async ensureAudioDirectory() {
    try {
      await fs.mkdir(this.audioDir, { recursive: true });
    } catch (error) {
      console.error('Failed to create audio directory:', error);
    }
  }

  
  async generateElevenLabsAudio(text, language = 'en', voiceId = null) {
    try {
      if (!process.env.ELEVENLABS_API_KEY) {
        throw new Error('ElevenLabs API key not configured');
      }

      const selectedVoiceId = voiceId || process.env.ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB';
      
      const response = await axios.post(
        `${this.providers.elevenlabs.endpoint}/${selectedVoiceId}`,
        {
          text: text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.0,
            use_speaker_boost: true
          }
        },
        {
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': process.env.ELEVENLABS_API_KEY
          },
          responseType: 'arraybuffer',
          timeout: 30000
        }
      );

      // Generate filename and save
      const filename = `elevenlabs_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.mp3`;
      const filepath = path.join(this.audioDir, filename);
      
      await fs.writeFile(filepath, response.data);
      
      return {
        url: `/api/audio/${filename}`,
        provider: 'elevenlabs',
        filename: filename,
        size: response.data.length,
        duration: null // Could be calculated if needed
      };

    } catch (error) {
      console.error('ElevenLabs audio generation error:', error);
      throw new Error(`ElevenLabs TTS failed: ${error.message}`);
    }
  }

  
  async generatePlayHtAudio(text, language = 'en', voiceId = null) {
    try {
      if (!process.env.PLAYHT_API_KEY || !process.env.PLAYHT_USER_ID) {
        throw new Error('Play.ht credentials not configured');
      }

      // Map language codes to Play.ht voice IDs
      const voiceMap = {
        'en': 'larry',
        'es': 'diego',
        'fr': 'charlotte',
        'de': 'klaus',
        'ar': 'ahmed',
        // Add more language mappings as needed
      };

      const selectedVoice = voiceId || voiceMap[language] || 'larry';

      const response = await axios.post(
        this.providers.playht.endpoint,
        {
          text: text,
          voice: selectedVoice,
          quality: 'medium',
          output_format: 'mp3',
          speed: 1.0,
          sample_rate: 24000
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.PLAYHT_API_KEY}`,
            'X-USER-ID': process.env.PLAYHT_USER_ID,
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );

      // Play.ht returns a job ID, need to poll for completion
      const jobId = response.data.id;
      const audioUrl = await this.pollPlayHtJob(jobId);

      // Download and save the audio file
      const audioResponse = await axios.get(audioUrl, { responseType: 'arraybuffer' });
      const filename = `playht_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.mp3`;
      const filepath = path.join(this.audioDir, filename);
      
      await fs.writeFile(filepath, audioResponse.data);

      return {
        url: `/api/audio/${filename}`,
        provider: 'playht',
        filename: filename,
        size: audioResponse.data.length,
        duration: null
      };

    } catch (error) {
      console.error('Play.ht audio generation error:', error);
      throw new Error(`Play.ht TTS failed: ${error.message}`);
    }
  }

  
  async pollPlayHtJob(jobId, maxAttempts = 10) {
    for (let i = 0; i < maxAttempts; i++) {
      try {
        const response = await axios.get(
          `https://play.ht/api/v2/tts/${jobId}`,
          {
            headers: {
              'Authorization': `Bearer ${process.env.PLAYHT_API_KEY}`,
              'X-USER-ID': process.env.PLAYHT_USER_ID
            }
          }
        );

        if (response.data.status === 'success') {
          return response.data.output.url;
        } else if (response.data.status === 'error') {
          throw new Error('Play.ht job failed');
        }

        // Wait before next poll
        await new Promise(resolve => setTimeout(resolve, 2000));

      } catch (error) {
        if (i === maxAttempts - 1) throw error;
      }
    }

    throw new Error('Play.ht job polling timeout');
  }

  
  async generateAudio(originalText, translationText, sourceLanguage, targetLanguage) {
    try {
      const results = {};

      // Generate audio for original text
      try {
        if (this.providers.elevenlabs.enabled) {
          results.original = await this.generateElevenLabsAudio(originalText, sourceLanguage);
        } else if (this.providers.playht.enabled) {
          results.original = await this.generatePlayHtAudio(originalText, sourceLanguage);
        }
      } catch (error) {
        console.warn('Failed to generate audio for original text:', error.message);
      }

      // Generate audio for translation
      try {
        if (this.providers.elevenlabs.enabled) {
          results.translation = await this.generateElevenLabsAudio(translationText, targetLanguage);
        } else if (this.providers.playht.enabled) {
          results.translation = await this.generatePlayHtAudio(translationText, targetLanguage);
        }
      } catch (error) {
        console.warn('Failed to generate audio for translation:', error.message);
      }

      return {
        originalUrl: results.original?.url || null,
        translationUrl: results.translation?.url || null,
        provider: results.original?.provider || results.translation?.provider || 'web-speech-api'
      };

    } catch (error) {
      console.error('Audio generation error:', error);
      return {
        originalUrl: null,
        translationUrl: null,
        provider: 'web-speech-api'
      };
    }
  }

  
  async getAvailableVoices(language = 'en', provider = 'elevenlabs') {
    try {
      switch (provider) {
        case 'elevenlabs':
          if (!process.env.ELEVENLABS_API_KEY) return [];
          
          const response = await axios.get('https://api.elevenlabs.io/v1/voices', {
            headers: {
              'xi-api-key': process.env.ELEVENLABS_API_KEY
            }
          });
          
          return response.data.voices.map(voice => ({
            id: voice.voice_id,
            name: voice.name,
            gender: voice.labels?.gender || 'unknown',
            accent: voice.labels?.accent || 'unknown',
            preview_url: voice.preview_url
          }));

        case 'playht':
          // Play.ht voice list would need to be fetched from their API
          return [
            { id: 'larry', name: 'Larry', gender: 'male', accent: 'american' },
            { id: 'diego', name: 'Diego', gender: 'male', accent: 'spanish' },
            { id: 'charlotte', name: 'Charlotte', gender: 'female', accent: 'french' }
          ];

        default:
          return [];
      }

    } catch (error) {
      console.error('Get voices error:', error);
      return [];
    }
  }

  
  async cleanupOldAudioFiles(olderThanDays = 7) {
    try {
      const files = await fs.readdir(this.audioDir);
      const cutoffDate = new Date(Date.now() - (olderThanDays * 24 * 60 * 60 * 1000));
      
      let deletedCount = 0;
      
      for (const file of files) {
        const filepath = path.join(this.audioDir, file);
        const stats = await fs.stat(filepath);
        
        if (stats.mtime < cutoffDate) {
          await fs.unlink(filepath);
          deletedCount++;
        }
      }
      
      console.log(`Cleaned up ${deletedCount} old audio files`);
      return deletedCount;

    } catch (error) {
      console.error('Audio cleanup error:', error);
      return 0;
    }
  }

  
  async getAudioStats() {
    try {
      const files = await fs.readdir(this.audioDir);
      let totalSize = 0;
      let providerCounts = {};
      
      for (const file of files) {
        const filepath = path.join(this.audioDir, file);
        const stats = await fs.stat(filepath);
        totalSize += stats.size;
        
        // Count by provider
        const provider = file.split('_')[0];
        providerCounts[provider] = (providerCounts[provider] || 0) + 1;
      }
      
      return {
        totalFiles: files.length,
        totalSizeMB: Math.round(totalSize / (1024 * 1024) * 100) / 100,
        providerCounts,
        availableProviders: Object.keys(this.providers).filter(p => this.providers[p].enabled)
      };

    } catch (error) {
      console.error('Audio stats error:', error);
      return {
        totalFiles: 0,
        totalSizeMB: 0,
        providerCounts: {},
        availableProviders: []
      };
    }
  }

  
  async healthCheck() {
    const results = {};
    
    // Check ElevenLabs
    if (process.env.ELEVENLABS_API_KEY) {
      try {
        const response = await axios.get('https://api.elevenlabs.io/v1/voices', {
          headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY },
          timeout: 5000
        });
        results.elevenlabs = { status: 'healthy', voices: response.data.voices.length };
      } catch (error) {
        results.elevenlabs = { status: 'error', message: error.message };
      }
    } else {
      results.elevenlabs = { status: 'disabled', reason: 'No API key' };
    }

    // Check Play.ht
    if (process.env.PLAYHT_API_KEY && process.env.PLAYHT_USER_ID) {
      results.playht = { status: 'configured' }; // Basic check
    } else {
      results.playht = { status: 'disabled', reason: 'No credentials' };
    }

    // Web Speech API is always available (client-side)
    results['web-speech-api'] = { status: 'available' };

    return results;
  }
}

module.exports = new AudioService();