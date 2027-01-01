import 'package:material_ui/material_ui.dart';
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
                      '${widget.backend.history.length}',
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
                      separatorBuilder: (_, _) => const SizedBox(height: 6),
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
                                        '= ${item.result}',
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
