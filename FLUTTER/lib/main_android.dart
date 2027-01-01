import 'package:flutter/material.dart';
import 'backend/draco_backend.dart';
import 'backend/draco_prefs.dart';
import 'frontends/android/android_app.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(
    DracoAndroidApp(
      backend: DracoBackend(),
      prefs: DracoPrefs(),
    ),
  );
}
