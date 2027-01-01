import 'package:material_ui/material_ui.dart';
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
                              '${b.expression} =',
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
                                  style: TextStyle(color: tokens.dangerText.withValues(alpha: 0.92), fontSize: 11.5),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  widget.isTamil ? diag.suggestionTa : diag.suggestion,
                                  style: TextStyle(color: tokens.dangerText.withValues(alpha: 0.85), fontSize: 11),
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
                  if (diag == null && b.error != null)
                    Container(
                      margin: const EdgeInsets.only(top: 4, bottom: 6),
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                      decoration: BoxDecoration(
                        color: tokens.dangerBg,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: tokens.dangerBorder),
                      ),
                      child: Row(
                        children: [
                          Icon(Icons.info_outline_rounded, size: 16, color: tokens.dangerText),
                          const SizedBox(width: 7),
                          Expanded(
                            child: Text(
                              widget.isTamil
                                  ? 'வெளிப்பாடு மிக நீளமாக உள்ளது. தொடர அதைச் சுருக்கவும்.'
                                  : b.error!,
                              style: TextStyle(color: tokens.dangerText, fontSize: 11.5),
                            ),
                          ),
                          IconButton(
                            visualDensity: VisualDensity.compact,
                            padding: EdgeInsets.zero,
                            constraints: const BoxConstraints(),
                            tooltip: widget.isTamil ? 'மூடு' : 'Dismiss',
                            onPressed: b.dismissError,
                            icon: Icon(Icons.close_rounded, size: 15, color: tokens.dangerText),
                          ),
                        ],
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
