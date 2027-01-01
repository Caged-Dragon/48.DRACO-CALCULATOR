import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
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

  bool _matches(String query, String englishTerms, String tamilTerms) {
    if (query.isEmpty) return true;
    final haystack = '$englishTerms $tamilTerms'.toLowerCase();
    return haystack.contains(query);
  }

  String _formatBytes(int bytes) {
    if (bytes < 1024) return '$bytes B';
    if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
    return '${(bytes / (1024 * 1024)).toStringAsFixed(2)} MB';
  }

  void _showMessage(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _copyBackup() async {
    try {
      await Clipboard.setData(ClipboardData(text: widget.backend.exportLocalBackup()));
      _showMessage(widget.strings.backupCopied);
    } catch (_) {
      _showMessage(widget.strings.backupInvalid);
    }
  }

  Future<void> _restoreBackup() async {
    final controller = TextEditingController();
    try {
      final source = await showDialog<String>(
        context: context,
        builder: (dialogContext) => StatefulBuilder(
          builder: (dialogContext, refreshDialog) => AlertDialog(
            title: Text(widget.strings.restoreBackup),
            content: SizedBox(
              width: 520,
              child: TextField(
                controller: controller,
                minLines: 7,
                maxLines: 14,
                keyboardType: TextInputType.multiline,
                decoration: InputDecoration(
                  hintText: widget.strings.backupPaste,
                  border: const OutlineInputBorder(),
                  alignLabelWithHint: true,
                ),
              ),
            ),
            actions: [
              TextButton.icon(
                onPressed: () async {
                  final data = await Clipboard.getData('text/plain');
                  if (data?.text != null) {
                    controller.text = data!.text!;
                    refreshDialog(() {});
                  }
                },
                icon: const Icon(Icons.content_paste_rounded),
                label: Text(widget.strings.paste),
              ),
              TextButton(
                onPressed: () => Navigator.of(dialogContext).pop(),
                child: Text(widget.strings.cancel),
              ),
              FilledButton(
                onPressed: () => Navigator.of(dialogContext).pop(controller.text),
                child: Text(widget.strings.restore),
              ),
            ],
          ),
        ),
      );
      if (source == null || source.trim().isEmpty) return;
      final restored = widget.backend.importLocalBackup(source);
      _showMessage('${widget.strings.backupRestored}: $restored');
    } on FormatException {
      _showMessage(widget.strings.backupInvalid);
    } catch (_) {
      _showMessage(widget.strings.backupInvalid);
    } finally {
      controller.dispose();
    }
  }

  Future<void> _clearHistory() async {
    final approved = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: Text(widget.strings.clearHistory),
        content: Text(widget.strings.isTamil
            ? 'சாதனத்தில் சேமிக்கப்பட்ட கணக்கீட்டு வரலாறு அழிக்கப்படும். முதலில் காப்புப் பிரதியை உருவாக்கலாம்.'
            : 'This removes the calculation history stored on this device. You can copy a backup first.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(dialogContext).pop(false),
            child: Text(widget.strings.cancel),
          ),
          FilledButton.tonal(
            onPressed: () => Navigator.of(dialogContext).pop(true),
            child: Text(widget.strings.clearHistory),
          ),
        ],
      ),
    );
    if (approved != true || !mounted) return;

    final previous = List.of(widget.backend.history);
    widget.backend.clearHistory();
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(widget.strings.isTamil ? 'வரலாறு அழிக்கப்பட்டது.' : 'History cleared.'),
        action: SnackBarAction(
          label: widget.strings.undo,
          onPressed: () => widget.backend.restoreHistory(previous),
        ),
      ),
    );
  }

  Future<void> _resetVisualSettings() async {
    final approved = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: Text(widget.strings.resetVisualSettings),
        content: Text(widget.strings.resetVisualConfirm),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(dialogContext).pop(false),
            child: Text(widget.strings.cancel),
          ),
          FilledButton(
            onPressed: () => Navigator.of(dialogContext).pop(true),
            child: Text(widget.strings.restore),
          ),
        ],
      ),
    );
    if (approved == true) {
      widget.prefs.resetAppearance();
      _showMessage(widget.strings.settingsReset);
    }
  }

  @override
  Widget build(BuildContext context) {
    final tokens = DracoTokens.of(context);
    final p = widget.prefs;
    final b = widget.backend;
    final s = widget.strings;
    final q = _query.trim().toLowerCase();
    final bytes = b.estimatedPersistentBytes;
    final storageRatio = (bytes / DracoBackend.maxLocalDataBytes).clamp(0.0, 1.0).toDouble();

    return FloatingSection(
      id: 'settings-main',
      title: s.settings,
      subtitle: s.localOnly,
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
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
                borderSide: BorderSide.none,
              ),
            ),
          ),
          const SizedBox(height: 14),

          if (_matches(q, 'appearance theme classic draco light dark system', 'தோற்றம் தீம் வெளிச்சம் இருள்')) ...[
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

          if (_matches(q, 'language region english tamil system மொழி பகுதி தமிழ் ஆங்கிலம்', 'மொழி பகுதி தமிழ் ஆங்கிலம்')) ...[
            _sectionTitle(s.language, tokens),
            Wrap(
              spacing: 8,
              runSpacing: 8,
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

          if (_matches(q, 'accessibility reduced motion animation text scale size', 'அணுகல்தன்மை அசைவு எழுத்து அளவு')) ...[
            _sectionTitle(s.accessibility, tokens),
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(s.reducedMotion),
              subtitle: Text(s.isTamil ? 'அனிமேஷன்களைக் குறைக்கவும்' : 'Reduce non-essential animation'),
              value: p.reducedMotion,
              onChanged: p.setReducedMotion,
            ),
            Row(
              children: [
                Text(s.isTamil ? 'எழுத்து அளவு' : 'Text size'),
                Expanded(
                  child: Slider(
                    min: 0.85,
                    max: 1.35,
                    divisions: 10,
                    value: p.textScale,
                    onChanged: p.setTextScale,
                  ),
                ),
                Text('${(p.textScale * 100).round()}%'),
              ],
            ),
            const SizedBox(height: 16),
          ],

          if (_matches(q, 'storage local data app size limit history records clear', 'சேமிப்பு உள்ளூர் தரவு வரலாறு')) ...[
            _sectionTitle(s.storage, tokens),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: tokens.surfaceElevated,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: tokens.surfaceBorder),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(child: Text(s.estimatedStorage, style: TextStyle(color: tokens.textPrimary, fontWeight: FontWeight.w700))),
                      Text(_formatBytes(bytes), style: TextStyle(color: tokens.brand, fontWeight: FontWeight.w800)),
                    ],
                  ),
                  const SizedBox(height: 8),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(99),
                    child: LinearProgressIndicator(
                      value: storageRatio,
                      minHeight: 7,
                      backgroundColor: tokens.surfaceBorder,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Row(
                    children: [
                      Expanded(child: Text(s.storageLimit, style: TextStyle(color: tokens.textMuted, fontSize: 11))),
                      Text('${b.history.length}/60', style: TextStyle(color: tokens.textMuted, fontSize: 11)),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(s.localStorageNote, style: TextStyle(color: tokens.textMuted, fontSize: 11)),
                ],
              ),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                OutlinedButton.icon(
                  onPressed: _clearHistory,
                  icon: const Icon(Icons.delete_sweep_rounded, size: 17),
                  label: Text(s.clearHistory),
                ),
                OutlinedButton.icon(
                  onPressed: _resetVisualSettings,
                  icon: const Icon(Icons.restart_alt_rounded, size: 17),
                  label: Text(s.resetVisualSettings),
                ),
              ],
            ),
            const SizedBox(height: 16),
          ],

          if (_matches(q, 'backup recovery export import restore clipboard json', 'காப்பு மீட்டெடுப்பு ஏற்றுமதி இறக்குமதி')) ...[
            _sectionTitle(s.isTamil ? 'காப்புப்பிரதி மற்றும் மீட்டெடுப்பு' : 'Backup & Recovery', tokens),
            Text(
              s.isTamil
                  ? 'உங்கள் கணக்கீட்டு வரலாற்றை உரையாக காப்புப் பிரதி எடுத்து பின்னர் மீட்டமைக்கலாம்.'
                  : 'Copy your calculation history as a small text backup, then restore it on this or another device.',
              style: TextStyle(color: tokens.textMuted, fontSize: 12),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                FilledButton.tonalIcon(
                  onPressed: _copyBackup,
                  icon: const Icon(Icons.copy_all_rounded, size: 17),
                  label: Text(s.backup),
                ),
                OutlinedButton.icon(
                  onPressed: _restoreBackup,
                  icon: const Icon(Icons.restore_rounded, size: 17),
                  label: Text(s.restoreBackup),
                ),
              ],
            ),
            const SizedBox(height: 16),
          ],

          if (_matches(q, 'privacy permissions offline network camera location microphone contacts', 'தனியுரிமை அனுமதிகள் இணையம்')) ...[
            _sectionTitle(s.isTamil ? 'தனியுரிமை' : 'Privacy & Permissions', tokens),
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: Icon(Icons.offline_bolt_rounded, color: tokens.brand),
              title: Text(s.localOnly),
              subtitle: Text(s.localPrivacy),
            ),
            Text(
              s.isTamil
                  ? 'கணக்கீட்டிற்கு கேமரா, தொடர்புகள், இருப்பிடம் அல்லது மைக்ரோஃபோன் அனுமதிகள் தேவையில்லை.'
                  : 'The calculator does not request camera, contacts, location, or microphone permissions.',
              style: TextStyle(color: tokens.textMuted, fontSize: 11),
            ),
            const SizedBox(height: 16),
          ],

          if (_matches(q, 'performance battery memory network offline', 'செயல்திறன் மின்கலம் நினைவகம்')) ...[
            _sectionTitle(s.performance, tokens),
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: Icon(Icons.speed_rounded, color: tokens.brand),
              title: Text(s.isTamil ? 'உள்ளூர் கணக்கீடுகள்' : 'Local calculations'),
              subtitle: Text(s.isTamil
                  ? 'கணக்கீடுகள் சாதனத்திலேயே நடைபெறும்; பின்னணி ஒத்திசைவு இல்லை.'
                  : 'Calculations run on-device. No background sync or analytics workload.'),
            ),
            const SizedBox(height: 8),
          ],

          if (_matches(q, 'about version licenses legal draco calculator', 'பற்றி பதிப்பு உரிமம்')) ...[
            _sectionTitle(s.about, tokens),
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: Image.asset('ASSETS/APP_ICON.PNG', width: 40, height: 40),
              title: const Text('Draco Calculator'),
              subtitle: const Text('Version 5.0.0 · Offline-first calculator'),
            ),
            Text(
              s.isTamil
                  ? 'விஞ்ஞானக் கணக்கீடு, வரைபடம், அலகு மாற்றம் மற்றும் உள்ளூர் வரலாறு.'
                  : 'Scientific calculations, graphing, unit conversion, and local history.',
              style: TextStyle(color: tokens.textMuted, fontSize: 11),
            ),
          ],

          if (q.isNotEmpty && !_matches(
            q,
            'appearance theme classic draco light dark system language region english tamil accessibility reduced motion animation text scale size storage local data app size limit history records clear backup recovery export import restore clipboard json privacy permissions offline network camera location microphone contacts performance battery memory about version licenses legal draco calculator',
            'தோற்றம் தீம் வெளிச்சம் இருள் மொழி பகுதி தமிழ் ஆங்கிலம் அணுகல்தன்மை அசைவு எழுத்து அளவு சேமிப்பு உள்ளூர் தரவு வரலாறு காப்பு மீட்டெடுப்பு ஏற்றுமதி இறக்குமதி தனியுரிமை அனுமதிகள் செயல்திறன் மின்கலம் நினைவகம் பற்றி பதிப்பு உரிமம்',
          )) ...[
            const SizedBox(height: 24),
            Center(
              child: Text(
                s.isTamil ? 'பொருத்தமான அமைப்புகள் இல்லை' : 'No matching settings',
                style: TextStyle(color: tokens.textMuted),
              ),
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
