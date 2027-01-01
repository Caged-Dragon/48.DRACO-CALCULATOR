import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';
import 'backend/draco_backend.dart';
import 'backend/draco_prefs.dart';
import 'frontends/android/android_app.dart';
import 'frontends/web/web_app.dart';
import 'frontends/windows/windows_app.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  final backend = DracoBackend();
  final prefs = DracoPrefs();
  if (kIsWeb) {
    runApp(DracoWebApp(backend: backend, prefs: prefs));
    return;
  }
  if (defaultTargetPlatform == TargetPlatform.windows) {
    runApp(DracoWindowsApp(backend: backend, prefs: prefs));
    return;
  }
  runApp(DracoAndroidApp(backend: backend, prefs: prefs));
}
