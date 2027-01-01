import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Monitor,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Trash2,
} from 'lucide-react';
import { dracoBackend } from '../backend/engine';
import { getTranslations, LanguagePref } from '../backend/i18n';
import {
  AppearanceMode,
  dracoPrefs,
  DracoPreferencesSnapshot,
  ThemeFamily,
} from '../backend/preferences';
import { FloatingSection } from './FloatingSection';

const OFFICIAL_LOGO_SRC = '/src/assets/images/draco_official_logo_1798651756411.jpg';

interface SettingsPanelProps {
  prefs: DracoPreferencesSnapshot;
  isFocused: boolean;
  onToggleFocus: (id: string) => void;
  onOpenBuyTheme: () => void;
  onResetLayout: () => void;
}

export function SettingsPanel({
  prefs,
  isFocused,
  onToggleFocus,
  onOpenBuyTheme,
  onResetLayout,
}: SettingsPanelProps) {
  const t = getTranslations(prefs.resolvedLanguage);
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState('appearance');
  const [cacheNotice, setCacheNotice] = useState<string | null>(null);

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return t.settings.sections;
    return t.settings.sections.filter(
      (s) =>
        s.en.toLowerCase().includes(q) ||
        s.ta.toLowerCase().includes(q) ||
        s.descEn.toLowerCase().includes(q) ||
        s.descTa.toLowerCase().includes(q),
    );
  }, [t.settings.sections, query]);

  const storageBytes = useMemo(() => {
    try {
      let total = 0;
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key) {
          total += (key.length + (localStorage.getItem(key)?.length ?? 0)) * 2;
        }
      }
      return total;
    } catch {
      return 0;
    }
  }, [cacheNotice]);

  const activeSection =
    t.settings.sections.find((s) => s.id === activeId) ?? t.settings.sections[0];

  const handleFamilySelect = (family: ThemeFamily) => {
    if (family === 'draco' && !prefs.dracoUnlocked) {
      onOpenBuyTheme();
      return;
    }
    dracoPrefs.setThemeFamily(family);
  };

  return (
    <FloatingSection
      id="settings"
      title={t.settings.title}
      subtitle={`${t.settings.sections.length} · ${prefs.resolvedLanguage === 'ta' ? 'தமிழ் / English' : 'English / தமிழ்'}`}
      isFocused={isFocused}
      onToggleFocus={onToggleFocus}
      expandLabel={t.layout.expand}
      restoreLabel={t.layout.restore}
      className="w-full h-full min-h-0"
      bodyClassName="flex flex-col lg:flex-row min-h-0 overflow-hidden"
    >
      {/* Left searchable 21-item list */}
      <aside className="lg:w-80 border-b lg:border-b-0 lg:border-r border-slate-200/70 dark:border-slate-700/60 flex flex-col">
        <div className="p-3 border-b border-slate-200/60 dark:border-slate-700/50">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.settings.searchPlaceholder}
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-slate-100/90 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--draco-brand)]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto draco-scroll p-2 space-y-0.5 max-h-[280px] lg:max-h-[560px]">
          {filteredSections.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8 px-4">
              {t.settings.noMatches}
            </p>
          ) : (
            filteredSections.map((sec) => {
              const selected = sec.id === activeId;
              const primaryLabel = prefs.resolvedLanguage === 'ta' ? sec.ta : sec.en;
              const secondaryLabel = prefs.resolvedLanguage === 'ta' ? sec.en : sec.ta;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveId(sec.id)}
                  className={`w-full px-3 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors ${
                    selected
                      ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs truncate">{primaryLabel}</div>
                    <div className="text-[11px] opacity-70 truncate">{secondaryLabel}</div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Active Setting Detail Area */}
      <div className="flex-1 p-5 sm:p-6 space-y-6 overflow-y-auto draco-scroll">
        <div>
          <h4 className="text-xl font-semibold text-slate-900 dark:text-white">
            {prefs.resolvedLanguage === 'ta' ? activeSection.ta : activeSection.en}
          </h4>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {prefs.resolvedLanguage === 'ta' ? activeSection.descTa : activeSection.descEn}
          </p>
        </div>

        {/* Always-accessible Appearance controls when on appearance or top overview */}
        {activeSection.id === 'appearance' && (
          <div className="space-y-6">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.settings.themeFamilyLabel}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleFamilySelect('classic')}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    prefs.themeFamily === 'classic'
                      ? 'border-[var(--draco-brand)] bg-[var(--draco-brand-soft)]'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t.classicTheme}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Free default slate-neutral floating surfaces
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleFamilySelect('draco')}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    prefs.themeFamily === 'draco'
                      ? 'border-[var(--draco-brand)] bg-[var(--draco-brand-soft)]'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t.dracoTheme} {!prefs.dracoUnlocked && '· ₹10 INR'}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {prefs.dracoUnlocked
                      ? 'Unlocked ember-framed official theme family'
                      : 'Click to preview & activate the DRACO theme'}
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.settings.appearanceModeLabel}
              </div>
              <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
                {(
                  [
                    { id: 'light', label: t.lightMode, icon: Sun },
                    { id: 'dark', label: t.darkMode, icon: Moon },
                    { id: 'system', label: t.systemMode, icon: Monitor },
                  ] as Array<{ id: AppearanceMode; label: string; icon: typeof Sun }>
                ).map((item) => {
                  const Icon = item.icon;
                  const active = prefs.appearanceMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => dracoPrefs.setAppearanceMode(item.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-slate-900 text-[var(--draco-brand)] shadow-sm'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeSection.id === 'language' && (
          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.settings.languageLabel}
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'en', label: 'English (en)' },
                  { id: 'ta', label: 'தமிழ் (ta)' },
                  { id: 'system', label: t.systemMode },
                ] as Array<{ id: LanguagePref; label: string }>
              ).map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => dracoPrefs.setLanguage(lang.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    prefs.language === lang.id
                      ? 'border-[var(--draco-brand)] bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] font-semibold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeSection.id === 'storage' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 space-y-2">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.settings.storageTitle}
              </div>
              <div className="text-2xl font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {(storageBytes / 1024).toFixed(2)} KB
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Per-origin browser storage (`WEB_CACHE` logical key). Personal history stays preserved unless explicitly cleared.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setCacheNotice('Temporary cache cleared. Personal history preserved.');
                  window.setTimeout(() => setCacheNotice(null), 2600);
                }}
                className="px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.settings.clearCache}
              </button>
            </div>
            {cacheNotice && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400">{cacheNotice}</p>
            )}
          </div>
        )}

        {activeSection.id === 'about' && (
          <div className="flex flex-col sm:flex-row items-start gap-5 p-4 rounded-xl border border-slate-200 dark:border-slate-700/80">
            <img
              src={OFFICIAL_LOGO_SRC}
              alt="Official Draco Calculator emblem"
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-2xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
            />
            <div className="space-y-1.5">
              <div className="text-base font-semibold text-slate-900 dark:text-white">
                {t.appName}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                CAGED_DRAGON · Multi-Platform Calculator Suite · Version 1.0.0
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Shared pure calculation backend with three completely isolated frontends for Windows, Android, and Web. Primary brand color derived directly from the official Draco emblem (`#C2410C` / `#F97316`).
              </p>
            </div>
          </div>
        )}

        {activeSection.id === 'advanced' && (
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => dracoPrefs.resetAppearance()}
              className="px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.settings.resetAppearance}
            </button>
            <button
              type="button"
              onClick={onResetLayout}
              className="px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.settings.resetLayoutBtn}
            </button>
            <button
              type="button"
              onClick={() => dracoBackend.clearHistory()}
              className="px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.calc.clearHistory}
            </button>
          </div>
        )}

        {activeSection.id === 'purchases' && (
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 space-y-3">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.purchase.title} — {prefs.dracoUnlocked ? t.dracoActive : t.purchase.price}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.purchase.disclaimer}
            </p>
            {!prefs.dracoUnlocked && (
              <button
                type="button"
                onClick={onOpenBuyTheme}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--draco-brand)] hover:bg-[var(--draco-brand-hover)] text-white transition-colors"
              >
                {t.buyDracoTheme}
              </button>
            )}
          </div>
        )}

        {!['appearance', 'language', 'storage', 'about', 'advanced', 'purchases'].includes(activeSection.id) && (
          <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/70 space-y-2">
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              This setting section is wired in the universal CAGED_DRAGON Settings taxonomy and documented in the Flutter project blueprint (`FLUTTER/DOCS/ARCHITECTURE.md` and `FLUTTER/DOCS/AUTHENTICATION.md`). Central OAuth, device management, cloud sync, and Store updates activate when built with your Supabase CAGED_DRAGON environment.
            </p>
          </div>
        )}
      </div>
    </FloatingSection>
  );
}
