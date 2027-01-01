import 'package:material_ui/material_ui.dart';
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
