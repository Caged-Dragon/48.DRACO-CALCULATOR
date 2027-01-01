import 'package:material_ui/material_ui.dart';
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
