import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'draco_diagnostics.dart';
import 'draco_evaluator.dart';
import 'draco_models.dart';

class DracoBackend extends ChangeNotifier {
  static const _historyKey = 'draco_calculator_history_v1';
  static const _memoryKey = 'draco_calculator_memory_v1';
  static const _maxHistory = 60;

  String expression = '';
  String result = '0';
  String livePreview = '';
  String? error;
  ExpressionDiagnostic? errorDetail;
  bool justEvaluated = false;
  AngleUnit angleUnit = AngleUnit.deg;
  double memory = 0.0;
  List<HistoryEntry> history = [];

  DracoBackend() {
    _hydrate();
  }

  bool get hasMemory => memory != 0;

  Future<void> _hydrate() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final rawHistory = prefs.getString(_historyKey);
      if (rawHistory != null) {
        final list = jsonDecode(rawHistory) as List<dynamic>;
        history = list
            .map((e) => HistoryEntry.fromJson(e as Map<String, dynamic>))
            .take(_maxHistory)
            .toList();
      }
      memory = prefs.getDouble(_memoryKey) ?? 0.0;
      notifyListeners();
    } catch (_) {
      // Safe offline fallback
    }
  }

  Future<void> _persist() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(
        _historyKey,
        jsonEncode(history.map((e) => e.toJson()).toList()),
      );
      await prefs.setDouble(_memoryKey, memory);
    } catch (_) {
      // Ignore storage failures
    }
  }

  void _recomputePreview() {
    if (expression.trim().isEmpty) {
      livePreview = '';
      error = null;
      errorDetail = null;
      return;
    }
    final evaluated = evaluateExpression(expression, angleUnit: angleUnit);
    if (evaluated.ok) {
      livePreview = evaluated.formatted;
      error = null;
      errorDetail = null;
    } else {
      livePreview = '';
    }
  }

  void appendToken(String token) {
    final isOp = ['+', '-', '×', '÷', '*', '/', '^'].contains(token);
    if (justEvaluated) {
      if (isOp) {
        expression = '${result.replaceAll(',', '')}$token';
      } else if (token == '.') {
        expression = '0.';
      } else {
        expression = token;
      }
      justEvaluated = false;
    } else if (token == '.' &&
        (expression.isEmpty || RegExp(r'[+-×÷*/^(s]$').hasMatch(expression))) {
      expression += '0.';
    } else if (isOp && expression.isEmpty && token != '-') {
      expression = '${result.replaceAll(',', '')}$token';
    } else {
      expression += token;
    }
    error = null;
    errorDetail = null;
    _recomputePreview();
    notifyListeners();
  }

  void backspace() {
    if (justEvaluated) {
      expression = '';
      justEvaluated = false;
      livePreview = '';
      error = null;
      errorDetail = null;
      notifyListeners();
      return;
    }
    final fnMatch = RegExp(
      r'(asin|acos|atan|sinh|cosh|tanh|sqrt|cbrt|log2|floor|ceil|fact|sin|cos|tan|log|abs|exp|ln)($',
    ).firstMatch(expression);
    if (fnMatch != null) {
      expression = expression.substring(0, expression.length - fnMatch.group(0)!.length);
    } else if (expression.isNotEmpty) {
      expression = expression.substring(0, expression.length - 1);
    }
    error = null;
    errorDetail = null;
    _recomputePreview();
    notifyListeners();
  }

  void clearAll() {
    expression = '';
    result = '0';
    livePreview = '';
    error = null;
    errorDetail = null;
    justEvaluated = false;
    notifyListeners();
  }

  void dismissError() {
    error = null;
    errorDetail = null;
    notifyListeners();
  }

  void applySuggestedFix(
    String suggested, {
    DracoPlatform origin = DracoPlatform.android,
    DracoCalcMode mode = DracoCalcMode.standard,
  }) {
    expression = suggested;
    error = null;
    errorDetail = null;
    justEvaluated = false;
    evaluate(origin: origin, mode: mode);
  }

  void applyPercent() {
    final source = expression.trim().isNotEmpty ? expression.trim() : result.replaceAll(',', '');
    final eval = evaluateExpression(source, angleUnit: angleUnit);
    if (!eval.ok || eval.value == null) {
      error = eval.error ?? 'Invalid input';
      errorDetail = eval.diagnostic ?? diagnoseExpression(source, angleUnit: angleUnit, evalError: error);
      notifyListeners();
      return;
    }
    expression = '$source%';
    result = formatNumber(eval.value! / 100.0);
    livePreview = '';
    error = null;
    errorDetail = null;
    justEvaluated = true;
    notifyListeners();
  }

  void applySquare() {
    final source = expression.trim().isNotEmpty ? expression.trim() : result.replaceAll(',', '');
    final eval = evaluateExpression(source, angleUnit: angleUnit);
    if (!eval.ok || eval.value == null) {
      error = eval.error ?? 'Invalid input';
      errorDetail = eval.diagnostic;
      notifyListeners();
      return;
    }
    expression = '($source)^2';
    result = formatNumber(eval.value! * eval.value!);
    livePreview = '';
    error = null;
    errorDetail = null;
    justEvaluated = true;
    notifyListeners();
  }

  void evaluate({
    DracoPlatform origin = DracoPlatform.android,
    DracoCalcMode mode = DracoCalcMode.standard,
  }) {
    if (expression.trim().isEmpty) return;
    final eval = evaluateExpression(expression, angleUnit: angleUnit);
    if (!eval.ok) {
      final diag = eval.diagnostic ??
          diagnoseExpression(expression, angleUnit: angleUnit, evalError: eval.error);
      error = diag?.title ?? eval.error ?? 'Syntax error';
      errorDetail = diag;
      livePreview = '';
      notifyListeners();
      return;
    }

    final entry = HistoryEntry(
      id: '${DateTime.now().microsecondsSinceEpoch}',
      expression: expression,
      result: eval.formatted,
      mode: mode,
      angleUnit: angleUnit,
      origin: origin,
      timestamp: DateTime.now(),
    );
    result = eval.formatted;
    livePreview = '';
    error = null;
    errorDetail = null;
    justEvaluated = true;
    history = [entry, ...history].take(_maxHistory).toList();
    _persist();
    notifyListeners();
  }

  void setAngleUnit(AngleUnit unit) {
    angleUnit = unit;
    _recomputePreview();
    notifyListeners();
  }

  void cycleAngleUnit() {
    final next = switch (angleUnit) {
      AngleUnit.deg => AngleUnit.rad,
      AngleUnit.rad => AngleUnit.grad,
      AngleUnit.grad => AngleUnit.deg,
    };
    setAngleUnit(next);
  }

  double _currentValue() {
    if (expression.trim().isNotEmpty) {
      final eval = evaluateExpression(expression, angleUnit: angleUnit);
      if (eval.ok && eval.value != null) return eval.value!;
    }
    return double.tryParse(result.replaceAll(',', '')) ?? 0.0;
  }

  void memoryClear() {
    memory = 0;
    _persist();
    notifyListeners();
  }

  void memoryRecall() {
    final formatted = formatNumber(memory).replaceAll(',', '');
    if (justEvaluated || expression.isEmpty) {
      expression = formatted;
      justEvaluated = false;
    } else {
      expression += formatted;
    }
    _recomputePreview();
    notifyListeners();
  }

  void memoryAdd() {
    memory += _currentValue();
    _persist();
    notifyListeners();
  }

  void memorySubtract() {
    memory -= _currentValue();
    _persist();
    notifyListeners();
  }

  void memoryStore() {
    memory = _currentValue();
    _persist();
    notifyListeners();
  }

  void recallHistory(HistoryEntry entry) {
    expression = entry.expression;
    result = entry.result;
    angleUnit = entry.angleUnit;
    livePreview = '';
    error = null;
    errorDetail = null;
    justEvaluated = true;
    notifyListeners();
  }

  void removeHistoryItem(String id) {
    history = history.where((h) => h.id != id).toList();
    _persist();
    notifyListeners();
  }

  void clearHistory() {
    history = [];
    _persist();
    notifyListeners();
  }

  void restoreHistory(List<HistoryEntry> entries) {
    history = entries.take(_maxHistory).toList();
    _persist();
    notifyListeners();
  }
}
