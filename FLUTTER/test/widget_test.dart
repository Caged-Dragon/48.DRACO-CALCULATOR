import 'package:flutter_test/flutter_test.dart';
import 'package:draco_calculator/backend/draco_backend.dart';
import 'package:draco_calculator/backend/draco_prefs.dart';
import 'package:draco_calculator/frontends/android/android_app.dart';

void main() {
  testWidgets('renders Classic Home and evaluates 7+8', (tester) async {
    final backend = DracoBackend();
    final prefs = DracoPrefs();
    await tester.pumpWidget(DracoAndroidApp(backend: backend, prefs: prefs));
    await tester.pumpAndSettle();

    await tester.tap(find.text('7'));
    await tester.pump();
    await tester.tap(find.text('+'));
    await tester.pump();
    await tester.tap(find.text('8'));
    await tester.pump();
    await tester.tap(find.text('='));
    await tester.pumpAndSettle();

    expect(backend.result, '15');
  });
}
