import 'dart:ui' as ui;
import 'package:material_ui/material_ui.dart';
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
                ? 'உயர் தெளிவு PNG படம் தயார் (${image.width}×${image.height}, $kb KB)'
                : 'PNG snapshot rendered (${image.width}×${image.height}, $kb KB)',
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
          id: 'eq-${DateTime.now().microsecondsSinceEpoch}',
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
          subtitle: 'x: [${_vp.xMin.toStringAsFixed(1)}, ${_vp.xMax.toStringAsFixed(1)}] · y: [${_vp.yMin.toStringAsFixed(1)}, ${_vp.yMax.toStringAsFixed(1)}]',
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
            separatorBuilder: (_, _) => const SizedBox(height: 8),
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
                            key: ValueKey('${eq.id}_${eq.expression.hashCode}'),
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
      ..color = tokens.textMuted.withValues(alpha: 0.65)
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
