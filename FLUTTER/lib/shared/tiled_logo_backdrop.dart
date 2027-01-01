import 'dart:math' as math;
import 'package:material_ui/material_ui.dart';
import 'draco_theme.dart';

class TiledLogoBackdrop extends StatelessWidget {
  final Widget child;
  const TiledLogoBackdrop({super.key, required this.child});

  @override
  Widget build(BuildContext context) {
    final tokens = DracoTokens.of(context);
    return Stack(
      fit: StackFit.expand,
      children: [
        ColoredBox(color: tokens.backdropBase),
        RepaintBoundary(
          child: CustomPaint(
            painter: _EmblemTilePainter(color: tokens.backdropEmblem),
          ),
        ),
        child,
      ],
    );
  }
}

class _EmblemTilePainter extends CustomPainter {
  final Color color;
  const _EmblemTilePainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final stroke = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4;
    const step = 112.0;
    const radius = 22.0;

    for (var row = -1; row * step < size.height + step; row++) {
      final offsetX = row.isOdd ? step / 2 : 0.0;
      for (var col = -1; col * step < size.width + step; col++) {
        final cx = col * step + offsetX;
        final cy = row * step;
        canvas.save();
        canvas.translate(cx, cy);
        canvas.rotate(-math.pi / 9);
        final path = Path()
          ..moveTo(0, -radius)
          ..lineTo(radius * 0.85, -radius * 0.25)
          ..lineTo(radius * 0.45, radius * 0.85)
          ..lineTo(0, radius * 0.42)
          ..lineTo(-radius * 0.45, radius * 0.85)
          ..lineTo(-radius * 0.85, -radius * 0.25)
          ..close();
        canvas.drawPath(path, stroke);
        canvas.drawCircle(Offset.zero, 3.2, Paint()..color = color);
        canvas.restore();
      }
    }
  }

  @override
  bool shouldRepaint(covariant _EmblemTilePainter oldDelegate) => oldDelegate.color != color;
}
