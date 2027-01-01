import 'package:material_ui/material_ui.dart';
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
