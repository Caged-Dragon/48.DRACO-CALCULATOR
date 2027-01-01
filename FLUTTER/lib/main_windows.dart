import 'package:material_ui/material_ui.dart';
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
