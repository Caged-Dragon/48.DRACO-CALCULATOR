import 'dart:math' as math;
import 'package:material_ui/material_ui.dart';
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
                        '${u.label} (${u.symbol})',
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
                        labelText: '${widget.strings.from} ($_from)',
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
                        '${kCurrencySymbols[_to] ?? ''}${formatConverterNumber(out)} $_to',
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
                  key: ValueKey('cur_from_$_from'),
                  initialValue: _from,
                  items: codes.map((c) => DropdownMenuItem(value: c, child: Text(c))).toList(),
                  onChanged: (v) => setState(() => _from = v ?? _from),
                  decoration: const InputDecoration(labelText: 'From', isDense: true),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: DropdownButtonFormField<String>(
                  key: ValueKey('cur_to_$_to'),
                  initialValue: _to,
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
        resultLabel = 'BMI ${bmi.toStringAsFixed(1)} · $cat';
        break;
      case DracoView.discount:
        title = s.isTamil ? 'தள்ளுபடி' : 'Discount';
        labelA = s.isTamil ? 'விலை' : 'Original Price';
        labelB = s.isTamil ? 'தள்ளுபடி (%)' : 'Discount (%)';
        final finalP = _a * (1 - _b / 100);
        resultLabel = '${formatNumber(finalP)} (Saved ${formatNumber(_a - finalP)})';
        break;
      case DracoView.loan:
        title = s.isTamil ? 'கடன் / EMI' : 'Loan / EMI';
        labelA = s.isTamil ? 'அசல்' : 'Principal';
        labelB = s.isTamil ? 'வட்டி (%)' : 'Annual Rate (%)';
        labelC = s.isTamil ? 'மாதங்கள்' : 'Months';
        final r = (_b / 100) / 12;
        final n = math.max(1, _c);
        final emi = r == 0 ? _a / n : (_a * r * math.pow(1 + r, n)) / (math.pow(1 + r, n) - 1);
        resultLabel = 'EMI: ${formatNumber(emi.toDouble())} / mo';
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
        resultLabel = '${math.max(0, (_b - _a).round())} years';
        break;
      default:
        break;
    }

    return FloatingSection(
      id: 'tool-${widget.view.name}',
      title: title,
      isFocused: widget.focusedId == 'tool-${widget.view.name}',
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
