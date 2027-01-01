import type { BlueprintFile } from '../blueprintFiles';

export const SHARED_UI_FILES: BlueprintFile[] = [
  {
    path: 'FLUTTER/lib/shared/draco_theme.dart',
    group: 'shared',
    language: 'dart',
    description: 'Independent Classic and DRACO theme families in Light and Dark modes (ThemeExtension tokens).',
    content: `import 'package:flutter/material.dart';
import '../backend/draco_models.dart';

class DracoTokens extends ThemeExtension<DracoTokens> {
  final Color surface;
  final Color surfaceElevated;
  final Color surfaceBorder;
  final Color backdropBase;
  final Color backdropEmblem;
  final Color brand;
  final Color brandHover;
  final Color brandSoft;
  final Color keyTop;
  final Color keyBottom;
  final Color keyBorder;
  final Color keyText;
  final Color keyMutedText;
  final Color textPrimary;
  final Color textMuted;
  final Color dangerBg;
  final Color dangerBorder;
  final Color dangerText;

  const DracoTokens({
    required this.surface,
    required this.surfaceElevated,
    required this.surfaceBorder,
    required this.backdropBase,
    required this.backdropEmblem,
    required this.brand,
    required this.brandHover,
    required this.brandSoft,
    required this.keyTop,
    required this.keyBottom,
    required this.keyBorder,
    required this.keyText,
    required this.keyMutedText,
    required this.textPrimary,
    required this.textMuted,
    required this.dangerBg,
    required this.dangerBorder,
    required this.dangerText,
  });

  static DracoTokens of(BuildContext context) =>
      Theme.of(context).extension<DracoTokens>() ?? buildTokens(DracoThemeFamily.classic, Brightness.dark);

  @override
  DracoTokens copyWith({
    Color? surface,
    Color? surfaceElevated,
    Color? surfaceBorder,
    Color? backdropBase,
    Color? backdropEmblem,
    Color? brand,
    Color? brandHover,
    Color? brandSoft,
    Color? keyTop,
    Color? keyBottom,
    Color? keyBorder,
    Color? keyText,
    Color? keyMutedText,
    Color? textPrimary,
    Color? textMuted,
    Color? dangerBg,
    Color? dangerBorder,
    Color? dangerText,
  }) =>
      DracoTokens(
        surface: surface ?? this.surface,
        surfaceElevated: surfaceElevated ?? this.surfaceElevated,
        surfaceBorder: surfaceBorder ?? this.surfaceBorder,
        backdropBase: backdropBase ?? this.backdropBase,
        backdropEmblem: backdropEmblem ?? this.backdropEmblem,
        brand: brand ?? this.brand,
        brandHover: brandHover ?? this.brandHover,
        brandSoft: brandSoft ?? this.brandSoft,
        keyTop: keyTop ?? this.keyTop,
        keyBottom: keyBottom ?? this.keyBottom,
        keyBorder: keyBorder ?? this.keyBorder,
        keyText: keyText ?? this.keyText,
        keyMutedText: keyMutedText ?? this.keyMutedText,
        textPrimary: textPrimary ?? this.textPrimary,
        textMuted: textMuted ?? this.textMuted,
        dangerBg: dangerBg ?? this.dangerBg,
        dangerBorder: dangerBorder ?? this.dangerBorder,
        dangerText: dangerText ?? this.dangerText,
      );

  @override
  DracoTokens lerp(ThemeExtension<DracoTokens>? other, double t) {
    if (other is! DracoTokens) return this;
    return DracoTokens(
      surface: Color.lerp(surface, other.surface, t)!,
      surfaceElevated: Color.lerp(surfaceElevated, other.surfaceElevated, t)!,
      surfaceBorder: Color.lerp(surfaceBorder, other.surfaceBorder, t)!,
      backdropBase: Color.lerp(backdropBase, other.backdropBase, t)!,
      backdropEmblem: Color.lerp(backdropEmblem, other.backdropEmblem, t)!,
      brand: Color.lerp(brand, other.brand, t)!,
      brandHover: Color.lerp(brandHover, other.brandHover, t)!,
      brandSoft: Color.lerp(brandSoft, other.brandSoft, t)!,
      keyTop: Color.lerp(keyTop, other.keyTop, t)!,
      keyBottom: Color.lerp(keyBottom, other.keyBottom, t)!,
      keyBorder: Color.lerp(keyBorder, other.keyBorder, t)!,
      keyText: Color.lerp(keyText, other.keyText, t)!,
      keyMutedText: Color.lerp(keyMutedText, other.keyMutedText, t)!,
      textPrimary: Color.lerp(textPrimary, other.textPrimary, t)!,
      textMuted: Color.lerp(textMuted, other.textMuted, t)!,
      dangerBg: Color.lerp(dangerBg, other.dangerBg, t)!,
      dangerBorder: Color.lerp(dangerBorder, other.dangerBorder, t)!,
      dangerText: Color.lerp(dangerText, other.dangerText, t)!,
    );
  }
}

DracoTokens buildTokens(DracoThemeFamily family, Brightness brightness) {
  final isDark = brightness == Brightness.dark;
  final isDraco = family == DracoThemeFamily.draco;

  if (isDark) {
    return DracoTokens(
      surface: isDraco ? const Color(0xEB181210) : const Color(0xEB14171D),
      surfaceElevated: isDraco ? const Color(0xFF231915) : const Color(0xFF1D2129),
      surfaceBorder: isDraco ? const Color(0x40FB923C) : const Color(0x24FFFFFF),
      backdropBase: isDraco ? const Color(0xFF0D0A09) : const Color(0xFF0D1117),
      backdropEmblem: isDraco ? const Color(0x18F97316) : const Color(0x10FFFFFF),
      brand: isDraco ? const Color(0xFFF97316) : const Color(0xFFEA580C),
      brandHover: isDraco ? const Color(0xFFFB923C) : const Color(0xFFC2410C),
      brandSoft: const Color(0x2BF97316),
      keyTop: isDraco ? const Color(0xFF332620) : const Color(0xFF2A2E35),
      keyBottom: isDraco ? const Color(0xFF1D1512) : const Color(0xFF1A1D22),
      keyBorder: isDraco ? const Color(0x38FDBA74) : const Color(0x22FFFFFF),
      keyText: const Color(0xFFF8FAFC),
      keyMutedText: const Color(0xFFCBD5E1),
      textPrimary: const Color(0xFFF8FAFC),
      textMuted: const Color(0xFF94A3B8),
      dangerBg: const Color(0x2EE11D48),
      dangerBorder: const Color(0x66FB7185),
      dangerText: const Color(0xFFFECDD3),
    );
  }

  return DracoTokens(
    surface: isDraco ? const Color(0xF0FFFBF7) : const Color(0xF0FFFFFF),
    surfaceElevated: isDraco ? const Color(0xFFFFF4EA) : const Color(0xFFF4F6FA),
    surfaceBorder: isDraco ? const Color(0x38EA580C) : const Color(0x1F0F172A),
    backdropBase: isDraco ? const Color(0xFFF7EFE6) : const Color(0xFFEEF2F6),
    backdropEmblem: isDraco ? const Color(0x16C2410C) : const Color(0x0D0F172A),
    brand: isDraco ? const Color(0xFFC2410C) : const Color(0xFFEA580C),
    brandHover: const Color(0xFF9A3412),
    brandSoft: const Color(0x1FC2410C),
    keyTop: isDraco ? const Color(0xFFFFFFFF) : const Color(0xFFFFFFFF),
    keyBottom: isDraco ? const Color(0xFFF3E4D5) : const Color(0xFFE7ECF3),
    keyBorder: isDraco ? const Color(0x2EC2410C) : const Color(0x1C0F172A),
    keyText: const Color(0xFF0F172A),
    keyMutedText: const Color(0xFF475569),
    textPrimary: const Color(0xFF0F172A),
    textMuted: const Color(0xFF64748B),
    dangerBg: const Color(0x1AE11D48),
    dangerBorder: const Color(0x4DE11D48),
    dangerText: const Color(0xFF9F1239),
  );
}

ThemeData buildDracoTheme(DracoThemeFamily family, Brightness brightness) {
  final tokens = buildTokens(family, brightness);
  final scheme = ColorScheme.fromSeed(
    seedColor: tokens.brand,
    brightness: brightness,
  ).copyWith(
    primary: tokens.brand,
    surface: tokens.surface,
  );
  return ThemeData(
    useMaterial3: true,
    brightness: brightness,
    colorScheme: scheme,
    scaffoldBackgroundColor: tokens.backdropBase,
    extensions: [tokens],
  );
}
`,
  },
  {
    path: 'FLUTTER/lib/shared/tiled_logo_backdrop.dart',
    group: 'shared',
    language: 'dart',
    description: 'Fixed viewport tiled geometric Draco emblem backdrop (Condition 10).',
    content: `import 'dart:math' as math;
import 'package:flutter/material.dart';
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
`,
  },
  {
    path: 'FLUTTER/lib/shared/floating_section.dart',
    group: 'shared',
    language: 'dart',
    description: 'Rounded floating section card with triple-tap maximize/restore focus mode (Condition 10 & 11).',
    content: `import 'package:flutter/material.dart';
import 'draco_theme.dart';

class FloatingSection extends StatefulWidget {
  final String id;
  final String title;
  final String? subtitle;
  final bool isFocused;
  final ValueChanged<String>? onToggleFocus;
  final Widget? headerActions;
  final EdgeInsetsGeometry bodyPadding;
  final Widget child;
  final String expandTooltip;
  final String restoreTooltip;

  const FloatingSection({
    super.key,
    required this.id,
    required this.title,
    this.subtitle,
    this.isFocused = false,
    this.onToggleFocus,
    this.headerActions,
    this.bodyPadding = const EdgeInsets.all(14),
    required this.child,
    this.expandTooltip = 'Expand',
    this.restoreTooltip = 'Restore',
  });

  @override
  State<FloatingSection> createState() => _FloatingSectionState();
}

class _FloatingSectionState extends State<FloatingSection> {
  final List<DateTime> _tapTimes = [];

  void _handleHeaderTap() {
    if (widget.onToggleFocus == null) return;
    final now = DateTime.now();
    _tapTimes.removeWhere((t) => now.difference(t).inMilliseconds > 520);
    _tapTimes.add(now);
    if (_tapTimes.length >= 3) {
      _tapTimes.clear();
      widget.onToggleFocus!(widget.id);
    }
  }

  @override
  Widget build(BuildContext context) {
    final tokens = DracoTokens.of(context);
    return AnimatedContainer(
      duration: const Duration(milliseconds: 220),
      curve: Curves.easeOutCubic,
      decoration: BoxDecoration(
        color: tokens.surface,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: tokens.surfaceBorder),
        boxShadow: const [
          BoxShadow(
            color: Color(0x1F000000),
            blurRadius: 18,
            offset: Offset(0, 8),
          ),
        ],
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          GestureDetector(
            onTap: _handleHeaderTap,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              decoration: BoxDecoration(
                border: Border(bottom: BorderSide(color: tokens.surfaceBorder)),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          widget.title,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            color: tokens.textPrimary,
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        if (widget.subtitle != null && widget.subtitle!.isNotEmpty)
                          Text(
                            widget.subtitle!,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              color: tokens.textMuted,
                              fontSize: 11,
                            ),
                          ),
                      ],
                    ),
                  ),
                  if (widget.headerActions != null) widget.headerActions!,
                  if (widget.onToggleFocus != null)
                    IconButton(
                      visualDensity: VisualDensity.compact,
                      tooltip: widget.isFocused ? widget.restoreTooltip : widget.expandTooltip,
                      onPressed: () => widget.onToggleFocus!(widget.id),
                      icon: Icon(
                        widget.isFocused ? Icons.close_fullscreen_rounded : Icons.open_in_full_rounded,
                        size: 16,
                        color: tokens.textMuted,
                      ),
                    ),
                ],
              ),
            ),
          ),
          Expanded(
            child: Padding(
              padding: widget.bodyPadding,
              child: widget.child,
            ),
          ),
        ],
      ),
    );
  }
}
`,
  },
  {
    path: 'FLUTTER/lib/shared/tactile_pill_key.dart',
    group: 'shared',
    language: 'dart',
    description: 'Physical floating pill key with pointer-origin ripple waves and spring-overshoot bounce.',
    content: `import 'dart:math' as math;
import 'package:flutter/material.dart';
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
        : (isDark ? const Color(0x47FFFFFF) : tokens.brand.withOpacity(0.28));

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
                      : (widget.isHighlighted ? tokens.brand.withOpacity(0.65) : tokens.keyBorder),
                ),
                boxShadow: [
                  BoxShadow(
                    color: widget.isEquals
                        ? tokens.brand.withOpacity(isDark ? 0.35 : 0.28)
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
      final opacity = (1.0 - wave.controller.value).clamp(0.0, 1.0);
      final paint = Paint()
        ..color = wave.color.withOpacity(wave.color.opacity * opacity)
        ..style = PaintingStyle.fill;
      canvas.drawCircle(wave.origin, maxR * t, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _MultiRipplePainter oldDelegate) => true;
}
`,
  },
  {
    path: 'FLUTTER/lib/shared/classic_home_view.dart',
    group: 'shared',
    language: 'dart',
    description: 'Frameless Classic Home calculator with wavy error highlights, bilingual diagnostic card, and 4x5/5x7 keypad.',
    content: `import 'package:flutter/material.dart';
import '../backend/draco_backend.dart';
import '../backend/draco_models.dart';
import 'draco_theme.dart';
import 'tactile_pill_key.dart';

class ClassicHomeView extends StatefulWidget {
  final DracoBackend backend;
  final DracoPlatform platform;
  final bool sciOpen;
  final bool showMemory;
  final bool isTamil;
  final bool reducedMotion;
  final bool enableHaptics;

  const ClassicHomeView({
    super.key,
    required this.backend,
    required this.platform,
    required this.sciOpen,
    required this.showMemory,
    required this.isTamil,
    required this.reducedMotion,
    required this.enableHaptics,
  });

  @override
  State<ClassicHomeView> createState() => _ClassicHomeViewState();
}

class _ClassicHomeViewState extends State<ClassicHomeView> {
  bool _inv = false;

  void _tap(String token) {
    widget.backend.appendToken(token);
  }

  List<InlineSpan> _buildHighlightedExpression(String text, int? errPos, DracoTokens tokens) {
    final baseStyle = TextStyle(
      color: tokens.textPrimary,
      fontSize: 40,
      fontWeight: FontWeight.w700,
      letterSpacing: -0.8,
    );
    if (errPos == null || errPos < 0 || errPos >= text.length) {
      return [TextSpan(text: text, style: baseStyle)];
    }
    return [
      if (errPos > 0) TextSpan(text: text.substring(0, errPos), style: baseStyle),
      TextSpan(
        text: text[errPos],
        style: baseStyle.copyWith(
          color: Colors.redAccent,
          decoration: TextDecoration.underline,
          decorationStyle: TextDecorationStyle.wavy,
          decorationColor: Colors.redAccent,
          decorationThickness: 2.2,
        ),
      ),
      if (errPos + 1 < text.length) TextSpan(text: text.substring(errPos + 1), style: baseStyle),
    ];
  }

  @override
  Widget build(BuildContext context) {
    final tokens = DracoTokens.of(context);
    final b = widget.backend;
    final hasInput = b.expression.isNotEmpty;
    final primaryText = hasInput ? b.expression : b.result;
    final diag = b.errorDetail;

    return LayoutBuilder(
      builder: (context, constraints) {
        final compact = constraints.maxHeight < 480;
        final keyH = widget.sciOpen ? (compact ? 38.0 : 48.0) : (compact ? 44.0 : 58.0);
        final gap = compact ? 6.0 : 9.0;

        return Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 460),
            child: Padding(
              padding: EdgeInsets.symmetric(horizontal: 12, vertical: compact ? 4 : 10),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.end,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Memory row (optional)
                  AnimatedSize(
                    duration: const Duration(milliseconds: 220),
                    curve: Curves.easeOutCubic,
                    child: widget.showMemory
                        ? Padding(
                            padding: const EdgeInsets.only(bottom: 8),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.end,
                              children: [
                                _memBtn('MC', b.memoryClear, b.hasMemory, tokens),
                                _memBtn('MR', b.memoryRecall, b.hasMemory, tokens),
                                _memBtn('M+', b.memoryAdd, true, tokens),
                                _memBtn('M−', b.memorySubtract, true, tokens),
                                _memBtn('MS', b.memoryStore, true, tokens),
                              ],
                            ),
                          )
                        : const SizedBox.shrink(),
                  ),

                  // Frameless Expression & Result Display
                  Flexible(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.end,
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        if (hasInput && b.justEvaluated)
                          Padding(
                            padding: const EdgeInsets.only(bottom: 2),
                            child: Text(
                              '\${b.expression} =',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(color: tokens.textMuted, fontSize: 15),
                            ),
                          ),
                        FittedBox(
                          fit: BoxFit.scaleDown,
                          alignment: Alignment.centerRight,
                          child: RichText(
                            textAlign: TextAlign.right,
                            text: TextSpan(
                              children: _buildHighlightedExpression(
                                primaryText,
                                b.justEvaluated ? null : diag?.position,
                                tokens,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(height: 2),
                        SizedBox(
                          height: 28,
                          child: Align(
                            alignment: Alignment.centerRight,
                            child: b.livePreview.isNotEmpty && !b.justEvaluated
                                ? Text(
                                    b.livePreview,
                                    style: TextStyle(
                                      color: tokens.textMuted,
                                      fontSize: 21,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  )
                                : (b.justEvaluated
                                    ? Text(
                                        b.result,
                                        style: TextStyle(
                                          color: tokens.brand,
                                          fontSize: 22,
                                          fontWeight: FontWeight.w700,
                                        ),
                                      )
                                    : const SizedBox.shrink()),
                          ),
                        ),
                      ],
                    ),
                  ),

                  // Animated Expression Error Diagnostic Banner
                  AnimatedSwitcher(
                    duration: const Duration(milliseconds: 200),
                    child: diag == null
                        ? const SizedBox.shrink()
                        : Container(
                            key: ValueKey(diag.code),
                            margin: const EdgeInsets.only(bottom: 8, top: 4),
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: tokens.dangerBg,
                              borderRadius: BorderRadius.circular(14),
                              border: Border.all(color: tokens.dangerBorder),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Row(
                                  children: [
                                    Icon(Icons.error_outline_rounded, size: 16, color: tokens.dangerText),
                                    const SizedBox(width: 6),
                                    Expanded(
                                      child: Text(
                                        widget.isTamil ? diag.titleTa : diag.title,
                                        style: TextStyle(
                                          color: tokens.dangerText,
                                          fontSize: 12.5,
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
                                    ),
                                    IconButton(
                                      visualDensity: VisualDensity.compact,
                                      padding: EdgeInsets.zero,
                                      constraints: const BoxConstraints(),
                                      onPressed: b.dismissError,
                                      icon: Icon(Icons.close, size: 15, color: tokens.dangerText),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 3),
                                Text(
                                  widget.isTamil ? diag.reasonTa : diag.reason,
                                  style: TextStyle(color: tokens.dangerText.withOpacity(0.92), fontSize: 11.5),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  widget.isTamil ? diag.suggestionTa : diag.suggestion,
                                  style: TextStyle(color: tokens.dangerText.withOpacity(0.85), fontSize: 11),
                                ),
                                if (diag.suggestedExpression != null) ...[
                                  const SizedBox(height: 6),
                                  FilledButton.tonalIcon(
                                    style: FilledButton.styleFrom(
                                      visualDensity: VisualDensity.compact,
                                      backgroundColor: tokens.brand,
                                      foregroundColor: Colors.white,
                                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                    ),
                                    onPressed: () => b.applySuggestedFix(
                                      diag.suggestedExpression!,
                                      origin: widget.platform,
                                      mode: widget.sciOpen ? DracoCalcMode.scientific : DracoCalcMode.standard,
                                    ),
                                    icon: const Icon(Icons.auto_fix_high_rounded, size: 14),
                                    label: Text(
                                      widget.isTamil
                                          ? (diag.fixLabelTa ?? 'திருத்து')
                                          : (diag.fixLabel ?? 'Apply fix'),
                                      style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600),
                                    ),
                                  ),
                                ],
                              ],
                            ),
                          ),
                  ),

                  const SizedBox(height: 6),

                  // Keypad (Smooth 4x5 <-> 5x7 switch)
                  AnimatedSize(
                    duration: const Duration(milliseconds: 240),
                    curve: Curves.easeOutCubic,
                    child: widget.sciOpen
                        ? _buildSciKeypad(b, keyH, gap)
                        : _buildStandardKeypad(b, keyH, gap),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _memBtn(String label, VoidCallback onTap, bool enabled, DracoTokens tokens) {
    return Padding(
      padding: const EdgeInsets.only(left: 4),
      child: TextButton(
        style: TextButton.styleFrom(
          visualDensity: VisualDensity.compact,
          minimumSize: const Size(40, 30),
          foregroundColor: tokens.textMuted,
          backgroundColor: tokens.surfaceElevated,
        ),
        onPressed: enabled ? onTap : null,
        child: Text(label, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600)),
      ),
    );
  }

  Widget _row(List<Widget> keys, double gap) {
    final children = <Widget>[];
    for (var i = 0; i < keys.length; i++) {
      children.add(Expanded(child: keys[i]));
      if (i + 1 < keys.length) children.add(SizedBox(width: gap));
    }
    return Row(children: children);
  }

  Widget _key(String label, VoidCallback onPressed, double h, {bool isEq = false, bool active = false, Widget? icon}) {
    return TactilePillKey(
      height: h,
      isEquals: isEq,
      isHighlighted: active,
      reducedMotion: widget.reducedMotion,
      enableHaptics: widget.enableHaptics,
      semanticLabel: label,
      onPressed: onPressed,
      child: icon ?? Text(label, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w600)),
    );
  }

  Widget _buildStandardKeypad(DracoBackend b, double h, double gap) {
    return Column(
      children: [
        _row([
          _key('AC', b.clearAll, h),
          _key('%', b.applyPercent, h),
          _key('Backspace', b.backspace, h, icon: const Icon(Icons.backspace_outlined, size: 19)),
          _key('÷', () => _tap('÷'), h),
        ], gap),
        SizedBox(height: gap),
        _row([
          _key('7', () => _tap('7'), h),
          _key('8', () => _tap('8'), h),
          _key('9', () => _tap('9'), h),
          _key('×', () => _tap('×'), h),
        ], gap),
        SizedBox(height: gap),
        _row([
          _key('4', () => _tap('4'), h),
          _key('5', () => _tap('5'), h),
          _key('6', () => _tap('6'), h),
          _key('−', () => _tap('-'), h),
        ], gap),
        SizedBox(height: gap),
        _row([
          _key('1', () => _tap('1'), h),
          _key('2', () => _tap('2'), h),
          _key('3', () => _tap('3'), h),
          _key('+', () => _tap('+'), h),
        ], gap),
        SizedBox(height: gap),
        _row([
          _key('00', () => _tap('00'), h),
          _key('0', () => _tap('0'), h),
          _key('.', () => _tap('.'), h),
          _key('=', () => b.evaluate(origin: widget.platform, mode: DracoCalcMode.standard), h, isEq: true),
        ], gap),
      ],
    );
  }

  Widget _buildSciKeypad(DracoBackend b, double h, double gap) {
    return Column(
      children: [
        _row([
          _key(_inv ? 'sin⁻¹' : 'sin', () => _tap(_inv ? 'asin(' : 'sin('), h),
          _key(_inv ? 'cos⁻¹' : 'cos', () => _tap(_inv ? 'acos(' : 'cos('), h),
          _key(_inv ? 'tan⁻¹' : 'tan', () => _tap(_inv ? 'atan(' : 'tan('), h),
          _key('rad', () => b.setAngleUnit(AngleUnit.rad), h, active: b.angleUnit == AngleUnit.rad),
          _key('deg', () => b.setAngleUnit(AngleUnit.deg), h, active: b.angleUnit == AngleUnit.deg),
        ], gap),
        SizedBox(height: gap),
        _row([
          _key(_inv ? '10ˣ' : 'log', () => _tap(_inv ? '10^(' : 'log('), h),
          _key(_inv ? 'eˣ' : 'ln', () => _tap(_inv ? 'exp(' : 'ln('), h),
          _key('(', () => _tap('('), h),
          _key(')', () => _tap(')'), h),
          _key('inv', () => setState(() => _inv = !_inv), h, active: _inv),
        ], gap),
        SizedBox(height: gap),
        _row([
          _key('!', () => _tap('!'), h),
          _key('AC', b.clearAll, h),
          _key('%', b.applyPercent, h),
          _key('Backspace', b.backspace, h, icon: const Icon(Icons.backspace_outlined, size: 17)),
          _key('÷', () => _tap('÷'), h),
        ], gap),
        SizedBox(height: gap),
        _row([
          _key('^', () => _tap('^'), h),
          _key('7', () => _tap('7'), h),
          _key('8', () => _tap('8'), h),
          _key('9', () => _tap('9'), h),
          _key('×', () => _tap('×'), h),
        ], gap),
        SizedBox(height: gap),
        _row([
          _key(_inv ? 'x²' : '√', () => _inv ? b.applySquare() : _tap('sqrt('), h),
          _key('4', () => _tap('4'), h),
          _key('5', () => _tap('5'), h),
          _key('6', () => _tap('6'), h),
          _key('−', () => _tap('-'), h),
        ], gap),
        SizedBox(height: gap),
        _row([
          _key('π', () => _tap('π'), h),
          _key('1', () => _tap('1'), h),
          _key('2', () => _tap('2'), h),
          _key('3', () => _tap('3'), h),
          _key('+', () => _tap('+'), h),
        ], gap),
        SizedBox(height: gap),
        _row([
          _key('e', () => _tap('e'), h),
          _key('00', () => _tap('00'), h),
          _key('0', () => _tap('0'), h),
          _key('.', () => _tap('.'), h),
          _key('=', () => b.evaluate(origin: widget.platform, mode: DracoCalcMode.scientific), h, isEq: true),
        ], gap),
      ],
    );
  }
}
`,
  },
  {
    path: 'FLUTTER/lib/shared/history_drawer.dart',
    group: 'shared',
    language: 'dart',
    description: 'Searchable slide-over calculation history drawer with copy, delete, recall, and Clear All Undo.',
    content: `import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../backend/draco_backend.dart';
import '../backend/draco_i18n.dart';
import '../backend/draco_models.dart';
import 'draco_theme.dart';

class HistoryDrawer extends StatefulWidget {
  final DracoBackend backend;
  final DracoStrings strings;
  final ValueChanged<HistoryEntry> onRecall;
  final VoidCallback onClose;

  const HistoryDrawer({
    super.key,
    required this.backend,
    required this.strings,
    required this.onRecall,
    required this.onClose,
  });

  @override
  State<HistoryDrawer> createState() => _HistoryDrawerState();
}

class _HistoryDrawerState extends State<HistoryDrawer> {
  String _query = '';
  List<HistoryEntry>? _undoBuffer;
  String? _copiedId;

  @override
  Widget build(BuildContext context) {
    final tokens = DracoTokens.of(context);
    final s = widget.strings;
    final items = widget.backend.history.where((h) {
      if (_query.trim().isEmpty) return true;
      final q = _query.toLowerCase();
      return h.expression.toLowerCase().contains(q) || h.result.toLowerCase().contains(q);
    }).toList();

    return Material(
      color: Colors.transparent,
      child: Container(
        width: 340,
        margin: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: tokens.surface,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: tokens.surfaceBorder),
          boxShadow: const [BoxShadow(color: Color(0x40000000), blurRadius: 24)],
        ),
        clipBehavior: Clip.antiAlias,
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 8, 10),
              child: Row(
                children: [
                  Text(
                    s.history,
                    style: TextStyle(color: tokens.textPrimary, fontWeight: FontWeight.w700, fontSize: 15),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                    decoration: BoxDecoration(
                      color: tokens.brandSoft,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      '\${widget.backend.history.length}',
                      style: TextStyle(color: tokens.brand, fontSize: 11, fontWeight: FontWeight.w700),
                    ),
                  ),
                  const Spacer(),
                  if (widget.backend.history.isNotEmpty)
                    TextButton(
                      onPressed: () {
                        setState(() => _undoBuffer = List.of(widget.backend.history));
                        widget.backend.clearHistory();
                      },
                      child: Text(s.clear, style: TextStyle(color: tokens.dangerText, fontSize: 12)),
                    ),
                  IconButton(
                    visualDensity: VisualDensity.compact,
                    onPressed: widget.onClose,
                    icon: Icon(Icons.close_rounded, size: 18, color: tokens.textMuted),
                  ),
                ],
              ),
            ),
            if (_undoBuffer != null)
              Container(
                margin: const EdgeInsets.fromLTRB(12, 0, 12, 8),
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: tokens.brandSoft,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(
                        s.isTamil ? 'வரலாறு அழிக்கப்பட்டது.' : 'History cleared.',
                        style: TextStyle(color: tokens.textPrimary, fontSize: 12),
                      ),
                    ),
                    TextButton(
                      onPressed: () {
                        widget.backend.restoreHistory(_undoBuffer!);
                        setState(() => _undoBuffer = null);
                      },
                      child: Text(s.undo, style: TextStyle(color: tokens.brand, fontWeight: FontWeight.w700)),
                    ),
                  ],
                ),
              ),
            Padding(
              padding: const EdgeInsets.fromLTRB(12, 0, 12, 10),
              child: TextField(
                onChanged: (v) => setState(() => _query = v),
                style: TextStyle(color: tokens.textPrimary, fontSize: 13),
                decoration: InputDecoration(
                  isDense: true,
                  prefixIcon: Icon(Icons.search_rounded, size: 16, color: tokens.textMuted),
                  hintText: s.filterHistory,
                  hintStyle: TextStyle(color: tokens.textMuted, fontSize: 12),
                  filled: true,
                  fillColor: tokens.surfaceElevated,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide.none,
                  ),
                ),
              ),
            ),
            Expanded(
              child: items.isEmpty
                  ? Center(
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: Text(
                          s.noHistory,
                          textAlign: TextAlign.center,
                          style: TextStyle(color: tokens.textMuted, fontSize: 12.5),
                        ),
                      ),
                    )
                  : ListView.separated(
                      padding: const EdgeInsets.fromLTRB(12, 0, 12, 14),
                      itemCount: items.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 6),
                      itemBuilder: (context, index) {
                        final item = items[index];
                        final copied = _copiedId == item.id;
                        return InkWell(
                          borderRadius: BorderRadius.circular(12),
                          onTap: () => widget.onRecall(item),
                          child: Container(
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: tokens.surfaceElevated,
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(color: tokens.surfaceBorder),
                            ),
                            child: Row(
                              children: [
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        item.expression,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: TextStyle(color: tokens.textMuted, fontSize: 11.5),
                                      ),
                                      const SizedBox(height: 2),
                                      Text(
                                        '= \${item.result}',
                                        style: TextStyle(
                                          color: tokens.textPrimary,
                                          fontSize: 15,
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                IconButton(
                                  visualDensity: VisualDensity.compact,
                                  tooltip: copied ? s.copied : s.copy,
                                  onPressed: () {
                                    Clipboard.setData(ClipboardData(text: item.result));
                                    setState(() => _copiedId = item.id);
                                    Future.delayed(const Duration(milliseconds: 1200), () {
                                      if (mounted && _copiedId == item.id) {
                                        setState(() => _copiedId = null);
                                      }
                                    });
                                  },
                                  icon: Icon(
                                    copied ? Icons.check_rounded : Icons.copy_rounded,
                                    size: 15,
                                    color: copied ? const Color(0xFF059669) : tokens.textMuted,
                                  ),
                                ),
                                IconButton(
                                  visualDensity: VisualDensity.compact,
                                  onPressed: () => widget.backend.removeHistoryItem(item.id),
                                  icon: Icon(Icons.delete_outline_rounded, size: 16, color: tokens.textMuted),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'FLUTTER/lib/shared/graphing_view.dart',
    group: 'shared',
    language: 'dart',
    description: 'Interactive multi-equation graphing plot with dashed f\'(x) derivative curve, error diagnostic fixes, and high-res PNG snapshot export.',
    content: `import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import '../backend/draco_graph_engine.dart';
import '../backend/draco_i18n.dart';
import '../backend/draco_models.dart';
import 'draco_theme.dart';
import 'floating_section.dart';

class GraphingView extends StatefulWidget {
  final DracoStrings strings;
  final String? focusedId;
  final ValueChanged<String> onToggleFocus;

  const GraphingView({
    super.key,
    required this.strings,
    required this.focusedId,
    required this.onToggleFocus,
  });

  @override
  State<GraphingView> createState() => _GraphingViewState();
}

class _GraphingViewState extends State<GraphingView> {
  List<GraphEquation> _equations = const [
    GraphEquation(id: 'eq-1', expression: 'sin(x)', colorValue: 0xFFC2410C),
    GraphEquation(id: 'eq-2', expression: '0.2*x^2 - 2', colorValue: 0xFF0284C7),
  ];
  GraphViewport _vp = const GraphViewport();
  AngleUnit _angleUnit = AngleUnit.rad;
  final GlobalKey _plotBoundaryKey = GlobalKey();
  bool _showDerivative = false;
  String? _derivId = 'eq-1';
  bool _exportingPng = false;

  Future<void> _exportPngSnapshot(DracoStrings s) async {
    if (_exportingPng) return;
    setState(() => _exportingPng = true);
    try {
      final boundary = _plotBoundaryKey.currentContext?.findRenderObject() as RenderRepaintBoundary?;
      if (boundary == null) return;
      final image = await boundary.toImage(pixelRatio: 3.0);
      final data = await image.toByteData(format: ui.ImageByteFormat.png);
      final kb = data != null ? (data.lengthInBytes / 1024).toStringAsFixed(1) : '0';
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            s.isTamil
                ? 'உயர் தெளிவு PNG படம் தயார் (\${image.width}×\${image.height}, \$kb KB)'
                : 'PNG snapshot rendered (\${image.width}×\${image.height}, \$kb KB)',
          ),
        ),
      );
    } finally {
      if (mounted) setState(() => _exportingPng = false);
    }
  }

  void _addEquation() {
    final idx = _equations.length;
    setState(() {
      _equations = [
        ..._equations,
        GraphEquation(
          id: 'eq-\${DateTime.now().microsecondsSinceEpoch}',
          expression: 'cos(x)',
          colorValue: kGraphPalette[idx % kGraphPalette.length],
        ),
      ];
    });
  }

  void _updateExpr(String id, String expr) {
    setState(() {
      _equations = _equations.map((e) => e.id == id ? e.copyWith(expression: expr) : e).toList();
    });
  }

  @override
  Widget build(BuildContext context) {
    final tokens = DracoTokens.of(context);
    final s = widget.strings;
    final sampled = sampleEquations(
      _equations,
      _vp,
      _angleUnit,
      derivativeEquationId: _showDerivative ? _derivId : null,
    );

    final showPlot = widget.focusedId == null || widget.focusedId == 'graph-plot';
    final showEq = widget.focusedId == null || widget.focusedId == 'graph-eq';

    return LayoutBuilder(
      builder: (context, constraints) {
        final wide = constraints.maxWidth >= 820;
        final plot = FloatingSection(
          id: 'graph-plot',
          title: s.graphingPlot,
          subtitle: 'x: [\${_vp.xMin.toStringAsFixed(1)}, \${_vp.xMax.toStringAsFixed(1)}] · y: [\${_vp.yMin.toStringAsFixed(1)}, \${_vp.yMax.toStringAsFixed(1)}]',
          isFocused: widget.focusedId == 'graph-plot',
          onToggleFocus: widget.onToggleFocus,
          expandTooltip: s.expand,
          restoreTooltip: s.restore,
          headerActions: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextButton(
                onPressed: () => setState(() => _angleUnit = _angleUnit == AngleUnit.rad ? AngleUnit.deg : AngleUnit.rad),
                child: Text(_angleUnit.name.toUpperCase(), style: TextStyle(color: tokens.brand, fontSize: 11.5)),
              ),
              TextButton(
                onPressed: () => setState(() => _showDerivative = !_showDerivative),
                child: Text(
                  "f'(x)",
                  style: TextStyle(
                    color: _showDerivative ? tokens.brand : tokens.textMuted,
                    fontWeight: _showDerivative ? FontWeight.w700 : FontWeight.w500,
                    fontSize: 11.5,
                  ),
                ),
              ),
              IconButton(
                visualDensity: VisualDensity.compact,
                onPressed: () => setState(() => _vp = zoomViewport(_vp, 0.75)),
                icon: Icon(Icons.zoom_in_rounded, size: 17, color: tokens.textMuted),
              ),
              IconButton(
                visualDensity: VisualDensity.compact,
                onPressed: () => setState(() => _vp = zoomViewport(_vp, 1.35)),
                icon: Icon(Icons.zoom_out_rounded, size: 17, color: tokens.textMuted),
              ),
              IconButton(
                visualDensity: VisualDensity.compact,
                tooltip: s.autoFitY,
                onPressed: () {
                  final fit = computeAutoY(sampled, _vp);
                  if (fit != null) setState(() => _vp = fit);
                },
                icon: Icon(Icons.fit_screen_rounded, size: 17, color: tokens.textMuted),
              ),
              IconButton(
                visualDensity: VisualDensity.compact,
                tooltip: s.isTamil ? 'PNG படமாக ஏற்றுமதி செய்' : 'Export high-res PNG snapshot',
                onPressed: _exportingPng ? null : () => _exportPngSnapshot(s),
                icon: Icon(Icons.camera_alt_outlined, size: 17, color: _exportingPng ? tokens.brand : tokens.textMuted),
              ),
            ],
          ),
          bodyPadding: EdgeInsets.zero,
          child: GestureDetector(
            onPanUpdate: (details) {
              final w = constraints.maxWidth > 0 ? constraints.maxWidth : 400;
              final h = constraints.maxHeight > 0 ? constraints.maxHeight : 400;
              setState(() => _vp = panViewport(_vp, -details.delta.dx / w, details.delta.dy / h));
            },
            child: RepaintBoundary(
              key: _plotBoundaryKey,
              child: ColoredBox(
                color: tokens.surface,
                child: CustomPaint(
                  painter: _GraphPlotPainter(
                    equations: _equations,
                    sampled: sampled,
                    vp: _vp,
                    tokens: tokens,
                  ),
                  child: const SizedBox.expand(),
                ),
              ),
            ),
          ),
        );

        final eqPanel = FloatingSection(
          id: 'graph-eq',
          title: s.equations,
          isFocused: widget.focusedId == 'graph-eq',
          onToggleFocus: widget.onToggleFocus,
          expandTooltip: s.expand,
          restoreTooltip: s.restore,
          headerActions: TextButton.icon(
            onPressed: _addEquation,
            icon: const Icon(Icons.add_rounded, size: 15),
            label: Text(s.add, style: const TextStyle(fontSize: 12)),
          ),
          child: ListView.separated(
            itemCount: _equations.length,
            separatorBuilder: (_, __) => const SizedBox(height: 8),
            itemBuilder: (context, idx) {
              final eq = _equations[idx];
              final status = sampled.statuses[eq.id];
              final diag = status?.diagnostic;
              return Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: tokens.surfaceElevated,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: (status != null && !status.ok) ? tokens.dangerBorder : tokens.surfaceBorder,
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 10,
                          height: 10,
                          decoration: BoxDecoration(
                            color: Color(eq.colorValue),
                            shape: BoxShape.circle,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: TextFormField(
                            key: ValueKey('\${eq.id}_\${eq.expression.hashCode}'),
                            initialValue: eq.expression,
                            onFieldSubmitted: (v) => _updateExpr(eq.id, v),
                            style: TextStyle(color: tokens.textPrimary, fontSize: 13, fontFamily: 'monospace'),
                            decoration: const InputDecoration(
                              isDense: true,
                              border: InputBorder.none,
                              prefixText: 'y = ',
                            ),
                          ),
                        ),
                        IconButton(
                          visualDensity: VisualDensity.compact,
                          onPressed: () {
                            setState(() {
                              _derivId = eq.id;
                              _showDerivative = true;
                            });
                          },
                          icon: Icon(
                            Icons.show_chart_rounded,
                            size: 16,
                            color: (_showDerivative && _derivId == eq.id) ? tokens.brand : tokens.textMuted,
                          ),
                        ),
                        if (_equations.length > 1)
                          IconButton(
                            visualDensity: VisualDensity.compact,
                            onPressed: () => setState(() {
                              _equations = _equations.where((e) => e.id != eq.id).toList();
                            }),
                            icon: Icon(Icons.close_rounded, size: 16, color: tokens.textMuted),
                          ),
                      ],
                    ),
                    if (status != null && !status.ok && diag != null) ...[
                      const SizedBox(height: 4),
                      Text(
                        s.isTamil ? diag.reasonTa : diag.reason,
                        style: TextStyle(color: tokens.dangerText, fontSize: 11),
                      ),
                      if (diag.suggestedExpression != null)
                        TextButton(
                          style: TextButton.styleFrom(visualDensity: VisualDensity.compact, padding: EdgeInsets.zero),
                          onPressed: () => _updateExpr(eq.id, diag.suggestedExpression!),
                          child: Text(
                            s.isTamil ? (diag.fixLabelTa ?? 'திருத்து') : (diag.fixLabel ?? 'Apply fix'),
                            style: TextStyle(color: tokens.brand, fontSize: 11.5, fontWeight: FontWeight.w700),
                          ),
                        ),
                    ],
                  ],
                ),
              );
            },
          ),
        );

        if (wide) {
          return Row(
            children: [
              if (showPlot) Expanded(flex: 3, child: plot),
              if (showPlot && showEq) const SizedBox(width: 10),
              if (showEq) Expanded(flex: 2, child: eqPanel),
            ],
          );
        }
        return Column(
          children: [
            if (showPlot) Expanded(flex: 3, child: plot),
            if (showPlot && showEq) const SizedBox(height: 10),
            if (showEq) Expanded(flex: 2, child: eqPanel),
          ],
        );
      },
    );
  }
}

class _GraphPlotPainter extends CustomPainter {
  final List<GraphEquation> equations;
  final GraphSeriesResult sampled;
  final GraphViewport vp;
  final DracoTokens tokens;

  const _GraphPlotPainter({
    required this.equations,
    required this.sampled,
    required this.vp,
    required this.tokens,
  });

  Offset _toScreen(double x, double y, Size size) {
    final sx = (x - vp.xMin) / (vp.xMax - vp.xMin) * size.width;
    final sy = (1 - (y - vp.yMin) / (vp.yMax - vp.yMin)) * size.height;
    return Offset(sx, sy);
  }

  @override
  void paint(Canvas canvas, Size size) {
    final gridPaint = Paint()
      ..color = tokens.surfaceBorder
      ..strokeWidth = 0.8;
    final axisPaint = Paint()
      ..color = tokens.textMuted.withOpacity(0.65)
      ..strokeWidth = 1.4;

    final xStep = ((vp.xMax - vp.xMin) / 8).clamp(0.5, 1000.0).roundToDouble();
    final yStep = ((vp.yMax - vp.yMin) / 6).clamp(0.5, 1000.0).roundToDouble();

    for (var x = (vp.xMin / xStep).floor() * xStep; x <= vp.xMax; x += xStep) {
      final p1 = _toScreen(x, vp.yMin, size);
      final p2 = _toScreen(x, vp.yMax, size);
      canvas.drawLine(p1, p2, x == 0 ? axisPaint : gridPaint);
    }
    for (var y = (vp.yMin / yStep).floor() * yStep; y <= vp.yMax; y += yStep) {
      final p1 = _toScreen(vp.xMin, y, size);
      final p2 = _toScreen(vp.xMax, y, size);
      canvas.drawLine(p1, p2, y == 0 ? axisPaint : gridPaint);
    }

    for (final eq in equations) {
      if (!eq.visible) continue;
      final pts = sampled.series[eq.id] ?? const [];
      final path = Path();
      var drawing = false;
      for (final p in pts) {
        if (p == null) {
          drawing = false;
          continue;
        }
        final sc = _toScreen(p.x, p.y, size);
        if (!drawing) {
          path.moveTo(sc.dx, sc.dy);
          drawing = true;
        } else {
          path.lineTo(sc.dx, sc.dy);
        }
      }
      canvas.drawPath(
        path,
        Paint()
          ..color = Color(eq.colorValue)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2.4
          ..strokeCap = StrokeCap.round,
      );
    }

    // Dashed f'(x) derivative curve
    final deriv = sampled.derivativeSeries;
    if (deriv != null) {
      final paint = Paint()
        ..color = tokens.textMuted
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.6;
      for (var i = 0; i < deriv.length - 1; i += 2) {
        final a = deriv[i];
        final b = deriv[i + 1];
        if (a == null || b == null) continue;
        canvas.drawLine(_toScreen(a.x, a.y, size), _toScreen(b.x, b.y, size), paint);
      }
    }
  }

  @override
  bool shouldRepaint(covariant _GraphPlotPainter oldDelegate) => true;
}
`,
  },
  {
    path: 'FLUTTER/lib/shared/converters_view.dart',
    group: 'shared',
    language: 'dart',
    description: 'Compact mobile-perfect converters (Temperature °R, Pressure 8, Area 10, Data, Currency, BMI, Age, Discount, Loan, %).',
    content: `import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../backend/draco_evaluator.dart';
import '../backend/draco_i18n.dart';
import '../backend/draco_models.dart';
import 'draco_theme.dart';
import 'floating_section.dart';

class UnitConverterView extends StatefulWidget {
  final UnitCategoryId initialCategory;
  final bool lockCategory;
  final DracoStrings strings;
  final String? focusedId;
  final ValueChanged<String> onToggleFocus;

  const UnitConverterView({
    super.key,
    required this.initialCategory,
    this.lockCategory = false,
    required this.strings,
    required this.focusedId,
    required this.onToggleFocus,
  });

  @override
  State<UnitConverterView> createState() => _UnitConverterViewState();
}

class _UnitConverterViewState extends State<UnitConverterView> {
  late UnitCategoryId _catId;
  late final TextEditingController _inputCtrl;
  String _rawInput = '25';
  late String _fromId;
  late String _toId;

  @override
  void initState() {
    super.initState();
    _inputCtrl = TextEditingController(text: _rawInput);
    _catId = widget.initialCategory;
    _resetUnitsFor(_catId);
  }

  @override
  void dispose() {
    _inputCtrl.dispose();
    super.dispose();
  }

  @override
  void didUpdateWidget(covariant UnitConverterView oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.initialCategory != widget.initialCategory) {
      _catId = widget.initialCategory;
      _resetUnitsFor(_catId);
    }
  }

  void _resetUnitsFor(UnitCategoryId id) {
    final cat = kUnitCategories.firstWhere((c) => c.id == id, orElse: () => kUnitCategories.first);
    _fromId = cat.units.first.id;
    _toId = cat.units.length > 1 ? cat.units[1].id : cat.units.first.id;
    if (id == UnitCategoryId.energy) {
      _fromId = 'j';
      _toId = 'kwh';
    }
  }

  @override
  Widget build(BuildContext context) {
    final tokens = DracoTokens.of(context);
    final s = widget.strings;
    final cat = kUnitCategories.firstWhere((c) => c.id == _catId, orElse: () => kUnitCategories.first);
    final amount = double.tryParse(_rawInput) ?? 0;
    final result = convertUnit(amount, _catId, _fromId, _toId);
    final formattedOut = formatConverterNumber(result);

    return FloatingSection(
      id: 'unit-converter',
      title: s.isTamil ? cat.labelTa : cat.label,
      isFocused: widget.focusedId == 'unit-converter',
      onToggleFocus: widget.onToggleFocus,
      expandTooltip: s.expand,
      restoreTooltip: s.restore,
      child: ListView(
        children: [
          if (!widget.lockCategory)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: kUnitCategories.map((c) {
                    final active = c.id == _catId;
                    return Padding(
                      padding: const EdgeInsets.only(right: 6),
                      child: ChoiceChip(
                        label: Text(s.isTamil ? c.labelTa : c.label),
                        selected: active,
                        onSelected: (_) => setState(() {
                          _catId = c.id;
                          _resetUnitsFor(c.id);
                        }),
                      ),
                    );
                  }).toList(),
                ),
              ),
            ),

          // Compact inline From/To rows with right-side vertical Swap pill
          Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                child: Column(
                  children: [
                    _unitRow(
                      tokens: tokens,
                      label: s.from,
                      valueField: TextField(
                        controller: _inputCtrl,
                        keyboardType: const TextInputType.numberWithOptions(decimal: true, signed: true),
                        onChanged: (v) => setState(() => _rawInput = v),
                        style: TextStyle(color: tokens.textPrimary, fontSize: 17, fontWeight: FontWeight.w700),
                        decoration: const InputDecoration(isDense: true, border: InputBorder.none),
                      ),
                      unitId: _fromId,
                      units: cat.units,
                      onUnitChanged: (id) => setState(() => _fromId = id),
                    ),
                    const SizedBox(height: 8),
                    _unitRow(
                      tokens: tokens,
                      label: s.to,
                      valueField: Text(
                        formattedOut,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(color: tokens.brand, fontSize: 17, fontWeight: FontWeight.w700),
                      ),
                      unitId: _toId,
                      units: cat.units,
                      onUnitChanged: (id) => setState(() => _toId = id),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              SizedBox(
                width: 44,
                child: OutlinedButton(
                  style: OutlinedButton.styleFrom(
                    padding: EdgeInsets.zero,
                    side: BorderSide(color: tokens.surfaceBorder),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                    backgroundColor: tokens.surfaceElevated,
                  ),
                  onPressed: () => setState(() {
                    final tmp = _fromId;
                    _fromId = _toId;
                    _toId = tmp;
                  }),
                  child: Icon(Icons.swap_vert_rounded, color: tokens.brand),
                ),
              ),
            ],
          ),

          const SizedBox(height: 12),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: ['0', '1', '25', '100', '1000'].map((preset) {
              return ActionChip(
                label: Text(preset),
                onPressed: () => setState(() {
                  _rawInput = preset;
                  _inputCtrl.text = preset;
                }),
              );
            }).toList(),
          ),

          const SizedBox(height: 14),
          Text(
            s.allUnits,
            style: TextStyle(color: tokens.textMuted, fontSize: 12, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
              maxCrossAxisExtent: 170,
              mainAxisExtent: 64,
              crossAxisSpacing: 8,
              mainAxisSpacing: 8,
            ),
            itemCount: cat.units.length,
            itemBuilder: (context, idx) {
              final u = cat.units[idx];
              final val = convertUnit(amount, _catId, _fromId, u.id);
              final selected = u.id == _toId;
              return InkWell(
                borderRadius: BorderRadius.circular(12),
                onTap: () => setState(() => _toId = u.id),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                  decoration: BoxDecoration(
                    color: selected ? tokens.brandSoft : tokens.surfaceElevated,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: selected ? tokens.brand : tokens.surfaceBorder),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        '\${u.label} (\${u.symbol})',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(color: tokens.textMuted, fontSize: 10.5),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        formatConverterNumber(val),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(color: tokens.textPrimary, fontSize: 13.5, fontWeight: FontWeight.w700),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _unitRow({
    required DracoTokens tokens,
    required String label,
    required Widget valueField,
    required String unitId,
    required List<UnitDefinition> units,
    required ValueChanged<String> onUnitChanged,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: tokens.surfaceElevated,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: tokens.surfaceBorder),
      ),
      child: Row(
        children: [
          SizedBox(
            width: 38,
            child: Text(label, style: TextStyle(color: tokens.textMuted, fontSize: 11)),
          ),
          Expanded(child: valueField),
          const SizedBox(width: 6),
          DropdownButtonHideUnderline(
            child: DropdownButton<String>(
              value: unitId,
              isDense: true,
              dropdownColor: tokens.surfaceElevated,
              items: units
                  .map((u) => DropdownMenuItem(value: u.id, child: Text(u.symbol, style: TextStyle(color: tokens.textPrimary))))
                  .toList(),
              onChanged: (v) {
                if (v != null) onUnitChanged(v);
              },
            ),
          ),
        ],
      ),
    );
  }
}

class CurrencyConverterView extends StatefulWidget {
  final DracoStrings strings;
  final String? focusedId;
  final ValueChanged<String> onToggleFocus;

  const CurrencyConverterView({
    super.key,
    required this.strings,
    required this.focusedId,
    required this.onToggleFocus,
  });

  @override
  State<CurrencyConverterView> createState() => _CurrencyConverterViewState();
}

class _CurrencyConverterViewState extends State<CurrencyConverterView> {
  String _amount = '100';
  String _from = 'USD';
  String _to = 'INR';

  @override
  Widget build(BuildContext context) {
    final tokens = DracoTokens.of(context);
    final amt = double.tryParse(_amount) ?? 0;
    final usd = amt / (kCurrencyPerUsd[_from] ?? 1);
    final out = usd * (kCurrencyPerUsd[_to] ?? 1);
    final codes = kCurrencyPerUsd.keys.toList();

    return FloatingSection(
      id: 'currency-converter',
      title: widget.strings.isTamil ? 'நாணயம்' : 'Currency Converter',
      subtitle: widget.strings.isTamil ? 'ஆஃப்லைன் விகிதங்கள்' : 'Offline reference rates',
      isFocused: widget.focusedId == 'currency-converter',
      onToggleFocus: widget.onToggleFocus,
      expandTooltip: widget.strings.expand,
      restoreTooltip: widget.strings.restore,
      child: ListView(
        children: [
          Row(
            children: [
              Expanded(
                child: Column(
                  children: [
                    TextFormField(
                      initialValue: _amount,
                      keyboardType: const TextInputType.numberWithOptions(decimal: true),
                      onChanged: (v) => setState(() => _amount = v),
                      decoration: InputDecoration(
                        labelText: '\${widget.strings.from} (\$_from)',
                        filled: true,
                        fillColor: tokens.surfaceElevated,
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                    ),
                    const SizedBox(height: 10),
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: tokens.brandSoft,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        '\${kCurrencySymbols[_to] ?? ''}\${formatConverterNumber(out)} \$_to',
                        style: TextStyle(color: tokens.brand, fontSize: 22, fontWeight: FontWeight.w700),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filledTonal(
                onPressed: () => setState(() {
                  final t = _from;
                  _from = _to;
                  _to = t;
                }),
                icon: const Icon(Icons.swap_vert_rounded),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: DropdownButtonFormField<String>(
                  value: _from,
                  items: codes.map((c) => DropdownMenuItem(value: c, child: Text(c))).toList(),
                  onChanged: (v) => setState(() => _from = v ?? _from),
                  decoration: const InputDecoration(labelText: 'From', isDense: true),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: DropdownButtonFormField<String>(
                  value: _to,
                  items: codes.map((c) => DropdownMenuItem(value: c, child: Text(c))).toList(),
                  onChanged: (v) => setState(() => _to = v ?? _to),
                  decoration: const InputDecoration(labelText: 'To', isDense: true),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class QuickFinanceToolView extends StatefulWidget {
  final DracoView view;
  final DracoStrings strings;
  final String? focusedId;
  final ValueChanged<String> onToggleFocus;

  const QuickFinanceToolView({
    super.key,
    required this.view,
    required this.strings,
    required this.focusedId,
    required this.onToggleFocus,
  });

  @override
  State<QuickFinanceToolView> createState() => _QuickFinanceToolViewState();
}

class _QuickFinanceToolViewState extends State<QuickFinanceToolView> {
  double _a = 70;
  double _b = 175;
  double _c = 12;

  @override
  Widget build(BuildContext context) {
    final tokens = DracoTokens.of(context);
    final s = widget.strings;

    String title = 'Tool';
    String labelA = 'A';
    String labelB = 'B';
    String labelC = '';
    String resultLabel = '';

    switch (widget.view) {
      case DracoView.bmi:
        title = s.isTamil ? 'BMI கணக்கீடு' : 'BMI Calculator';
        labelA = s.isTamil ? 'எடை (kg)' : 'Weight (kg)';
        labelB = s.isTamil ? 'உயரம் (cm)' : 'Height (cm)';
        final hm = math.max(0.1, _b / 100);
        final bmi = _a / (hm * hm);
        final cat = bmi < 18.5
            ? 'Underweight'
            : (bmi < 25 ? 'Normal' : (bmi < 30 ? 'Overweight' : 'Obese'));
        resultLabel = 'BMI \${bmi.toStringAsFixed(1)} · \$cat';
        break;
      case DracoView.discount:
        title = s.isTamil ? 'தள்ளுபடி' : 'Discount';
        labelA = s.isTamil ? 'விலை' : 'Original Price';
        labelB = s.isTamil ? 'தள்ளுபடி (%)' : 'Discount (%)';
        final finalP = _a * (1 - _b / 100);
        resultLabel = '\${formatNumber(finalP)} (Saved \${formatNumber(_a - finalP)})';
        break;
      case DracoView.loan:
        title = s.isTamil ? 'கடன் / EMI' : 'Loan / EMI';
        labelA = s.isTamil ? 'அசல்' : 'Principal';
        labelB = s.isTamil ? 'வட்டி (%)' : 'Annual Rate (%)';
        labelC = s.isTamil ? 'மாதங்கள்' : 'Months';
        final r = (_b / 100) / 12;
        final n = math.max(1, _c);
        final emi = r == 0 ? _a / n : (_a * r * math.pow(1 + r, n)) / (math.pow(1 + r, n) - 1);
        resultLabel = 'EMI: \${formatNumber(emi.toDouble())} / mo';
        break;
      case DracoView.percentage:
        title = s.isTamil ? 'சதவீதம்' : 'Percentage';
        labelA = s.isTamil ? 'சதவீதம் (%)' : 'Percent (%)';
        labelB = s.isTamil ? 'மதிப்பு' : 'Of Value';
        resultLabel = formatNumber((_a / 100) * _b);
        break;
      case DracoView.age:
        title = s.isTamil ? 'வயது' : 'Age Calculator';
        labelA = s.isTamil ? 'பிறந்த ஆண்டு' : 'Birth Year';
        labelB = s.isTamil ? 'நடப்பு ஆண்டு' : 'Current Year';
        resultLabel = '\${math.max(0, (_b - _a).round())} years';
        break;
      default:
        break;
    }

    return FloatingSection(
      id: 'tool-\${widget.view.name}',
      title: title,
      isFocused: widget.focusedId == 'tool-\${widget.view.name}',
      onToggleFocus: widget.onToggleFocus,
      expandTooltip: s.expand,
      restoreTooltip: s.restore,
      child: ListView(
        children: [
          _numField(labelA, _a, (v) => setState(() => _a = v), tokens),
          const SizedBox(height: 10),
          _numField(labelB, _b, (v) => setState(() => _b = v), tokens),
          if (labelC.isNotEmpty) ...[
            const SizedBox(height: 10),
            _numField(labelC, _c, (v) => setState(() => _c = v), tokens),
          ],
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: tokens.brandSoft,
              borderRadius: BorderRadius.circular(14),
            ),
            child: Text(
              resultLabel,
              style: TextStyle(color: tokens.brand, fontSize: 22, fontWeight: FontWeight.w700),
            ),
          ),
        ],
      ),
    );
  }

  Widget _numField(String label, double val, ValueChanged<double> onChanged, DracoTokens tokens) {
    return TextFormField(
      initialValue: val == val.roundToDouble() ? val.toInt().toString() : val.toString(),
      keyboardType: const TextInputType.numberWithOptions(decimal: true),
      onChanged: (v) {
        final parsed = double.tryParse(v);
        if (parsed != null) onChanged(parsed);
      },
      decoration: InputDecoration(
        labelText: label,
        filled: true,
        fillColor: tokens.surfaceElevated,
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
  }
}
`,
  },
  {
    path: 'FLUTTER/lib/shared/settings_view.dart',
    group: 'shared',
    language: 'dart',
    description: 'Searchable bilingual Settings (Appearance, Language, Accessibility, Storage, About) — zero account/DB items.',
    content: `import 'package:flutter/material.dart';
import '../backend/draco_backend.dart';
import '../backend/draco_i18n.dart';
import '../backend/draco_models.dart';
import '../backend/draco_prefs.dart';
import 'draco_theme.dart';
import 'floating_section.dart';

class SettingsView extends StatefulWidget {
  final DracoPrefs prefs;
  final DracoBackend backend;
  final DracoStrings strings;
  final String? focusedId;
  final ValueChanged<String> onToggleFocus;

  const SettingsView({
    super.key,
    required this.prefs,
    required this.backend,
    required this.strings,
    required this.focusedId,
    required this.onToggleFocus,
  });

  @override
  State<SettingsView> createState() => _SettingsViewState();
}

class _SettingsViewState extends State<SettingsView> {
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final tokens = DracoTokens.of(context);
    final p = widget.prefs;
    final s = widget.strings;
    final q = _query.trim().toLowerCase();

    bool match(String text) => q.isEmpty || text.toLowerCase().contains(q);

    return FloatingSection(
      id: 'settings-main',
      title: s.settings,
      subtitle: 'Local preferences only',
      isFocused: widget.focusedId == 'settings-main',
      onToggleFocus: widget.onToggleFocus,
      expandTooltip: s.expand,
      restoreTooltip: s.restore,
      child: ListView(
        children: [
          TextField(
            onChanged: (v) => setState(() => _query = v),
            decoration: InputDecoration(
              isDense: true,
              prefixIcon: const Icon(Icons.search_rounded, size: 18),
              hintText: s.searchSettings,
              filled: true,
              fillColor: tokens.surfaceElevated,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
            ),
          ),
          const SizedBox(height: 14),

          if (match('\${s.appearance} theme classic draco light dark system')) ...[
            _sectionTitle(s.appearance, tokens),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                ChoiceChip(
                  label: Text(s.classicTheme),
                  selected: p.themeFamily == DracoThemeFamily.classic,
                  onSelected: (_) => p.setThemeFamily(DracoThemeFamily.classic),
                ),
                ChoiceChip(
                  label: Text(s.dracoTheme),
                  selected: p.themeFamily == DracoThemeFamily.draco,
                  onSelected: (_) => p.setThemeFamily(DracoThemeFamily.draco),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                ChoiceChip(
                  label: Text(s.light),
                  selected: p.appearanceMode == DracoAppearanceMode.light,
                  onSelected: (_) => p.setAppearanceMode(DracoAppearanceMode.light),
                ),
                ChoiceChip(
                  label: Text(s.dark),
                  selected: p.appearanceMode == DracoAppearanceMode.dark,
                  onSelected: (_) => p.setAppearanceMode(DracoAppearanceMode.dark),
                ),
                ChoiceChip(
                  label: Text(s.followSystem),
                  selected: p.appearanceMode == DracoAppearanceMode.system,
                  onSelected: (_) => p.setAppearanceMode(DracoAppearanceMode.system),
                ),
              ],
            ),
            const SizedBox(height: 16),
          ],

          if (match('\${s.language} english tamil மொழி')) ...[
            _sectionTitle(s.language, tokens),
            Wrap(
              spacing: 8,
              children: [
                ChoiceChip(
                  label: const Text('English'),
                  selected: p.language == DracoLanguage.en,
                  onSelected: (_) => p.setLanguage(DracoLanguage.en),
                ),
                ChoiceChip(
                  label: const Text('தமிழ்'),
                  selected: p.language == DracoLanguage.ta,
                  onSelected: (_) => p.setLanguage(DracoLanguage.ta),
                ),
                ChoiceChip(
                  label: Text(s.followSystem),
                  selected: p.language == DracoLanguage.system,
                  onSelected: (_) => p.setLanguage(DracoLanguage.system),
                ),
              ],
            ),
            const SizedBox(height: 16),
          ],

          if (match('\${s.accessibility} motion text scale size')) ...[
            _sectionTitle(s.accessibility, tokens),
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(s.reducedMotion),
              value: p.reducedMotion,
              onChanged: p.setReducedMotion,
            ),
            Row(
              children: [
                Text(s.isTamil ? 'எழுத்து அளவு' : 'Text size'),
                Expanded(
                  child: Slider(
                    min: 0.85,
                    max: 1.30,
                    divisions: 9,
                    value: p.textScale,
                    onChanged: p.setTextScale,
                  ),
                ),
                Text('\${(p.textScale * 100).round()}%'),
              ],
            ),
            const SizedBox(height: 16),
          ],

          if (match('\${s.storage} cache history clear reset')) ...[
            _sectionTitle(s.storage, tokens),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                OutlinedButton.icon(
                  onPressed: widget.backend.clearHistory,
                  icon: const Icon(Icons.delete_sweep_rounded, size: 17),
                  label: Text(s.clearCache),
                ),
                OutlinedButton.icon(
                  onPressed: p.resetAppearance,
                  icon: const Icon(Icons.restart_alt_rounded, size: 17),
                  label: Text(s.resetLayout),
                ),
              ],
            ),
            const SizedBox(height: 16),
          ],

          if (match('\${s.about} version draco calculator offline')) ...[
            _sectionTitle(s.about, tokens),
            ListTile(
              contentPadding: EdgeInsets.zero,
              title: const Text('Draco Calculator'),
              subtitle: const Text('Version 4.0.0 · Local-only offline build (no accounts or database)'),
            ),
          ],
        ],
      ),
    );
  }

  Widget _sectionTitle(String title, DracoTokens tokens) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Text(
        title,
        style: TextStyle(color: tokens.brand, fontSize: 12.5, fontWeight: FontWeight.w700),
      ),
    );
  }
}
`,
  },
  {
    path: 'FLUTTER/lib/shared/draco_shell.dart',
    group: 'shared',
    language: 'dart',
    description: 'Unified frameless single top-header shell with Menu drawer, Modes popover, History drawer, and fade transitions.',
    content: `import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../backend/draco_backend.dart';
import '../backend/draco_i18n.dart';
import '../backend/draco_models.dart';
import '../backend/draco_prefs.dart';
import 'classic_home_view.dart';
import 'converters_view.dart';
import 'draco_theme.dart';
import 'graphing_view.dart';
import 'history_drawer.dart';
import 'settings_view.dart';
import 'tiled_logo_backdrop.dart';

class DracoShell extends StatefulWidget {
  final DracoBackend backend;
  final DracoPrefs prefs;
  final DracoPlatform platform;
  final bool enableHaptics;
  final bool enableDesktopShortcuts;

  const DracoShell({
    super.key,
    required this.backend,
    required this.prefs,
    required this.platform,
    this.enableHaptics = false,
    this.enableDesktopShortcuts = false,
  });

  @override
  State<DracoShell> createState() => _DracoShellState();
}

class _DracoShellState extends State<DracoShell> {
  DracoView _view = DracoView.home;
  bool _sciOpen = false;
  bool _showMemory = false;
  bool _menuOpen = false;
  bool _modesOpen = false;
  bool _historyOpen = false;
  String? _focusedId;

  static const List<(DracoView, String, String, IconData)> _modesList = [
    (DracoView.home, 'Classic', 'கிளாசிக்', Icons.calculate_rounded),
    (DracoView.graph, 'Graphing', 'வரைபடம்', Icons.show_chart_rounded),
    (DracoView.temperature, 'Temperature', 'வெப்பநிலை', Icons.thermostat_rounded),
    (DracoView.pressure, 'Pressure', 'அழுத்தம்', Icons.speed_rounded),
    (DracoView.area, 'Area', 'பரப்பளவு', Icons.square_foot_rounded),
    (DracoView.measurements, 'Units', 'அலகுகள்', Icons.straighten_rounded),
    (DracoView.data, 'Data', 'தரவு', Icons.storage_rounded),
    (DracoView.currency, 'Currency', 'நாணயம்', Icons.currency_exchange_rounded),
    (DracoView.bmi, 'BMI', 'BMI', Icons.monitor_weight_rounded),
    (DracoView.age, 'Age', 'வயது', Icons.cake_rounded),
    (DracoView.discount, 'Discount', 'தள்ளுபடி', Icons.local_offer_rounded),
    (DracoView.loan, 'Loan / EMI', 'கடன் / EMI', Icons.account_balance_rounded),
    (DracoView.percentage, 'Percentage', 'சதவீதம்', Icons.percent_rounded),
  ];

  void _closeOverlays() {
    setState(() {
      _menuOpen = false;
      _modesOpen = false;
      _historyOpen = false;
    });
  }

  void _selectView(DracoView next) {
    setState(() {
      _view = next;
      _focusedId = null;
      _modesOpen = false;
      _menuOpen = false;
    });
  }

  Widget _buildBody(DracoStrings s, bool reducedMotion) {
    switch (_view) {
      case DracoView.home:
        return ClassicHomeView(
          key: const ValueKey('home'),
          backend: widget.backend,
          platform: widget.platform,
          sciOpen: _sciOpen,
          showMemory: _showMemory,
          isTamil: s.isTamil,
          reducedMotion: reducedMotion,
          enableHaptics: widget.enableHaptics,
        );
      case DracoView.graph:
        return GraphingView(
          key: const ValueKey('graph'),
          strings: s,
          focusedId: _focusedId,
          onToggleFocus: (id) => setState(() => _focusedId = _focusedId == id ? null : id),
        );
      case DracoView.temperature:
        return UnitConverterView(
          key: const ValueKey('temp'),
          initialCategory: UnitCategoryId.temperature,
          lockCategory: true,
          strings: s,
          focusedId: _focusedId,
          onToggleFocus: (id) => setState(() => _focusedId = _focusedId == id ? null : id),
        );
      case DracoView.pressure:
        return UnitConverterView(
          key: const ValueKey('pressure'),
          initialCategory: UnitCategoryId.pressure,
          lockCategory: true,
          strings: s,
          focusedId: _focusedId,
          onToggleFocus: (id) => setState(() => _focusedId = _focusedId == id ? null : id),
        );
      case DracoView.area:
        return UnitConverterView(
          key: const ValueKey('area'),
          initialCategory: UnitCategoryId.area,
          lockCategory: true,
          strings: s,
          focusedId: _focusedId,
          onToggleFocus: (id) => setState(() => _focusedId = _focusedId == id ? null : id),
        );
      case DracoView.data:
        return UnitConverterView(
          key: const ValueKey('data'),
          initialCategory: UnitCategoryId.data,
          lockCategory: true,
          strings: s,
          focusedId: _focusedId,
          onToggleFocus: (id) => setState(() => _focusedId = _focusedId == id ? null : id),
        );
      case DracoView.measurements:
        return UnitConverterView(
          key: const ValueKey('measurements'),
          initialCategory: UnitCategoryId.length,
          lockCategory: false,
          strings: s,
          focusedId: _focusedId,
          onToggleFocus: (id) => setState(() => _focusedId = _focusedId == id ? null : id),
        );
      case DracoView.currency:
        return CurrencyConverterView(
          key: const ValueKey('currency'),
          strings: s,
          focusedId: _focusedId,
          onToggleFocus: (id) => setState(() => _focusedId = _focusedId == id ? null : id),
        );
      case DracoView.settings:
        return SettingsView(
          key: const ValueKey('settings'),
          prefs: widget.prefs,
          backend: widget.backend,
          strings: s,
          focusedId: _focusedId,
          onToggleFocus: (id) => setState(() => _focusedId = _focusedId == id ? null : id),
        );
      case DracoView.bmi:
      case DracoView.age:
      case DracoView.discount:
      case DracoView.loan:
      case DracoView.percentage:
        return QuickFinanceToolView(
          key: ValueKey(_view.name),
          view: _view,
          strings: s,
          focusedId: _focusedId,
          onToggleFocus: (id) => setState(() => _focusedId = _focusedId == id ? null : id),
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: Listenable.merge([widget.backend, widget.prefs]),
      builder: (context, _) {
        final tokens = DracoTokens.of(context);
        final isDark = Theme.of(context).brightness == Brightness.dark;
        final isTa = widget.prefs.isTamil(context);
        final s = DracoStrings(isTa);
        final reduced = widget.prefs.reducedMotion || MediaQuery.disableAnimationsOf(context);

        Widget shell = Scaffold(
          body: TiledLogoBackdrop(
            child: SafeArea(
              child: Stack(
                children: [
                  Column(
                    children: [
                      // Single Unified Header: Menu · Modes · Expand Sci <space> EN/தமிழ் · Theme/Mode
                      Padding(
                        padding: const EdgeInsets.fromLTRB(10, 8, 10, 4),
                        child: Row(
                          children: [
                            _headerIconBtn(
                              tokens: tokens,
                              icon: Icons.more_vert_rounded,
                              tooltip: s.menu,
                              active: _menuOpen,
                              onTap: () => setState(() {
                                _menuOpen = !_menuOpen;
                                _modesOpen = false;
                              }),
                            ),
                            const SizedBox(width: 6),
                            _headerIconBtn(
                              tokens: tokens,
                              icon: Icons.grid_view_rounded,
                              tooltip: s.modes,
                              active: _modesOpen,
                              onTap: () => setState(() {
                                _modesOpen = !_modesOpen;
                                _menuOpen = false;
                              }),
                            ),
                            const SizedBox(width: 6),
                            _headerIconBtn(
                              tokens: tokens,
                              icon: Icons.functions_rounded,
                              tooltip: s.expandSci,
                              active: _sciOpen && _view == DracoView.home,
                              onTap: () => setState(() {
                                if (_view != DracoView.home) {
                                  _view = DracoView.home;
                                  _sciOpen = true;
                                } else {
                                  _sciOpen = !_sciOpen;
                                }
                              }),
                            ),
                            const Spacer(),
                            _headerPillBtn(
                              tokens: tokens,
                              label: isTa ? 'EN' : 'தமிழ்',
                              onTap: () => widget.prefs.setLanguage(
                                isTa ? DracoLanguage.en : DracoLanguage.ta,
                              ),
                            ),
                            const SizedBox(width: 6),
                            _headerIconBtn(
                              tokens: tokens,
                              icon: isDark ? Icons.light_mode_rounded : Icons.dark_mode_rounded,
                              tooltip: isDark ? s.light : s.dark,
                              onTap: () => widget.prefs.setAppearanceMode(
                                isDark ? DracoAppearanceMode.light : DracoAppearanceMode.dark,
                              ),
                            ),
                          ],
                        ),
                      ),

                      // Active calculator / converter / tool view with smooth fade transition
                      Expanded(
                        child: Padding(
                          padding: const EdgeInsets.fromLTRB(10, 4, 10, 10),
                          child: AnimatedSwitcher(
                            duration: Duration(milliseconds: reduced ? 0 : 210),
                            transitionBuilder: (child, anim) => FadeTransition(opacity: anim, child: child),
                            child: _buildBody(s, reduced),
                          ),
                        ),
                      ),
                    ],
                  ),

                  // Backdrop scrim when overlay open
                  if (_menuOpen || _modesOpen || _historyOpen)
                    Positioned.fill(
                      child: GestureDetector(
                        onTap: _closeOverlays,
                        child: const ColoredBox(color: Color(0x47000000)),
                      ),
                    ),

                  // Menu Drawer (intentionally excludes Calculator Modes list)
                  if (_menuOpen)
                    Positioned(
                      top: 56,
                      left: 10,
                      child: _FloatingMenuCard(
                        tokens: tokens,
                        children: [
                          _menuTile(
                            tokens,
                            Icons.history_rounded,
                            '\${s.history} (\${widget.backend.history.length})',
                            () => setState(() {
                              _menuOpen = false;
                              _historyOpen = true;
                            }),
                          ),
                          _menuTile(
                            tokens,
                            Icons.copy_rounded,
                            s.copy,
                            () {
                              Clipboard.setData(ClipboardData(text: widget.backend.result));
                              _closeOverlays();
                            },
                          ),
                          _menuTile(
                            tokens,
                            Icons.memory_rounded,
                            s.memory,
                            () => setState(() {
                              _showMemory = !_showMemory;
                              _menuOpen = false;
                            }),
                          ),
                          const Divider(height: 12),
                          _menuTile(
                            tokens,
                            Icons.settings_rounded,
                            s.settings,
                            () => _selectView(DracoView.settings),
                          ),
                        ],
                      ),
                    ),

                  // Calculator Modes Popover
                  if (_modesOpen)
                    Positioned(
                      top: 56,
                      left: 54,
                      child: _FloatingMenuCard(
                        tokens: tokens,
                        width: 248,
                        children: [
                          Padding(
                            padding: const EdgeInsets.fromLTRB(12, 6, 12, 8),
                            child: Text(
                              s.modes,
                              style: TextStyle(color: tokens.textMuted, fontSize: 11, fontWeight: FontWeight.w700),
                            ),
                          ),
                          ConstrainedBox(
                            constraints: const BoxConstraints(maxHeight: 360),
                            child: ListView(
                              shrinkWrap: true,
                              children: _modesList.map((entry) {
                                final active = _view == entry.\$1;
                                return ListTile(
                                  dense: true,
                                  selected: active,
                                  selectedColor: tokens.brand,
                                  leading: Icon(entry.\$4, size: 18),
                                  title: Text(isTa ? entry.\$3 : entry.\$2),
                                  onTap: () => _selectView(entry.\$1),
                                );
                              }).toList(),
                            ),
                          ),
                        ],
                      ),
                    ),

                  // Slide-over History Drawer
                  if (_historyOpen)
                    Positioned(
                      top: 0,
                      bottom: 0,
                      left: 0,
                      child: HistoryDrawer(
                        backend: widget.backend,
                        strings: s,
                        onRecall: (entry) {
                          widget.backend.recallHistory(entry);
                          setState(() {
                            _view = DracoView.home;
                            _historyOpen = false;
                          });
                        },
                        onClose: () => setState(() => _historyOpen = false),
                      ),
                    ),
                ],
              ),
            ),
          ),
        );

        if (widget.enableDesktopShortcuts) {
          shell = CallbackShortcuts(
            bindings: {
              const SingleActivator(LogicalKeyboardKey.escape): () {
                if (_focusedId != null) {
                  setState(() => _focusedId = null);
                } else {
                  _closeOverlays();
                }
              },
              const SingleActivator(LogicalKeyboardKey.enter): () {
                if (_view == DracoView.home) {
                  widget.backend.evaluate(
                    origin: widget.platform,
                    mode: _sciOpen ? DracoCalcMode.scientific : DracoCalcMode.standard,
                  );
                }
              },
              const SingleActivator(LogicalKeyboardKey.backspace): () {
                if (_view == DracoView.home) widget.backend.backspace();
              },
            },
            child: Focus(autofocus: true, child: shell),
          );
        }

        return MediaQuery(
          data: MediaQuery.of(context).copyWith(
            textScaler: TextScaler.linear(widget.prefs.textScale),
          ),
          child: shell,
        );
      },
    );
  }

  Widget _headerIconBtn({
    required DracoTokens tokens,
    required IconData icon,
    required String tooltip,
    bool active = false,
    required VoidCallback onTap,
  }) {
    return Tooltip(
      message: tooltip,
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onTap,
        child: Container(
          width: 38,
          height: 38,
          decoration: BoxDecoration(
            color: active ? tokens.brandSoft : tokens.surface,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: active ? tokens.brand : tokens.surfaceBorder),
          ),
          child: Icon(icon, size: 19, color: active ? tokens.brand : tokens.textPrimary),
        ),
      ),
    );
  }

  Widget _headerPillBtn({
    required DracoTokens tokens,
    required String label,
    required VoidCallback onTap,
  }) {
    return InkWell(
      borderRadius: BorderRadius.circular(12),
      onTap: onTap,
      child: Container(
        height: 38,
        padding: const EdgeInsets.symmetric(horizontal: 12),
        decoration: BoxDecoration(
          color: tokens.surface,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: tokens.surfaceBorder),
        ),
        alignment: Alignment.center,
        child: Text(
          label,
          style: TextStyle(color: tokens.textPrimary, fontSize: 12, fontWeight: FontWeight.w700),
        ),
      ),
    );
  }

  Widget _menuTile(DracoTokens tokens, IconData icon, String label, VoidCallback onTap) {
    return ListTile(
      dense: true,
      leading: Icon(icon, size: 18, color: tokens.textPrimary),
      title: Text(label, style: TextStyle(color: tokens.textPrimary, fontSize: 13)),
      onTap: onTap,
    );
  }
}

class _FloatingMenuCard extends StatelessWidget {
  final DracoTokens tokens;
  final double width;
  final List<Widget> children;

  const _FloatingMenuCard({
    required this.tokens,
    this.width = 220,
    required this.children,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      child: Container(
        width: width,
        padding: const EdgeInsets.symmetric(vertical: 6),
        decoration: BoxDecoration(
          color: tokens.surface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: tokens.surfaceBorder),
          boxShadow: const [BoxShadow(color: Color(0x38000000), blurRadius: 20, offset: Offset(0, 10))],
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: children,
        ),
      ),
    );
  }
}
`,
  },
];
