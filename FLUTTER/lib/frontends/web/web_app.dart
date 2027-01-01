import 'package:material_ui/material_ui.dart';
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
