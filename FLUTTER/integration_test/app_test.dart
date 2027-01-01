import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:draco_calculator/backend/draco_backend.dart';
import 'package:draco_calculator/backend/draco_prefs.dart';
import 'package:draco_calculator/frontends/android/android_app.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('end-to-end launch, calculation, and scientific toggle', (tester) async {
    final backend = DracoBackend();
    final prefs = DracoPrefs();
    await tester.pumpWidget(DracoAndroidApp(backend: backend, prefs: prefs));
    await tester.pumpAndSettle();

    await tester.tap(find.text('2'));
    await tester.tap(find.text('8'));
    await tester.tap(find.text('×'));
    await tester.tap(find.text('2'));
    await tester.tap(find.text('8'));
    await tester.tap(find.text('='));
    await tester.pumpAndSettle();

    expect(backend.result, '784');
    expect(backend.history.isNotEmpty, isTrue);

    await tester.tap(find.byTooltip('Expand scientific keypad'));
    await tester.pumpAndSettle();
    expect(find.text('sin'), findsOneWidget);
  });
}
