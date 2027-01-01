export type LanguagePref = 'en' | 'ta' | 'system';
export type ResolvedLanguage = 'en' | 'ta';

export function resolveLanguage(pref: LanguagePref): ResolvedLanguage {
  if (pref === 'en' || pref === 'ta') return pref;
  if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('ta')) {
    return 'ta';
  }
  return 'en';
}

export interface TranslationBundle {
  appName: string;
  buyDracoTheme: string;
  dracoActive: string;
  classicTheme: string;
  dracoTheme: string;
  lightMode: string;
  darkMode: string;
  systemMode: string;
  english: string;
  tamil: string;
  platforms: {
    home: string;
    windows: string;
    android: string;
    web: string;
    flutter: string;
    settings: string;
    profile: string;
  };
  home: {
    welcomeSubtitle: string;
    openCalculator: string;
    viewFlutterFiles: string;
    platformsTitle: string;
    windowsDesc: string;
    androidDesc: string;
    webDesc: string;
    launch: string;
    quickCalcTitle: string;
    quickCalcPlaceholder: string;
    recentTitle: string;
    tryExample: string;
    themeLabel: string;
    languageLabel: string;
    openSettings: string;
    downloadRelease: string;
    savedCount: string;
    memoryValue: string;
    angleMode: string;
  };
  layout: {
    expand: string;
    restore: string;
    resetLayout: string;
    menu: string;
    tripleTapHint: string;
    focusedBanner: string;
  };
  calc: {
    standard: string;
    scientific: string;
    programmer: string;
    converter: string;
    history: string;
    memory: string;
    result: string;
    preview: string;
    evaluate: string;
    reset: string;
    copy: string;
    copied: string;
    clearHistory: string;
    noHistory: string;
    memoryEmpty: string;
    constants: string;
    tape: string;
    filterPlaceholder: string;
    all: string;
    from: string;
    to: string;
    swapUnits: string;
    quickConverter: string;
    formulaPlaceholder: string;
    savedEntries: string;
    calculate: string;
    convert: string;
  };
  profile: {
    title: string;
    displayName: string;
    username: string;
    email: string;
    visibility: string;
    visibilityPrivate: string;
    visibilityRegistered: string;
    visibilityConnections: string;
    visibilityPublic: string;
    rateFeedback: string;
    openSettings: string;
    signOut: string;
    localModeNote: string;
    openDracoAccounts: string;
    linkedHint: string;
  };
  purchase: {
    title: string;
    subtitle: string;
    price: string;
    benefitsTitle: string;
    benefit1: string;
    benefit2: string;
    benefit3: string;
    activateLocal: string;
    cancel: string;
    disclaimer: string;
  };
  feedback: {
    title: string;
    subtitle: string;
    commentPlaceholder: string;
    submit: string;
    later: string;
    submitted: string;
  };
  settings: {
    title: string;
    searchPlaceholder: string;
    noMatches: string;
    themeFamilyLabel: string;
    appearanceModeLabel: string;
    languageLabel: string;
    storageTitle: string;
    clearCache: string;
    resetAppearance: string;
    resetLayoutBtn: string;
    sections: Array<{ id: string; en: string; ta: string; descEn: string; descTa: string }>;
  };
}

const EN: TranslationBundle = {
  appName: 'Draco Calculator',
  buyDracoTheme: 'Buy DRACO Theme',
  dracoActive: 'DRACO Active',
  classicTheme: 'Classic',
  dracoTheme: 'DRACO',
  lightMode: 'Light',
  darkMode: 'Dark',
  systemMode: 'Follow System',
  english: 'English',
  tamil: 'தமிழ்',
  platforms: {
    home: 'Home',
    windows: 'Windows',
    android: 'Android',
    web: 'Web',
    flutter: 'Flutter Files',
    settings: 'Settings',
    profile: 'Profile',
  },
  home: {
    welcomeSubtitle: 'One shared calculation engine powering three completely isolated frontends for Windows, Android, and Web.',
    openCalculator: 'Start Calculating',
    viewFlutterFiles: 'Flutter Files',
    platformsTitle: 'Choose a Platform',
    windowsDesc: 'Desktop modes with Standard, Scientific, Programmer bitwise register, and Unit Converter.',
    androidDesc: 'Touch-first Material 3 layout with expandable scientific keys and Phone or Tablet view.',
    webDesc: 'Direct expression workbench with scientific constants, unit converter, and CSV tape.',
    launch: 'Open',
    quickCalcTitle: 'Quick Calculate',
    quickCalcPlaceholder: 'Type an expression, e.g. 2 * sin(45) + 10',
    recentTitle: 'Recent Calculations',
    tryExample: 'Examples',
    themeLabel: 'Theme',
    languageLabel: 'Language',
    openSettings: 'Open Settings',
    downloadRelease: 'Download Release ZIP',
    savedCount: 'Saved entries',
    memoryValue: 'Memory',
    angleMode: 'Angle unit',
  },
  layout: {
    expand: 'Expand',
    restore: 'Restore',
    resetLayout: 'Reset Layout',
    menu: 'Toggle menu',
    tripleTapHint: 'Triple-click or triple-tap a header to focus',
    focusedBanner: 'Focus view active — press Esc or Restore to exit',
  },
  calc: {
    standard: 'Standard',
    scientific: 'Scientific',
    programmer: 'Programmer',
    converter: 'Converter',
    history: 'History',
    memory: 'Memory',
    result: 'Result',
    preview: 'Preview',
    evaluate: 'Evaluate',
    reset: 'Reset',
    copy: 'Copy',
    copied: 'Copied',
    clearHistory: 'Clear history',
    noHistory: 'No calculations yet. Evaluated expressions appear here.',
    memoryEmpty: 'Memory register is empty. Use MS or M+ to store a value.',
    constants: 'Constants',
    tape: 'Shared Calculation Tape',
    filterPlaceholder: 'Filter expressions or results',
    all: 'All',
    from: 'From',
    to: 'To',
    swapUnits: 'Swap units',
    quickConverter: 'Unit Converter',
    formulaPlaceholder: 'e.g. 2 * sin(45) + sqrt(144)',
    savedEntries: 'saved entries',
    calculate: 'Calculate',
    convert: 'Convert',
  },
  profile: {
    title: 'Product Profile',
    displayName: 'Display Name',
    username: 'Username',
    email: 'Login Email',
    visibility: 'Profile Visibility',
    visibilityPrivate: 'Private',
    visibilityRegistered: 'Registered Users',
    visibilityConnections: 'Connections Only',
    visibilityPublic: 'Public',
    rateFeedback: 'Rate & Feedback',
    openSettings: 'Open Settings',
    signOut: 'Sign Out',
    localModeNote: 'Local device profile — central OAuth & Supabase linking activate in the packaged Flutter build.',
    openDracoAccounts: 'Open DRACO Accounts',
    linkedHint: 'Not linked yet (independent local mode).',
  },
  purchase: {
    title: 'DRACO Theme Family',
    subtitle: 'Unlock the official ember-obsidian visual theme across Light and Dark modes.',
    price: '₹10 INR · One-time per product',
    benefitsTitle: 'Included with DRACO',
    benefit1: 'Custom ember-framed floating sections in both Light and Dark modes',
    benefit2: 'Classic theme stays permanently free with full calculator functionality',
    benefit3: 'Independent of appearance mode, layout dimensions, and saved history',
    activateLocal: 'Unlock Preview (Local)',
    cancel: 'Cancel',
    disclaimer: 'Production settlement occurs solely through the central CAGED_DRAGON Payment portal. This button previews the unlocked state locally.',
  },
  feedback: {
    title: 'Rate & Feedback',
    subtitle: 'Share suggestions or report an issue with Draco Calculator.',
    commentPlaceholder: 'Write your feedback or feature request',
    submit: 'Submit',
    later: 'Later',
    submitted: 'Thank you. Your feedback is saved locally.',
  },
  settings: {
    title: 'Settings',
    searchPlaceholder: 'Search settings (English or தமிழ்)',
    noMatches: 'No matching settings sections found.',
    themeFamilyLabel: 'Theme Family',
    appearanceModeLabel: 'Appearance Mode',
    languageLabel: 'Language & Region',
    storageTitle: 'Local Storage Usage',
    clearCache: 'Clear temporary cache',
    resetAppearance: 'Reset appearance',
    resetLayoutBtn: 'Reset layout',
    sections: [
      { id: 'account', en: 'Account', ta: 'கணக்கு', descEn: 'Switch, add, delegated workspaces, sign out', descTa: 'மாற்று, சேர், பணியிடங்கள், வெளியேறு' },
      { id: 'profile', en: 'Profile', ta: 'சுயவிவரம்', descEn: 'Avatar, username, bio, public preview, QR', descTa: 'படம், பயனர்பெயர், அறிமுகம், முன்னோட்டம்' },
      { id: 'appearance', en: 'Appearance', ta: 'தோற்றம்', descEn: 'Classic, DRACO, Light, Dark, Follow System', descTa: 'கிளாசிக், டிராகோ, வெளிச்சம், இருள், கணினி' },
      { id: 'personalization', en: 'Personalization', ta: 'தனிப்பயனாக்கம்', descEn: 'Density, navigation, toolbar preferences', descTa: 'அடர்த்தி, வழிசெலுத்தல், கருவிப்பட்டை' },
      { id: 'privacy', en: 'Privacy', ta: 'தனியுரிமை', descEn: 'Visibility, discovery, blocks', descTa: 'தெரிவுநிலை, கண்டறிதல், தடுப்பு' },
      { id: 'security', en: 'Security', ta: 'பாதுகாப்பு', descEn: 'Password, 2FA, biometrics, application lock', descTa: 'கடவுச்சொல், 2FA, செயலி பூட்டு' },
      { id: 'notifications', en: 'Notifications', ta: 'அறிவிப்புகள்', descEn: 'Categories, channels, previews, quiet hours', descTa: 'வகைகள், அமைதி நேரம்' },
      { id: 'storage', en: 'Storage', ta: 'சேமிப்பகம்', descEn: 'Cache, folders, files, downloads, components', descTa: 'தற்காலிக சேமிப்பு, கோப்புறைகள், பதிவிறக்கங்கள்' },
      { id: 'sync', en: 'Data & Sync', ta: 'தரவு மற்றும் ஒத்திசைவு', descEn: 'Wi-Fi, cellular limits, cloud sync', descTa: 'வை-பை, மொபைல் தரவு வரம்புகள்' },
      { id: 'permissions', en: 'Permissions', ta: 'அனுமதிகள்', descEn: 'Device permissions and consent', descTa: 'சாதன அனுமதிகள் மற்றும் ஒப்புதல்' },
      { id: 'language', en: 'Language & Region', ta: 'மொழி மற்றும் பகுதி', descEn: 'தமிழ், English, timezone, formats', descTa: 'தமிழ், ஆங்கிலம், நேர மண்டலம்' },
      { id: 'accessibility', en: 'Accessibility', ta: 'அணுகல்தன்மை', descEn: 'Text scaling, contrast, reduced motion', descTa: 'எழுத்து அளவு, மாறுபாடு, இயக்கம் குறைப்பு' },
      { id: 'performance', en: 'Performance', ta: 'செயல்திறன்', descEn: 'Battery, memory, network profiles', descTa: 'மின்கலம், நினைவகம், பிணையம்' },
      { id: 'purchases', en: 'Purchases', ta: 'கொள்முதல்கள்', descEn: 'Theme entitlement, transactions, restore', descTa: 'தீம் உரிமை, பரிவர்த்தனைகள்' },
      { id: 'connected', en: 'Connected Services', ta: 'இணைக்கப்பட்ட சேவைகள்', descEn: 'Integrations and authorized access', descTa: 'ஒருங்கிணைப்புகள் மற்றும் அணுகல்' },
      { id: 'backup', en: 'Backup & Recovery', ta: 'காப்புப்பிரதி மற்றும் மீட்டெடுப்பு', descEn: 'Export, versions, trash, restore', descTa: 'ஏற்றுமதி, குப்பைத்தொட்டி, மீட்டெடு' },
      { id: 'devices', en: 'Devices', ta: 'சாதனங்கள்', descEn: 'Active sessions and remote sign-out', descTa: 'செயலில் உள்ள அமர்வுகள்' },
      { id: 'updates', en: 'Updates', ta: 'புதுப்பிப்புகள்', descEn: 'Installed version, check, DRACO Store', descTa: 'நிறுவப்பட்ட பதிப்பு, புதுப்பிப்பு சோதனை' },
      { id: 'help', en: 'Help & Support', ta: 'உதவி மற்றும் ஆதரவு', descEn: 'Help, feedback, Customer Care', descTa: 'உதவி, கருத்து, வாடிக்கையாளர் சேவை' },
      { id: 'about', en: 'About', ta: 'செயலியைப் பற்றி', descEn: 'Version, official logo, identity, licenses', descTa: 'பதிப்பு, அதிகாரப்பூர்வ சின்னம், உரிமங்கள்' },
      { id: 'advanced', en: 'Advanced', ta: 'மேம்பட்ட அமைப்புகள்', descEn: 'Diagnostics, separate resets and recovery', descTa: 'மீட்டமைப்புகள் மற்றும் சோதனை' },
    ],
  },
};

const TA: TranslationBundle = {
  appName: 'டிராகோ கணிப்பான்',
  buyDracoTheme: 'DRACO தீம் வாங்கு',
  dracoActive: 'DRACO செயலில்',
  classicTheme: 'கிளாசிக்',
  dracoTheme: 'DRACO',
  lightMode: 'வெளிச்சம்',
  darkMode: 'இருள்',
  systemMode: 'கணினி இயல்புநிலை',
  english: 'English',
  tamil: 'தமிழ்',
  platforms: {
    home: 'முகப்பு',
    windows: 'விண்டோஸ்',
    android: 'ஆண்ட்ராய்டு',
    web: 'இணையம்',
    flutter: 'Flutter கோப்புகள்',
    settings: 'அமைப்புகள்',
    profile: 'சுயவிவரம்',
  },
  home: {
    welcomeSubtitle: 'விண்டோஸ், ஆண்ட்ராய்டு மற்றும் இணையத்திற்கு மூன்று தனித்தனி முகப்புகளுடன் இணைந்த ஒரே கணக்கீட்டு இயந்திரம்.',
    openCalculator: 'கணக்கீட்டைத் தொடங்கு',
    viewFlutterFiles: 'Flutter கோப்புகள்',
    platformsTitle: 'தளத்தைத் தேர்ந்தெடுக்கவும்',
    windowsDesc: 'சாதாரணம், அறிவியல், நிரலாளர் மற்றும் அலகு மாற்றி ஆகிய டெஸ்க்டாப் முறைகள்.',
    androidDesc: 'விரிவாக்கக்கூடிய அறிவியல் விசைகளுடன் தொலைபேசி மற்றும் டேப்லெட் தொடு வடிவமைப்பு.',
    webDesc: 'நேரடி சூத்திரப் பெட்டி, மாறிலிகள், அலகு மாற்றி மற்றும் CSV கணக்கீட்டுப் பட்டி.',
    launch: 'திற',
    quickCalcTitle: 'விரைவுக் கணக்கீடு',
    quickCalcPlaceholder: 'சூத்திரத்தைத் தட்டச்சு செய்க, உதா: 2 * sin(45) + 10',
    recentTitle: 'சமீபத்திய கணக்கீடுகள்',
    tryExample: 'எடுத்துக்காட்டுகள்',
    themeLabel: 'தீம்',
    languageLabel: 'மொழி',
    openSettings: 'அமைப்புகளைத் திற',
    downloadRelease: 'வெளியீட்டு ZIP பதிவிறக்கு',
    savedCount: 'சேமிக்கப்பட்டவை',
    memoryValue: 'நினைவகம்',
    angleMode: 'கோண அலகு',
  },
  layout: {
    expand: 'விரிவாக்கு',
    restore: 'மீட்டமை',
    resetLayout: 'அமைப்பை மீட்டமை',
    menu: 'பட்டியை மாற்று',
    tripleTapHint: 'தலைப்பை மூன்று முறை தட்டி பெரிதாக்கலாம்',
    focusedBanner: 'குவியப் பார்வை செயலில் — வெளியேற Esc அல்லது மீட்டமை அழுத்தவும்',
  },
  calc: {
    standard: 'சாதாரணம்',
    scientific: 'அறிவியல்',
    programmer: 'நிரலாளர்',
    converter: 'மாற்றி',
    history: 'வரலாறு',
    memory: 'நினைவகம்',
    result: 'முடிவு',
    preview: 'முன்னோட்டம்',
    evaluate: 'கணக்கிடு',
    reset: 'மீட்டமை',
    copy: 'நகலெடு',
    copied: 'நகலெடுக்கப்பட்டது',
    clearHistory: 'வரலாறை அழி',
    noHistory: 'கணக்கீடுகள் இல்லை. கணக்கிட்டவை இங்கே காட்டப்படும்.',
    memoryEmpty: 'நினைவகம் காலியாக உள்ளது. சேமிக்க MS அல்லது M+ பயன்படுத்தவும்.',
    constants: 'மாறிலிகள்',
    tape: 'பகிரப்பட்ட கணக்கீட்டுப் பட்டி',
    filterPlaceholder: 'கணக்கீடுகள் அல்லது முடிவுகளைத் தேடு',
    all: 'அனைத்தும்',
    from: 'இருந்து',
    to: 'வரை',
    swapUnits: 'அலகுகளை மாற்று',
    quickConverter: 'அலகு மாற்றி',
    formulaPlaceholder: 'உதா: 2 * sin(45) + sqrt(144)',
    savedEntries: 'சேமிக்கப்பட்டவை',
    calculate: 'கணக்கிடு',
    convert: 'மாற்று',
  },
  profile: {
    title: 'தயாரிப்பு சுயவிவரம்',
    displayName: 'காட்சிப் பெயர்',
    username: 'பயனர்பெயர்',
    email: 'உள்நுழைவு மின்னஞ்சல்',
    visibility: 'சுயவிவரத் தெரிவுநிலை',
    visibilityPrivate: 'தனிப்பட்டது',
    visibilityRegistered: 'பதிவுசெய்த பயனர்கள்',
    visibilityConnections: 'தொடர்புகள் மட்டும்',
    visibilityPublic: 'பொது',
    rateFeedback: 'மதிப்பீடு மற்றும் கருத்து',
    openSettings: 'அமைப்புகளைத் திற',
    signOut: 'வெளியேறு',
    localModeNote: 'உள்ளூர் சாதன சுயவிவரம் — மைய OAuth இணைப்பு தொகுக்கப்பட்ட Flutter செயலியில் செயல்படும்.',
    openDracoAccounts: 'DRACO கணக்குகளைத் திற',
    linkedHint: 'இணைக்கப்படவில்லை (சுயாதீன உள்ளூர் பயன்முறை).',
  },
  purchase: {
    title: 'DRACO தீம் தொகுப்பு',
    subtitle: 'வெளிச்சம் மற்றும் இருள் ஆகிய இரு முறைகளிலும் அதிகாரப்பூர்வ தீமைத் திறக்கவும்.',
    price: '₹10 INR · ஒருமுறை கொள்முதல்',
    benefitsTitle: 'DRACO-வில் உள்ளவை',
    benefit1: 'வெளிச்சம் மற்றும் இருள் முறைகளில் மிதக்கும் பிரிவுகளின் வடிவமைப்பு',
    benefit2: 'கிளாசிக் தீம் எப்போதும் இலவசமாக முழு வசதிகளுடன் இருக்கும்',
    benefit3: 'பயன்முறை, பிரிவு அளவுகள் மற்றும் வரலாற்றிலிருந்து சுயாதீனமானது',
    activateLocal: 'உள்ளூர் முன்னோட்டத்தைத் திற',
    cancel: 'ரத்து செய்',
    disclaimer: 'உண்மையான கட்டணம் CAGED_DRAGON Payment தளத்தின் வழியாக மட்டுமே நடைபெறும். இது உள்ளூர் முன்னோட்டமாக மட்டுமே செயல்படும்.',
  },
  feedback: {
    title: 'மதிப்பீடு மற்றும் கருத்து',
    subtitle: 'உங்கள் கருத்துகள் அல்லது பிழைகளைப் பகிரவும்.',
    commentPlaceholder: 'உங்கள் கருத்தை இங்கே எழுதவும்',
    submit: 'சமர்ப்பி',
    later: 'பின்னர் நினைவூட்டவும்',
    submitted: 'நன்றி. உங்கள் கருத்து உள்ளூரில் சேமிக்கப்பட்டது.',
  },
  settings: {
    title: 'அமைப்புகள்',
    searchPlaceholder: 'அமைப்புகளைத் தேடு (தமிழ் / English)',
    noMatches: 'பொருத்தமான அமைப்புகள் எதுவும் இல்லை.',
    themeFamilyLabel: 'தீம் குடும்பம்',
    appearanceModeLabel: 'தோற்றப் பயன்முறை',
    languageLabel: 'மொழி மற்றும் பகுதி',
    storageTitle: 'உள்ளூர் சேமிப்பகப் பயன்பாடு',
    clearCache: 'தற்காலிக சேமிப்பை அழி',
    resetAppearance: 'தோற்றத்தை மீட்டமை',
    resetLayoutBtn: 'அமைப்பை மீட்டமை',
    sections: EN.settings.sections,
  },
};

export function getTranslations(lang: ResolvedLanguage): TranslationBundle {
  return lang === 'ta' ? TA : EN;
}
