import 'package:material_ui/material_ui.dart';
import 'draco_theme.dart';

/// Faint, repeating official logo behind every screen.
class TiledLogoBackdrop extends StatelessWidget {
  final Widget child;
  const TiledLogoBackdrop({super.key, required this.child});

  @override
  Widget build(BuildContext context) {
    final tokens = DracoTokens.of(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: tokens.backdropBase,
        image: DecorationImage(
          image: const AssetImage('ASSETS/LOGO_TILE.png'),
          repeat: ImageRepeat.repeat,
          scale: 3,
          opacity: isDark ? 0.10 : 0.08,
        ),
      ),
      child: child,
    );
  }
}
