import 'package:flutter/material.dart';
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
                            '${s.history} (${widget.backend.history.length})',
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
                                final active = _view == entry.$1;
                                return ListTile(
                                  dense: true,
                                  selected: active,
                                  selectedColor: tokens.brand,
                                  leading: Icon(entry.$4, size: 18),
                                  title: Text(isTa ? entry.$3 : entry.$2),
                                  onTap: () => _selectView(entry.$1),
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
