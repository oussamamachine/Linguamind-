export const LANGUAGES = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
    region: 'Global',
    difficulty: 'beginner',
    speakers: '1.5B',
    rtl: false,
    family: 'Germanic',
    description: 'The language of international business, technology, and opportunity',
    features: ['Simple grammar', 'Global communication', 'Career advancement'],
    popular: true,
    priority: 1,
    tier: 'powerhouse',
    gradient: 'from-blue-600 via-indigo-600 to-purple-600'
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
    region: 'Global',
    difficulty: 'intermediate',
    speakers: '280M',
    rtl: false,
    family: 'Romance',
    description: 'The language of culture, fashion, cuisine, and international diplomacy',
    features: ['Elegant pronunciation', 'Cultural prestige', 'UN official language'],
    popular: true,
    priority: 2,
    tier: 'powerhouse',
    gradient: 'from-red-500 via-pink-500 to-rose-500'
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
    region: 'Europe',
    difficulty: 'intermediate',
    speakers: '135M',
    rtl: false,
    family: 'Germanic',
    description: 'The language of engineering, science, and European business',
    features: ['Logical structure', 'Economic powerhouse', 'Precision language'],
    popular: true,
    priority: 3,
    tier: 'powerhouse',
    gradient: 'from-yellow-600 via-amber-600 to-orange-600'
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    flag: '🇪🇸',
    region: 'Global',
    difficulty: 'beginner',
    speakers: '580M',
    rtl: false,
    family: 'Romance',
    description: 'The fastest growing language in business and travel',
    features: ['Easy pronunciation', 'Latin America access', '21 countries'],
    popular: true,
    priority: 4,
    tier: 'powerhouse',
    gradient: 'from-red-600 via-yellow-500 to-amber-500'
  },
  {
    code: 'zh',
    name: 'Chinese',
    nativeName: '中文',
    flag: '🇨🇳',
    region: 'Asia',
    difficulty: 'advanced',
    speakers: '1.1B',
    rtl: false,
    family: 'Sino-Tibetan',
    description: 'Unlock the worlds largest economy and oldest continuous civilization',
    features: ['Tonal language', 'Character writing', 'Business opportunities'],
    popular: true,
    priority: 5,
    tier: 'powerhouse',
    gradient: 'from-red-700 via-rose-600 to-pink-600'
  },
  {
    code: 'it',
    name: 'Italian',
    nativeName: 'Italiano',
    flag: '🇮🇹',
    region: 'Europe',
    difficulty: 'beginner',
    speakers: '85M',
    rtl: false,
    family: 'Romance',
    description: 'The melodious language of art, music, and la dolce vita',
    features: ['Beautiful sound', 'Cultural richness', 'Easy to learn'],
    popular: true,
    priority: 6,
    tier: 'cultural',
    gradient: 'from-green-600 via-emerald-500 to-teal-500'
  },
  {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    flag: '🇵🇹',
    region: 'Global',
    difficulty: 'intermediate',
    speakers: '265M',
    rtl: false,
    family: 'Romance',
    description: 'Gateway to Brazil, Portugal, and emerging markets',
    features: ['Growing economy', '9 countries', 'Business opportunities'],
    popular: true,
    priority: 7,
    tier: 'cultural',
    gradient: 'from-blue-700 via-cyan-600 to-sky-600'
  },
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    flag: '🇯🇵',
    region: 'Asia',
    difficulty: 'advanced',
    speakers: '125M',
    rtl: false,
    family: 'Japonic',
    description: 'Master the language of innovation, anime, and ancient traditions',
    features: ['3 writing systems', 'Honorifics', 'Tech industry'],
    popular: true,
    priority: 8,
    tier: 'cultural',
    gradient: 'from-pink-600 via-fuchsia-600 to-purple-600'
  },
  {
    code: 'ko',
    name: 'Korean',
    nativeName: '한국어',
    flag: '🇰🇷',
    region: 'Asia',
    difficulty: 'advanced',
    speakers: '81M',
    rtl: false,
    family: 'Koreanic',
    description: 'Explore K-pop, K-drama, and one of the worlds most innovative economies',
    features: ['Hangul alphabet', 'Honorific system', 'Pop culture'],
    popular: true,
    priority: 9,
    tier: 'cultural',
    gradient: 'from-violet-600 via-purple-600 to-fuchsia-600'
  },
  {
    code: 'ru',
    name: 'Russian',
    nativeName: 'Русский',
    flag: '🇷🇺',
    region: 'Europe',
    difficulty: 'advanced',
    speakers: '258M',
    rtl: false,
    family: 'Slavic',
    description: 'The largest native language in Europe with rich literary heritage',
    features: ['Cyrillic alphabet', '6 cases', 'Literary tradition'],
    popular: true,
    priority: 10,
    tier: 'cultural',
    gradient: 'from-blue-800 via-indigo-700 to-purple-700'
  },
  {
    code: 'nl',
    name: 'Dutch',
    nativeName: 'Nederlands',
    flag: '🇳🇱',
    region: 'Europe',
    difficulty: 'intermediate',
    speakers: '25M',
    rtl: false,
    family: 'Germanic',
    description: 'The bridge between English and German, spoken in prosperous nations',
    features: ['Easy for English speakers', 'Business opportunities', 'Gateway language'],
    popular: true,
    priority: 11,
    tier: 'strategic',
    gradient: 'from-orange-600 via-red-500 to-pink-500'
  },
  {
    code: 'sv',
    name: 'Swedish',
    nativeName: 'Svenska',
    flag: '🇸🇪',
    region: 'Europe',
    difficulty: 'intermediate',
    speakers: '13M',
    rtl: false,
    family: 'Germanic',
    description: 'Access Nordic innovation, design, and quality of life',
    features: ['Pitch accent', 'Simple grammar', 'Scandinavian culture'],
    popular: true,
    priority: 12,
    tier: 'strategic',
    gradient: 'from-cyan-600 via-sky-600 to-blue-600'
  },
  {
    code: 'pl',
    name: 'Polish',
    nativeName: 'Polski',
    flag: '🇵🇱',
    region: 'Europe',
    difficulty: 'advanced',
    speakers: '45M',
    rtl: false,
    family: 'Slavic',
    description: 'Connect with Central Europes rising economic power',
    features: ['7 cases', 'Growing market', 'Central European gateway'],
    popular: true,
    priority: 13,
    tier: 'strategic',
    gradient: 'from-red-600 via-white to-red-600'
  },
  {
    code: 'no',
    name: 'Norwegian',
    nativeName: 'Norsk',
    flag: '🇳🇴',
    region: 'Europe',
    difficulty: 'intermediate',
    speakers: '5.5M',
    rtl: false,
    family: 'Germanic',
    description: 'Gateway to Scandinavian languages and Norways wealth',
    features: ['Two written forms', 'Similar to Swedish/Danish', 'High living standards'],
    popular: true,
    priority: 14,
    tier: 'strategic',
    gradient: 'from-blue-700 via-red-600 to-blue-700'
  }
];

export const getLanguageByCode = (code) => LANGUAGES.find(lang => lang.code === code);
export const getLanguagesByRegion = (region) => LANGUAGES.filter(lang => lang.region === region);
export const getPopularLanguages = () => LANGUAGES.filter(lang => lang.popular).sort((a, b) => a.priority - b.priority);
export const getLanguagesByDifficulty = (difficulty) => LANGUAGES.filter(lang => lang.difficulty === difficulty);
export const getLanguagesByTier = (tier) => LANGUAGES.filter(lang => lang.tier === tier);
export const searchLanguages = (query) => {
  const lowerQuery = query.toLowerCase();
  return LANGUAGES.filter(lang => 
    lang.name.toLowerCase().includes(lowerQuery) ||
    lang.nativeName.toLowerCase().includes(lowerQuery) ||
    lang.region.toLowerCase().includes(lowerQuery) ||
    lang.family.toLowerCase().includes(lowerQuery)
  );
};
export const getRegions = () => [...new Set(LANGUAGES.map(lang => lang.region))];
export const getTiers = () => ['powerhouse', 'cultural', 'strategic'];
export const getTierInfo = (tier) => {
  const tierData = {
    powerhouse: { title: 'Global Powerhouse', description: 'Essential languages for international success', color: 'from-violet-600 to-fuchsia-600', icon: '🌍' },
    cultural: { title: 'Cultural & Economic Leaders', description: 'Languages opening doors to rich cultures and markets', color: 'from-cyan-600 to-blue-600', icon: '🎭' },
    strategic: { title: 'Strategic Growth', description: 'Rising languages for career and lifestyle advancement', color: 'from-emerald-600 to-teal-600', icon: '🚀' }
  };
  return tierData[tier] || {};
};
export const REGIONS = ['Global', 'Europe', 'Asia'];
export const DIFFICULTY_LEVELS = ['beginner', 'intermediate', 'advanced'];
export default LANGUAGES;
