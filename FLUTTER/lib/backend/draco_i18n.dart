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
}
