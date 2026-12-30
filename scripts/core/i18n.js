// Bilingual English / Hindi localization helper
const STATIC_LABELS = {
  title: { en: 'SHADOW: THE LAST ECHO', hi: 'शैडो: द लास्ट इको' },
  subtitle: { en: 'Chapter 1 — The Return', hi: 'अध्याय 1 — वापसी' },
  play: { en: 'New Game', hi: 'नया खेल' },
  continue: { en: 'Continue', hi: 'जारी रखें' },
  settings: { en: 'Settings', hi: 'सेटिंग्स' },
  language: { en: 'Language: English', hi: 'भाषा: हिन्दी' },
  interact: { en: 'Interact', hi: 'जांचें' },
  sprint: { en: 'Sprint', hi: 'दौड़ें' },
  skip: { en: 'Skip', hi: 'छोड़ें' },
  close: { en: 'Close', hi: 'बंद करें' },
  pause: { en: 'Pause', hi: 'रोकें' },
  resume: { en: 'Resume', hi: 'फिर शुरू' },
  save: { en: 'Save', hi: 'सहेजें' },
  mute: { en: 'Mute Audio', hi: 'ध्वनि बंद' },
  placeholder_note: {
    en: 'Placeholder 3D low-poly Kaalvan Village test environment (Phase 02 foundation).',
    hi: 'काल्वन गाँव का प्लेसहोल्डर 3D परीक्षण वातावरण (चरण 02 आधार)।'
  }
};

export class I18n {
  constructor(defaultLang = 'en') {
    this.language = defaultLang === 'hi' ? 'hi' : 'en';
  }

  setLanguage(lang) {
    this.language = lang === 'hi' ? 'hi' : 'en';
    return this.language;
  }

  toggleLanguage() {
    return this.setLanguage(this.language === 'en' ? 'hi' : 'en');
  }

  t(key) {
    const entry = STATIC_LABELS[key];
    if (!entry) return key;
    return entry[this.language] || entry.en || key;
  }

  pick(enText, hiText) {
    if (this.language === 'hi' && hiText) return hiText;
    return enText || hiText || '';
  }
}
