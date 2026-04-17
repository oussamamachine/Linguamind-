const express = require('express');
const router = express.Router();

// Language data - comprehensive list of 50+ world languages
const LANGUAGES = [
  // Popular languages
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧', region: 'Europe', difficulty: 'beginner', speakers: '1.5B', rtl: false, popular: true },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', region: 'Europe', difficulty: 'beginner', speakers: '580M', rtl: false, popular: true },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', region: 'Europe', difficulty: 'intermediate', speakers: '280M', rtl: false, popular: true },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', region: 'Europe', difficulty: 'intermediate', speakers: '135M', rtl: false, popular: true },
  { code: 'zh', name: 'Chinese (Mandarin)', nativeName: '中文', flag: '🇨🇳', region: 'Asia', difficulty: 'advanced', speakers: '1.1B', rtl: false, popular: true },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', region: 'Asia', difficulty: 'advanced', speakers: '125M', rtl: false, popular: true },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷', region: 'Asia', difficulty: 'advanced', speakers: '81M', rtl: false, popular: true },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', region: 'Middle East', difficulty: 'advanced', speakers: '420M', rtl: true, popular: true },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', region: 'Asia', difficulty: 'intermediate', speakers: '600M', rtl: false, popular: true },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', region: 'Europe', difficulty: 'intermediate', speakers: '265M', rtl: false, popular: true },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', region: 'Europe', difficulty: 'advanced', speakers: '258M', rtl: false, popular: true },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', region: 'Europe', difficulty: 'beginner', speakers: '85M', rtl: false, popular: true },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', flag: '🇰🇪', region: 'Africa', difficulty: 'beginner', speakers: '200M', rtl: false, popular: true },
  
  // Additional languages
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', region: 'Europe', difficulty: 'intermediate', speakers: '25M', rtl: false, popular: false },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', flag: '🇵🇱', region: 'Europe', difficulty: 'advanced', speakers: '45M', rtl: false, popular: false },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪', region: 'Europe', difficulty: 'intermediate', speakers: '13M', rtl: false, popular: false },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭', region: 'Asia', difficulty: 'advanced', speakers: '69M', rtl: false, popular: false },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳', region: 'Asia', difficulty: 'intermediate', speakers: '85M', rtl: false, popular: false },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', region: 'Asia', difficulty: 'beginner', speakers: '200M', rtl: false, popular: false },
  { code: 'ar-ma', name: 'Moroccan Arabic (Darija)', nativeName: 'الدارجة المغربية', flag: '🇲🇦', region: 'North Africa', difficulty: 'advanced', speakers: '35M', rtl: true, popular: false },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית', flag: '🇮🇱', region: 'Middle East', difficulty: 'advanced', speakers: '9M', rtl: true, popular: false },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷', region: 'Middle East', difficulty: 'intermediate', speakers: '88M', rtl: false, popular: false },
  { code: 'fa', name: 'Persian (Farsi)', nativeName: 'فارسی', flag: '🇮🇷', region: 'Middle East', difficulty: 'intermediate', speakers: '110M', rtl: true, popular: false },
  { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', flag: '🇪🇹', region: 'Africa', difficulty: 'advanced', speakers: '57M', rtl: false, popular: false },
  { code: 'ha', name: 'Hausa', nativeName: 'Hausa', flag: '🇳🇬', region: 'Africa', difficulty: 'intermediate', speakers: '80M', rtl: false, popular: false },
  { code: 'yo', name: 'Yoruba', nativeName: 'Yorùbá', flag: '🇳🇬', region: 'Africa', difficulty: 'intermediate', speakers: '45M', rtl: false, popular: false },
  { code: 'zu', name: 'Zulu', nativeName: 'isiZulu', flag: '🇿🇦', region: 'Africa', difficulty: 'intermediate', speakers: '27M', rtl: false, popular: false },
  { code: 'tzm', name: 'Berber (Tamazight)', nativeName: 'ⵜⴰⵎⴰⵣⵉⵖⵜ', flag: '🏔️', region: 'North Africa', difficulty: 'advanced', speakers: '30M', rtl: false, popular: false },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά', flag: '🇬🇷', region: 'Europe', difficulty: 'intermediate', speakers: '13M', rtl: false, popular: false },
  { code: 'no', name: 'Norwegian', nativeName: 'Norsk', flag: '🇳🇴', region: 'Europe', difficulty: 'beginner', speakers: '5M', rtl: false, popular: false },
  { code: 'da', name: 'Danish', nativeName: 'Dansk', flag: '🇩🇰', region: 'Europe', difficulty: 'intermediate', speakers: '6M', rtl: false, popular: false },
  { code: 'fi', name: 'Finnish', nativeName: 'Suomi', flag: '🇫🇮', region: 'Europe', difficulty: 'advanced', speakers: '5M', rtl: false, popular: false },
  { code: 'cs', name: 'Czech', nativeName: 'Čeština', flag: '🇨🇿', region: 'Europe', difficulty: 'advanced', speakers: '13M', rtl: false, popular: false },
  { code: 'hu', name: 'Hungarian', nativeName: 'Magyar', flag: '🇭🇺', region: 'Europe', difficulty: 'advanced', speakers: '13M', rtl: false, popular: false },
  { code: 'ro', name: 'Romanian', nativeName: 'Română', flag: '🇷🇴', region: 'Europe', difficulty: 'intermediate', speakers: '26M', rtl: false, popular: false },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', flag: '🇺🇦', region: 'Europe', difficulty: 'advanced', speakers: '41M', rtl: false, popular: false },
  { code: 'bg', name: 'Bulgarian', nativeName: 'Български', flag: '🇧🇬', region: 'Europe', difficulty: 'intermediate', speakers: '9M', rtl: false, popular: false },
  { code: 'hr', name: 'Croatian', nativeName: 'Hrvatski', flag: '🇭🇷', region: 'Europe', difficulty: 'intermediate', speakers: '7M', rtl: false, popular: false },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩', region: 'Asia', difficulty: 'intermediate', speakers: '265M', rtl: false, popular: false },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰', region: 'Asia', difficulty: 'advanced', speakers: '230M', rtl: true, popular: false },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳', region: 'Asia', difficulty: 'advanced', speakers: '81M', rtl: false, popular: false },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', flag: '🇲🇾', region: 'Asia', difficulty: 'beginner', speakers: '290M', rtl: false, popular: false },
  { code: 'tl', name: 'Tagalog (Filipino)', nativeName: 'Tagalog', flag: '🇵🇭', region: 'Asia', difficulty: 'intermediate', speakers: '45M', rtl: false, popular: false }
];

// GET /api/languages - Get all languages
router.get('/', (req, res) => {
  try {
    const { region, difficulty, popular, search } = req.query;
    
    let filteredLanguages = [...LANGUAGES];

    // Filter by region
    if (region && region !== 'all') {
      filteredLanguages = filteredLanguages.filter(lang => lang.region === region);
    }

    // Filter by difficulty
    if (difficulty && difficulty !== 'all') {
      filteredLanguages = filteredLanguages.filter(lang => lang.difficulty === difficulty);
    }

    // Filter by popular
    if (popular === 'true') {
      filteredLanguages = filteredLanguages.filter(lang => lang.popular);
    }

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      filteredLanguages = filteredLanguages.filter(lang => 
        lang.name.toLowerCase().includes(searchLower) ||
        lang.nativeName.toLowerCase().includes(searchLower) ||
        lang.region.toLowerCase().includes(searchLower)
      );
    }

    res.json({
      success: true,
      languages: filteredLanguages,
      total: filteredLanguages.length
    });
  } catch (error) {
    console.error('Error fetching languages:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch languages'
    });
  }
});

// GET /api/languages/:code - Get specific language
router.get('/:code', (req, res) => {
  try {
    const { code } = req.params;
    const language = LANGUAGES.find(lang => lang.code === code);

    if (!language) {
      return res.status(404).json({
        success: false,
        message: 'Language not found'
      });
    }

    res.json({
      success: true,
      language
    });
  } catch (error) {
    console.error('Error fetching language:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch language'
    });
  }
});

// GET /api/languages/regions/list - Get list of regions
router.get('/regions/list', (req, res) => {
  try {
    const regions = [...new Set(LANGUAGES.map(lang => lang.region))];
    res.json({
      success: true,
      regions
    });
  } catch (error) {
    console.error('Error fetching regions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch regions'
    });
  }
});

module.exports = router;
