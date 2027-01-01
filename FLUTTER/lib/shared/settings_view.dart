import 'package:flutter/material.dart';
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

          if (match('${s.appearance} theme classic draco light dark system')) ...[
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

          if (match('${s.language} english tamil மொழி')) ...[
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

          if (match('${s.accessibility} motion text scale size')) ...[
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
                Text('${(p.textScale * 100).round()}%'),
              ],
            ),
            const SizedBox(height: 16),
          ],

          if (match('${s.storage} cache history clear reset')) ...[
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

          if (match('${s.about} version draco calculator offline')) ...[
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
