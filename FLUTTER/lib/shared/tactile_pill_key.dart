import 'dart:math' as math;
import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
import 'draco_theme.dart';

class _RippleWave {
  final Offset origin;
  final AnimationController controller;
  final Color color;

  _RippleWave({
    required this.origin,
    required this.controller,
    required this.color,
  });
}

class TactilePillKey extends StatefulWidget {
  final Widget child;
  final VoidCallback onPressed;
  final bool isEquals;
  final bool isHighlighted;
  final bool reducedMotion;
  final bool enableHaptics;
  final double height;
  final String? semanticLabel;

  const TactilePillKey({
    super.key,
    required this.child,
    required this.onPressed,
    this.isEquals = false,
    this.isHighlighted = false,
    this.reducedMotion = false,
    this.enableHaptics = false,
    this.height = 54,
    this.semanticLabel,
  });

  @override
  State<TactilePillKey> createState() => _TactilePillKeyState();
}

class _TactilePillKeyState extends State<TactilePillKey> with TickerProviderStateMixin {
  late final AnimationController _bounceCtrl;
  late final Animation<double> _scaleAnim;
  final List<_RippleWave> _ripples = [];
  bool _pressed = false;
  bool _hovered = false;

  @override
  void initState() {
    super.initState();
    _bounceCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 380),
    );
    _scaleAnim = TweenSequence<double>([
      TweenSequenceItem(tween: Tween(begin: 1.0, end: 0.90).chain(CurveTween(curve: Curves.easeOut)), weight: 18),
      TweenSequenceItem(tween: Tween(begin: 0.90, end: 1.065).chain(CurveTween(curve: Curves.easeOutCubic)), weight: 28),
      TweenSequenceItem(tween: Tween(begin: 1.065, end: 0.985).chain(CurveTween(curve: Curves.easeInOut)), weight: 22),
      TweenSequenceItem(tween: Tween(begin: 0.985, end: 1.012).chain(CurveTween(curve: Curves.easeInOut)), weight: 18),
      TweenSequenceItem(tween: Tween(begin: 1.012, end: 1.0).chain(CurveTween(curve: Curves.easeOut)), weight: 14),
    ]).animate(_bounceCtrl);
  }

  @override
  void dispose() {
    _bounceCtrl.dispose();
    for (final r in _ripples) {
      r.controller.dispose();
    }
    super.dispose();
  }

  void _spawnRipple(Offset localPos, Color color) {
    if (widget.reducedMotion) return;
    final ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 460),
    );
    final wave = _RippleWave(origin: localPos, controller: ctrl, color: color);
    setState(() => _ripples.add(wave));
    ctrl.addStatusListener((status) {
      if (status == AnimationStatus.completed && mounted) {
        setState(() => _ripples.remove(wave));
        ctrl.dispose();
      }
    });
    ctrl.forward();
  }

  void _handleDown(TapDownDetails details, Color rippleColor) {
    setState(() => _pressed = true);
    _spawnRipple(details.localPosition, rippleColor);
    if (widget.enableHaptics) {
      HapticFeedback.lightImpact();
    }
  }

  void _handleUp() {
    setState(() => _pressed = false);
    if (!widget.reducedMotion) {
      _bounceCtrl.forward(from: 0);
    }
    widget.onPressed();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = DracoTokens.of(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final rippleColor = widget.isEquals
        ? const Color(0x99FFFFFF)
        : (isDark ? const Color(0x47FFFFFF) : tokens.brand.withValues(alpha: 0.28));

    final gradient = widget.isEquals
        ? LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [tokens.brandHover, tokens.brand],
          )
        : LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              _hovered ? Color.lerp(tokens.keyTop, tokens.brandSoft, 0.25)! : tokens.keyTop,
              tokens.keyBottom,
            ],
          );

    return Semantics(
      button: true,
      label: widget.semanticLabel,
      child: MouseRegion(
        onEnter: (_) => setState(() => _hovered = true),
        onExit: (_) => setState(() => _hovered = false),
        child: GestureDetector(
          onTapDown: (d) => _handleDown(d, rippleColor),
          onTapUp: (_) => _handleUp(),
          onTapCancel: () => setState(() => _pressed = false),
          child: AnimatedBuilder(
            animation: _bounceCtrl,
            builder: (context, child) {
              final s = _pressed ? 0.93 : _scaleAnim.value;
              return Transform.scale(scale: s, child: child);
            },
            child: Container(
              height: widget.height,
              decoration: BoxDecoration(
                gradient: gradient,
                borderRadius: BorderRadius.circular(999),
                border: Border.all(
                  color: widget.isEquals
                      ? const Color(0x55FFFFFF)
                      : (widget.isHighlighted ? tokens.brand.withValues(alpha: 0.65) : tokens.keyBorder),
                ),
                boxShadow: [
                  BoxShadow(
                    color: widget.isEquals
                        ? tokens.brand.withValues(alpha: isDark ? 0.35 : 0.28)
                        : const Color(0x2E000000),
                    blurRadius: _pressed ? 4 : 12,
                    offset: Offset(0, _pressed ? 2 : 5),
                  ),
                ],
              ),
              clipBehavior: Clip.antiAlias,
              child: CustomPaint(
                painter: _MultiRipplePainter(ripples: _ripples),
                child: Center(
                  child: DefaultTextStyle(
                    style: TextStyle(
                      color: widget.isEquals
                          ? Colors.white
                          : (widget.isHighlighted ? tokens.brand : tokens.keyText),
                      fontSize: 18,
                      fontWeight: FontWeight.w600,
                      letterSpacing: 0.2,
                    ),
                    child: widget.child,
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _MultiRipplePainter extends CustomPainter {
  final List<_RippleWave> ripples;
  _MultiRipplePainter({required this.ripples})
      : super(repaint: Listenable.merge(ripples.map((r) => r.controller).toList()));

  @override
  void paint(Canvas canvas, Size size) {
    final maxR = math.sqrt(size.width * size.width + size.height * size.height) * 0.95;
    for (final wave in ripples) {
      final t = Curves.easeOutCubic.transform(wave.controller.value);
      final opacity = (1.0 - wave.controller.value).clamp(0.0, 1.0).toDouble();
      final effectiveOpacity = (wave.color.a * opacity).clamp(0.0, 1.0).toDouble();
      final paint = Paint()
        ..color = wave.color.withValues(alpha: effectiveOpacity)
        ..style = PaintingStyle.fill;
      canvas.drawCircle(wave.origin, maxR * t, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _MultiRipplePainter oldDelegate) => true;
}
