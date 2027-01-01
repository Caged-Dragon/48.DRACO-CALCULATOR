import type { BlueprintFile } from '../blueprintFiles';

export const PLATFORM_FILES: BlueprintFile[] = [
  {
    path: 'FLUTTER/lib/main_android.dart',
    group: 'android',
    language: 'dart',
    description: 'Isolated Android mobile entrypoint.',
    content: `import 'package:flutter/material.dart';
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
`,
  },
  {
    path: 'FLUTTER/lib/frontends/android/android_app.dart',
    group: 'android',
    language: 'dart',
    description: 'Isolated Android Material 3 frontend (zero imports from Windows or Web frontends).',
    content: `import 'package:flutter/material.dart';
import '../../backend/draco_backend.dart';
import '../../backend/draco_models.dart';
import '../../backend/draco_prefs.dart';
import '../../shared/draco_shell.dart';
import '../../shared/draco_theme.dart';

/// Isolated Android UI. Zero imports from Windows or Web frontends.
class DracoAndroidApp extends StatelessWidget {
  final DracoBackend backend;
  final DracoPrefs prefs;

  const DracoAndroidApp({
    super.key,
    required this.backend,
    required this.prefs,
  });

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: prefs,
      builder: (context, _) {
        return MaterialApp(
          title: 'Draco Calculator',
          debugShowCheckedModeBanner: false,
          themeMode: prefs.themeMode,
          theme: buildDracoTheme(prefs.themeFamily, Brightness.light),
          darkTheme: buildDracoTheme(prefs.themeFamily, Brightness.dark),
          home: DracoShell(
            backend: backend,
            prefs: prefs,
            platform: DracoPlatform.android,
            enableHaptics: true,
            enableDesktopShortcuts: false,
          ),
        );
      },
    );
  }
}
`,
  },
  {
    path: 'FLUTTER/lib/main_windows.dart',
    group: 'windows',
    language: 'dart',
    description: 'Isolated Windows desktop entrypoint.',
    content: `import 'package:flutter/material.dart';
import 'backend/draco_backend.dart';
import 'backend/draco_prefs.dart';
import 'frontends/windows/windows_app.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(
    DracoWindowsApp(
      backend: DracoBackend(),
      prefs: DracoPrefs(),
    ),
  );
}
`,
  },
  {
    path: 'FLUTTER/lib/frontends/windows/windows_app.dart',
    group: 'windows',
    language: 'dart',
    description: 'Isolated Windows desktop frontend with keyboard shortcuts (zero imports from Android or Web frontends).',
    content: `import 'package:flutter/material.dart';
import '../../backend/draco_backend.dart';
import '../../backend/draco_models.dart';
import '../../backend/draco_prefs.dart';
import '../../shared/draco_shell.dart';
import '../../shared/draco_theme.dart';

/// Isolated Windows UI. Zero imports from Android or Web frontends.
class DracoWindowsApp extends StatelessWidget {
  final DracoBackend backend;
  final DracoPrefs prefs;

  const DracoWindowsApp({
    super.key,
    required this.backend,
    required this.prefs,
  });

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: prefs,
      builder: (context, _) {
        return MaterialApp(
          title: 'Draco Calculator',
          debugShowCheckedModeBanner: false,
          themeMode: prefs.themeMode,
          theme: buildDracoTheme(prefs.themeFamily, Brightness.light),
          darkTheme: buildDracoTheme(prefs.themeFamily, Brightness.dark),
          home: DracoShell(
            backend: backend,
            prefs: prefs,
            platform: DracoPlatform.windows,
            enableHaptics: false,
            enableDesktopShortcuts: true,
          ),
        );
      },
    );
  }
}
`,
  },
  {
    path: 'FLUTTER/lib/main_web.dart',
    group: 'web',
    language: 'dart',
    description: 'Isolated Web entrypoint.',
    content: `import 'package:flutter/material.dart';
import 'backend/draco_backend.dart';
import 'backend/draco_prefs.dart';
import 'frontends/web/web_app.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(
    DracoWebApp(
      backend: DracoBackend(),
      prefs: DracoPrefs(),
    ),
  );
}
`,
  },
  {
    path: 'FLUTTER/lib/frontends/web/web_app.dart',
    group: 'web',
    language: 'dart',
    description: 'Isolated Web browser frontend (zero imports from Windows or Android frontends).',
    content: `import 'package:flutter/material.dart';
import '../../backend/draco_backend.dart';
import '../../backend/draco_models.dart';
import '../../backend/draco_prefs.dart';
import '../../shared/draco_shell.dart';
import '../../shared/draco_theme.dart';

/// Isolated Web UI. Zero imports from Windows or Android frontends.
class DracoWebApp extends StatelessWidget {
  final DracoBackend backend;
  final DracoPrefs prefs;

  const DracoWebApp({
    super.key,
    required this.backend,
    required this.prefs,
  });

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: prefs,
      builder: (context, _) {
        return MaterialApp(
          title: 'Draco Calculator',
          debugShowCheckedModeBanner: false,
          themeMode: prefs.themeMode,
          theme: buildDracoTheme(prefs.themeFamily, Brightness.light),
          darkTheme: buildDracoTheme(prefs.themeFamily, Brightness.dark),
          home: DracoShell(
            backend: backend,
            prefs: prefs,
            platform: DracoPlatform.web,
            enableHaptics: false,
            enableDesktopShortcuts: true,
          ),
        );
      },
    );
  }
}
`,
  },
];
