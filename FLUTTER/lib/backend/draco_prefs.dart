import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'draco_models.dart';

class DracoPrefs extends ChangeNotifier {
  static const _kThemeFamily = 'draco_pref_theme_family_v2';
  static const _kAppearance = 'draco_pref_appearance_v2';
  static const _kLanguage = 'draco_pref_language_v2';
  static const _kReducedMotion = 'draco_pref_reduced_motion_v2';
  static const _kTextScale = 'draco_pref_text_scale_v2';

  DracoThemeFamily themeFamily = DracoThemeFamily.classic;
  DracoAppearanceMode appearanceMode = DracoAppearanceMode.dark;
  DracoLanguage language = DracoLanguage.en;
  bool reducedMotion = false;
  double textScale = 1.0;

  DracoPrefs() {
    _hydrate();
  }

  Future<void> _hydrate() async {
    try {
      final sp = await SharedPreferences.getInstance();
      final tf = sp.getString(_kThemeFamily);
      final ap = sp.getString(_kAppearance);
      final lg = sp.getString(_kLanguage);
      if (tf != null) themeFamily = DracoThemeFamily.values.byName(tf);
      if (ap != null) appearanceMode = DracoAppearanceMode.values.byName(ap);
      if (lg != null) language = DracoLanguage.values.byName(lg);
      reducedMotion = sp.getBool(_kReducedMotion) ?? false;
      textScale = (sp.getDouble(_kTextScale) ?? 1.0).clamp(0.85, 1.35).toDouble();
      notifyListeners();
    } catch (_) {
      // Keep safe defaults
    }
  }

  Future<void> _persist() async {
    try {
      final sp = await SharedPreferences.getInstance();
      await sp.setString(_kThemeFamily, themeFamily.name);
      await sp.setString(_kAppearance, appearanceMode.name);
      await sp.setString(_kLanguage, language.name);
      await sp.setBool(_kReducedMotion, reducedMotion);
      await sp.setDouble(_kTextScale, textScale);
    } catch (_) {
      // Ignore persistence errors
    }
  }

  bool isTamil(BuildContext context) {
    if (language == DracoLanguage.ta) return true;
    if (language == DracoLanguage.en) return false;
    // MaterialApp declares only English locales, so ask the device instead.
    return View.of(context).platformDispatcher.locale.languageCode == 'ta';
  }

  ThemeMode get themeMode => switch (appearanceMode) {
        DracoAppearanceMode.light => ThemeMode.light,
        DracoAppearanceMode.dark => ThemeMode.dark,
        DracoAppearanceMode.system => ThemeMode.system,
      };

  void setThemeFamily(DracoThemeFamily next) {
    themeFamily = next;
    _persist();
    notifyListeners();
  }

  void setAppearanceMode(DracoAppearanceMode next) {
    appearanceMode = next;
    _persist();
    notifyListeners();
  }

  void setLanguage(DracoLanguage next) {
    language = next;
    _persist();
    notifyListeners();
  }

  void setReducedMotion(bool value) {
    reducedMotion = value;
    _persist();
    notifyListeners();
  }

  void setTextScale(double value) {
    textScale = value.clamp(0.85, 1.35).toDouble();
    _persist();
    notifyListeners();
  }

  void resetAppearance() {
    themeFamily = DracoThemeFamily.classic;
    appearanceMode = DracoAppearanceMode.dark;
    reducedMotion = false;
    textScale = 1.0;
    _persist();
    notifyListeners();
  }
}
