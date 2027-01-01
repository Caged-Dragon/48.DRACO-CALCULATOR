class DracoStrings {
  final bool isTamil;
  const DracoStrings(this.isTamil);

  String get appName => isTamil ? 'டிராகோ கணிப்பான்' : 'Draco Calculator';
  String get menu => isTamil ? 'பட்டியல்' : 'Menu';
  String get modes => isTamil ? 'கணிப்பான் முறைகள்' : 'Calculator Modes';
  String get expandSci => isTamil ? 'அறிவியல் விசைப்பலகை' : 'Expand scientific keypad';
  String get history => isTamil ? 'வரலாறு' : 'History';
  String get clear => isTamil ? 'அழி' : 'Clear';
  String get undo => isTamil ? 'மீட்டெடு' : 'Undo';
  String get copy => isTamil ? 'நகலெடு' : 'Copy';
  String get copied => isTamil ? 'நகலெடுக்கப்பட்டது' : 'Copied';
  String get memory => isTamil ? 'நினைவகம்' : 'Memory';
  String get settings => isTamil ? 'அமைப்புகள்' : 'Settings';
  String get filterHistory =>
      isTamil ? 'கணக்கீடு அல்லது முடிவைத் தேடு' : 'Filter expressions or results';
  String get noHistory => isTamil
      ? 'கணக்கீடுகள் இல்லை. = அழுத்தும்போது இங்கே சேமிக்கப்படும்.'
      : 'No calculations yet. Evaluated expressions appear here.';
  String get from => isTamil ? 'இருந்து' : 'From';
  String get to => isTamil ? 'வரை' : 'To';
  String get swap => isTamil ? 'மாற்று' : 'Swap';
  String get quick => isTamil ? 'விரைவு' : 'Quick';
  String get allUnits => isTamil ? 'அனைத்து அலகுகள்' : 'All Equivalent Units';
  String get graphingPlot => isTamil ? 'வரைபடம்' : 'Graphing Plot';
  String get equations => isTamil ? 'சமன்பாடுகள்' : 'Equations';
  String get add => isTamil ? 'சேர்' : 'Add';
  String get autoFitY => isTamil ? 'Y சீரமைப்பு' : 'Auto Fit Y';
  String get presets => isTamil ? 'எடுத்துக்காட்டுகள்' : 'Presets';
  String get expand => isTamil ? 'விரிவு' : 'Expand';
  String get restore => isTamil ? 'மீட்டமை' : 'Restore';
  String get resetLayout => isTamil ? 'அமைப்பை மீட்டமை' : 'Reset layout';
  String get appearance => isTamil ? 'தோற்றம்' : 'Appearance';
  String get classicTheme => isTamil ? 'கிளாசிக்' : 'Classic';
  String get dracoTheme => isTamil ? 'டிராகோ' : 'DRACO';
  String get light => isTamil ? 'வெளிச்சம்' : 'Light';
  String get dark => isTamil ? 'இருண்ட' : 'Dark';
  String get followSystem => isTamil ? 'கணினி' : 'System';
  String get language => isTamil ? 'மொழி' : 'Language';
  String get accessibility => isTamil ? 'அணுகல்தன்மை' : 'Accessibility';
  String get reducedMotion => isTamil ? 'குறைந்த அசைவு' : 'Reduced motion';
  String get performance => isTamil ? 'செயல்திறன்' : 'Performance';
  String get storage => isTamil ? 'சேமிப்பகம்' : 'Storage';
  String get clearCache => isTamil ? 'தற்காலிக வரலாறு அழி' : 'Clear local history';
  String get about => isTamil ? 'செயலியைப் பற்றி' : 'About';
  String get searchSettings => isTamil ? 'அமைப்புகளைத் தேடு...' : 'Search settings...';

  String get localOnly => isTamil ? 'இந்தச் சாதனத்தில் மட்டும்' : 'This device only';
  String get localPrivacy => isTamil
      ? 'கணக்கீடுகளும் அமைப்புகளும் இந்தச் சாதனத்திலேயே இருக்கும். எந்தக் கணக்கும், மேக ஒத்திசைவும், கண்காணிப்பும் இல்லை.'
      : 'Calculations and settings stay on this device. No account, cloud sync, or tracking.';
  String get estimatedStorage => isTamil ? 'உள்ளூர் தரவு மதிப்பீடு' : 'Estimated local data';
  String get storageLimit => isTamil ? '5 MB உள்ளூர் வரம்பு' : '5 MB local-data limit';
  String get historyRecords => isTamil ? 'வரலாற்றுப் பதிவுகள்' : 'History records';
  String get backup => isTamil ? 'காப்புப் பிரதி' : 'Copy backup';
  String get restoreBackup => isTamil ? 'காப்புப் பிரதியை மீட்டமை' : 'Restore backup';
  String get clearHistory => isTamil ? 'வரலாற்றை அழி' : 'Clear history';
  String get backupCopied => isTamil ? 'காப்புப் பிரதி நகலெடுக்கப்பட்டது' : 'Backup copied to clipboard';
  String get backupRestored => isTamil ? 'கணக்கீடுகள் மீட்டமைக்கப்பட்டன' : 'Calculations restored';
  String get backupPaste => isTamil ? 'காப்புப் பிரதியை இங்கே ஒட்டவும்' : 'Paste a Draco Calculator backup here';
  String get paste => isTamil ? 'ஒட்டு' : 'Paste';
  String get cancel => isTamil ? 'ரத்துசெய்' : 'Cancel';
  String get localStorageNote => isTamil
      ? 'வரலாறு அதிகபட்சம் 60 கணக்கீடுகளாக வரையறுக்கப்பட்டுள்ளது. சேமிப்பு மதிப்பு மதிப்பீடு மட்டுமே.'
      : 'History is capped at 60 calculations. The displayed size is an estimate, not the OS-reported app install size.';
  String get resetVisualSettings => isTamil ? 'தோற்றம் மற்றும் அணுகல்தன்மையை மீட்டமை' : 'Reset appearance & accessibility';
  String get resetVisualConfirm => isTamil
      ? 'தோற்றம், அசைவு மற்றும் எழுத்து அளவு இயல்புநிலைக்கு திரும்பும்.'
      : 'Theme, motion, and text-size preferences will return to their defaults.';
  String get settingsReset => isTamil ? 'அமைப்புகள் மீட்டமைக்கப்பட்டன' : 'Preferences reset';
  String get backupInvalid => isTamil ? 'இந்தக் காப்புப் பிரதியைப் படிக்க முடியவில்லை.' : 'This backup could not be read.';
  String get currencyDisclaimer => isTamil
      ? 'இணையமில்லா குறிப்பு விகிதங்கள். நேரடி சந்தை விகிதங்கள் அல்ல.'
      : 'Offline reference rates only. These are not live market rates.';
  String get referenceOnly => isTamil ? 'குறிப்பு மட்டும்' : 'Reference only';
}

