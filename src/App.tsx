/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  BadgePercent,
  CalendarClock,
  Calculator,
  Check,
  Clock,
  Coins,
  Copy,
  Database,
  FileCode2,
  Gauge,
  Globe,
  HeartPulse,
  Landmark,
  LayoutGrid,
  LineChart as LineChartIcon,
  Menu,
  Monitor,
  Moon,
  Palette,
  Percent,
  RotateCcw,
  Ruler,
  Settings,
  Smartphone,
  Square,
  Sun,
  Thermometer,
  X,
} from 'lucide-react';
import { dracoBackend } from './backend/engine';
import { getTranslations } from './backend/i18n';
import { dracoPrefs, DracoPreferencesSnapshot } from './backend/preferences';
import { DracoBackendSnapshot, HistoryEntry } from './backend/types';
import { AndroidDracoApp } from './frontends/android/AndroidDracoApp';
import { WebDracoApp } from './frontends/web/WebDracoApp';
import { WindowsDracoApp } from './frontends/windows/WindowsDracoApp';
import { FlutterCodeView } from './flutter/FlutterCodeView';
import { ClassicHomeCalculator } from './shell/ClassicHomeCalculator';
import { GraphingCalculator } from './shell/GraphingCalculator';
import { HistoryPanel } from './shell/HistoryPanel';
import { ProfilePanel } from './shell/ProfilePanel';
import { SettingsPanel } from './shell/SettingsPanel';
import { TiledLogoBackdrop } from './shell/TiledLogoBackdrop';
import { usePresence } from './shell/usePresence';
import { VariantCalcId, VariantCalculator } from './shell/VariantCalculators';

type ActiveView =
  | 'home'
  | 'graph'
  | VariantCalcId
  | 'windows'
  | 'android'
  | 'web'
  | 'flutter'
  | 'settings';

const OFFICIAL_LOGO_SRC = '/src/assets/images/draco_official_logo_1798651756411.jpg';

export default function App() {
  const [prefs, setPrefs] = useState<DracoPreferencesSnapshot>(() => dracoPrefs.getSnapshot());
  const [calcSnap, setCalcSnap] = useState<DracoBackendSnapshot>(() => dracoBackend.getSnapshot());
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [layoutResetKey, setLayoutResetKey] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modesOpen, setModesOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [sciExpanded, setSciExpanded] = useState(false);
  const [showMemory, setShowMemory] = useState(false);
  const [copied, setCopied] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [buyModalOpen, setBuyModalOpen] = useState(false);

  const modesPresence = usePresence(modesOpen, 170);
  const menuPresence = usePresence(mobileMenuOpen, 200);
  const historyPresence = usePresence(historyOpen, 200);
  const profilePresence = usePresence(profileOpen, 180);
  const buyPresence = usePresence(buyModalOpen, 180);

  const modesBtnRef = useRef<HTMLButtonElement>(null);
  const modesPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => dracoPrefs.subscribe(setPrefs), []);
  useEffect(() => dracoBackend.subscribe(setCalcSnap), []);

  useEffect(() => {
    if (!modesOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (modesPopoverRef.current?.contains(target) || modesBtnRef.current?.contains(target)) {
        return;
      }
      setModesOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [modesOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (buyModalOpen) setBuyModalOpen(false);
        else if (profileOpen) setProfileOpen(false);
        else if (historyOpen) setHistoryOpen(false);
        else if (modesOpen) setModesOpen(false);
        else if (mobileMenuOpen) setMobileMenuOpen(false);
        else if (focusedId) setFocusedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusedId, profileOpen, historyOpen, buyModalOpen, modesOpen, mobileMenuOpen]);

  const t = getTranslations(prefs.resolvedLanguage);
  const isTa = prefs.resolvedLanguage === 'ta';

  const initials = prefs.displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const toggleFocus = (id: string) => {
    setFocusedId((prev) => (prev === id ? null : id));
  };

  const resetLayout = () => {
    setFocusedId(null);
    setLayoutResetKey((k) => k + 1);
  };

  const switchView = (next: ActiveView) => {
    setActiveView(next);
    setFocusedId(null);
    setMobileMenuOpen(false);
    setModesOpen(false);
    setHistoryOpen(false);
  };

  const recallHistoryEntry = (entry: HistoryEntry) => {
    dracoBackend.recallHistory(entry);
    setActiveView('home');
    setFocusedId(null);
    setHistoryOpen(false);
  };

  const copyHomeResult = async () => {
    const snap = dracoBackend.getSnapshot();
    const text = snap.livePreview && !snap.justEvaluated ? snap.livePreview : snap.result;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const primaryItems: Array<{ id: ActiveView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: isTa ? 'கணிப்பான்' : 'Calculator', icon: Calculator },
    { id: 'graph', label: isTa ? 'வரைபடம்' : 'Graphing', icon: LineChartIcon },
    { id: 'temperature', label: isTa ? 'வெப்பநிலை' : 'Temperature', icon: Thermometer },
    { id: 'pressure', label: isTa ? 'அழுத்தம்' : 'Pressure', icon: Gauge },
    { id: 'area', label: isTa ? 'பரப்பளவு' : 'Area', icon: Square },
    { id: 'measurements', label: isTa ? 'அளவீடுகள்' : 'Measurements', icon: Ruler },
    { id: 'data', label: isTa ? 'தரவு' : 'Data', icon: Database },
    { id: 'bmi', label: 'BMI', icon: HeartPulse },
    { id: 'currency', label: isTa ? 'நாணயம்' : 'Currency', icon: Coins },
    { id: 'age', label: isTa ? 'வயது' : 'Age', icon: CalendarClock },
    { id: 'discount', label: isTa ? 'தள்ளுபடி' : 'Discount', icon: BadgePercent },
    { id: 'loan', label: isTa ? 'கடன் / EMI' : 'Loan / EMI', icon: Landmark },
    { id: 'percentage', label: isTa ? 'சதவீதம்' : 'Percentage', icon: Percent },
  ];

  const platformItems: Array<{ id: ActiveView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'windows', label: t.platforms.windows, icon: Monitor },
    { id: 'android', label: t.platforms.android, icon: Smartphone },
    { id: 'web', label: t.platforms.web, icon: Globe },
    { id: 'flutter', label: t.platforms.flutter, icon: FileCode2 },
    { id: 'settings', label: t.platforms.settings, icon: Settings },
  ];

  const isVariant = (v: ActiveView): v is VariantCalcId =>
    [
      'temperature',
      'pressure',
      'area',
      'bmi',
      'currency',
      'measurements',
      'data',
      'age',
      'discount',
      'loan',
      'percentage',
    ].includes(v);

  return (
    <div className="h-dvh w-full overflow-hidden relative text-slate-900 dark:text-slate-100">
      <TiledLogoBackdrop themeFamily={prefs.themeFamily} dark={prefs.resolvedDark} />

      <div className="relative z-10 h-full w-full flex flex-col p-2.5 gap-2.5 [@media(max-height:580px)]:p-1.5 [@media(max-height:580px)]:gap-1.5 overflow-hidden">
        {/* Single Top Floating Header: Menu · Profile · Calculator Modes · Expand Scientific  <space>  Language · Theme/Mode */}
        <header className="relative z-30 h-12 [@media(max-height:580px)]:h-10 shrink-0 flex items-center justify-between gap-2 min-w-0">
          {/* Left Group: Single merged menu at top-left-most, Profile icon, Calculator modes, Expand scientific */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 h-full">
            <div className="draco-floating-surface rounded-2xl h-full px-1.5 flex items-center gap-1 sm:gap-1.5 shrink-0">
              {/* 1. Single merged Menu / More button (top-left-most) */}
              <button
                type="button"
                onClick={() => {
                  setModesOpen(false);
                  setHistoryOpen(false);
                  setMobileMenuOpen((v) => !v);
                }}
                aria-label={t.layout.menu}
                title={t.layout.menu}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10"
              >
                <Menu className="w-4 h-4" />
              </button>

              {/* 2. Profile Icon */}
              <button
                type="button"
                onClick={() => {
                  setModesOpen(false);
                  setProfileOpen(true);
                }}
                aria-label={t.platforms.profile}
                title={t.platforms.profile}
                className="w-8 h-8 rounded-full bg-[var(--draco-brand)] text-white text-xs font-semibold flex items-center justify-center hover:opacity-90"
              >
                {initials}
              </button>

              {/* 3. Calculator Modes (grid popup) */}
              <button
                ref={modesBtnRef}
                type="button"
                onClick={() => setModesOpen((v) => !v)}
                aria-label={isTa ? 'கணிப்பான் முறைகள்' : 'Calculator modes'}
                aria-haspopup="dialog"
                aria-expanded={modesOpen}
                title={isTa ? 'கணிப்பான் முறைகள்' : 'Calculator modes'}
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                  modesOpen
                    ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)]'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>

              {/* 4. Expand Scientific Keypad (±×=) */}
              <button
                type="button"
                onClick={() => {
                  setModesOpen(false);
                  if (activeView !== 'home') {
                    setActiveView('home');
                    setSciExpanded(true);
                  } else {
                    setSciExpanded((v) => !v);
                  }
                }}
                aria-label={isTa ? 'அறிவியல் விசைப்பலகை' : 'Expand scientific keypad'}
                aria-pressed={activeView === 'home' && sciExpanded}
                title={isTa ? 'அறிவியல் விசைப்பலகை' : 'Expand scientific keypad (sin, cos, brackets)'}
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                  activeView === 'home' && sciExpanded
                    ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)]'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10'
                }`}
              >
                <SciToggleIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Group: Language · Theme/Mode */}
          <div className="draco-floating-surface rounded-2xl h-full px-1.5 sm:px-2 flex items-center gap-1 sm:gap-1.5 shrink-0">
            {focusedId && (
              <button
                type="button"
                onClick={resetLayout}
                className="h-8 px-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-1 bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.layout.resetLayout}</span>
              </button>
            )}

            <div className="flex items-center p-0.5 rounded-xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/70 dark:border-slate-700/60">
              <button
                type="button"
                onClick={() => dracoPrefs.setLanguage('en')}
                className={`px-2 py-1 rounded-lg text-[11px] font-medium ${
                  prefs.resolvedLanguage === 'en'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => dracoPrefs.setLanguage('ta')}
                className={`px-2 py-1 rounded-lg text-[11px] font-medium ${
                  prefs.resolvedLanguage === 'ta'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                தமிழ்
              </button>
            </div>

            <button
              type="button"
              onClick={() => dracoPrefs.setAppearanceMode(prefs.resolvedDark ? 'light' : 'dark')}
              aria-label="Toggle light or dark mode"
              className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10"
            >
              {prefs.resolvedDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {/* Calculator Modes Floating Popover (anchored under top-left Calculator Modes button) */}
          {modesPresence.mounted && (
            <div
              ref={modesPopoverRef}
              role="dialog"
              aria-label={isTa ? 'கணிப்பான் முறைகள்' : 'Calculator modes'}
              className={`absolute left-0 top-14 [@media(max-height:580px)]:top-11 z-50 w-[min(320px,calc(100vw-1.25rem))] draco-floating-surface rounded-2xl p-3 shadow-2xl border border-slate-300/60 dark:border-white/10 max-h-[calc(100dvh-5rem)] overflow-y-auto ${
                modesPresence.state === 'enter' ? 'draco-pop-enter' : 'draco-pop-exit'
              }`}
            >
              <div className="flex items-center justify-between mb-2 px-0.5">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  {isTa ? 'கணிப்பான் முறைகள்' : 'Calculator Modes'}
                </span>
                <button
                  type="button"
                  onClick={() => setModesOpen(false)}
                  aria-label="Close calculator modes"
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/60 dark:hover:bg-white/10"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {primaryItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => switchView(item.id)}
                      className={`h-9 px-2.5 rounded-xl flex items-center gap-2 text-xs transition-colors ${
                        active
                          ? 'bg-[var(--draco-brand)] text-white font-semibold'
                          : 'bg-slate-100/85 dark:bg-white/8 text-slate-700 dark:text-slate-200 hover:bg-[var(--draco-brand-soft)] hover:text-[var(--draco-brand)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </header>

        {/* Main Non-Scrollable Unified Workspace Row (all screens share the same full-width frameless layout) */}
        <div className="flex-1 min-h-0 flex items-stretch gap-2.5 overflow-hidden">
          <main className="flex-1 min-w-0 min-h-0 h-full overflow-hidden flex flex-col">
            <div
              key={activeView}
              className="draco-fade-page flex-1 min-h-0 h-full flex flex-col overflow-hidden"
            >
              {activeView === 'home' && (
                <ClassicHomeCalculator
                  focusedId={focusedId}
                  onToggleFocus={toggleFocus}
                  layoutResetKey={layoutResetKey}
                  sciExpanded={sciExpanded}
                  showMemory={showMemory}
                  onOpenHistory={() => {
                    setModesOpen(false);
                    setMobileMenuOpen(false);
                    setHistoryOpen(true);
                  }}
                />
              )}

            {activeView === 'graph' && (
              <GraphingCalculator
                focusedId={focusedId}
                onToggleFocus={toggleFocus}
                expandLabel={t.layout.expand}
                restoreLabel={t.layout.restore}
                isTamil={isTa}
                dark={prefs.resolvedDark}
              />
            )}

            {isVariant(activeView) && (
              <VariantCalculator
                variant={activeView}
                focusedId={focusedId}
                onToggleFocus={toggleFocus}
                expandLabel={t.layout.expand}
                restoreLabel={t.layout.restore}
                isTamil={isTa}
              />
            )}

            {activeView === 'windows' && (
              <WindowsDracoApp
                focusedId={focusedId}
                onToggleFocus={toggleFocus}
                layoutResetKey={layoutResetKey}
              />
            )}

            {activeView === 'android' && (
              <AndroidDracoApp focusedId={focusedId} onToggleFocus={toggleFocus} />
            )}

            {activeView === 'web' && (
              <WebDracoApp
                focusedId={focusedId}
                onToggleFocus={toggleFocus}
                layoutResetKey={layoutResetKey}
              />
            )}

            {activeView === 'flutter' && (
              <FlutterCodeView
                focusedId={focusedId}
                onToggleFocus={toggleFocus}
                expandLabel={t.layout.expand}
                restoreLabel={t.layout.restore}
              />
            )}

            {activeView === 'settings' && (
              <SettingsPanel
                prefs={prefs}
                isFocused={focusedId === 'settings'}
                onToggleFocus={toggleFocus}
                onOpenBuyTheme={() => setBuyModalOpen(true)}
                onResetLayout={resetLayout}
              />
            )}
            </div>
          </main>
        </div>
      </div>

      {/* Unified Menu / More Drawer (no Calculator Modes list — owned by the header modes button) */}
      {menuPresence.mounted && (
        <div
          className={`fixed inset-0 z-50 flex bg-black/40 backdrop-blur-xs overflow-hidden ${
            menuPresence.state === 'enter' ? 'draco-backdrop-enter' : 'draco-backdrop-exit'
          }`}
        >
          <div
            role="dialog"
            aria-label={t.layout.menu}
            className={`draco-floating-surface w-72 h-full p-3 flex flex-col justify-between gap-2.5 rounded-r-2xl overflow-hidden ${
              menuPresence.state === 'enter' ? 'draco-drawer-enter' : 'draco-drawer-exit'
            }`}
          >
            <div className="flex flex-col gap-2.5 min-h-0 overflow-y-auto pr-0.5">
              <div className="px-1 pb-2 border-b border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={OFFICIAL_LOGO_SRC}
                    alt="Draco Calculator crest"
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-lg object-cover shrink-0"
                  />
                  <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {t.appName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* History Trigger */}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setHistoryOpen(true);
                }}
                className="h-10 px-3 rounded-xl flex items-center justify-between gap-2 text-xs font-medium bg-slate-100/85 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-[var(--draco-brand-soft)] hover:text-[var(--draco-brand)] transition-colors shrink-0"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Clock className="w-4 h-4 shrink-0 text-[var(--draco-brand)]" />
                  <span className="truncate">{isTa ? 'வரலாறு' : 'History'}</span>
                </span>
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-white/12 text-slate-600 dark:text-slate-300">
                  {calcSnap.history.length}
                </span>
              </button>

              {activeView === 'home' && (
                <div className="grid grid-cols-2 gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      void copyHomeResult();
                      setMobileMenuOpen(false);
                    }}
                    className="h-9 px-2.5 rounded-xl flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 bg-slate-100/70 dark:bg-white/5 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
                    <span className="truncate">{copied ? t.calc.copied : t.calc.copy}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMemory((v) => !v);
                      setMobileMenuOpen(false);
                    }}
                    className={`h-9 px-2.5 rounded-xl flex items-center justify-between gap-1 text-xs transition-colors ${
                      showMemory
                        ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] font-semibold'
                        : 'text-slate-700 dark:text-slate-200 bg-slate-100/70 dark:bg-white/5 hover:bg-slate-200/70 dark:hover:bg-white/10'
                    }`}
                  >
                    <span className="truncate">{isTa ? 'நினைவகம்' : 'Memory'}</span>
                    <span className="text-[10px] font-mono">{showMemory ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              )}

              {!prefs.dracoUnlocked && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setBuyModalOpen(true);
                  }}
                  className="h-9 px-3 rounded-xl flex items-center gap-2 text-xs font-semibold bg-[var(--draco-brand)] hover:bg-[var(--draco-brand-hover)] text-white transition-colors shrink-0"
                >
                  <Palette className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.buyDracoTheme}</span>
                </button>
              )}

              {/* Platforms & Settings */}
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/60 flex flex-col gap-1.5 shrink-0">
                <div className="px-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {isTa ? 'தளங்கள் & அமைப்புகள்' : 'Platforms & Settings'}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {platformItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeView === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => switchView(item.id)}
                        className={`h-9 px-2.5 rounded-xl flex items-center gap-2 text-xs transition-colors ${
                          active
                            ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] font-semibold'
                            : 'text-slate-600 dark:text-slate-300 bg-slate-100/60 dark:bg-white/5 hover:bg-slate-200/70 dark:hover:bg-white/10'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/60 px-1 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
              <span>{prefs.themeFamily === 'draco' ? t.dracoActive : t.classicTheme}</span>
              <span>{prefs.resolvedDark ? t.darkMode : t.lightMode} · v1.0.0</span>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss drawer"
            className="flex-1"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {historyPresence.mounted && (
        <HistoryPanel
          entries={calcSnap.history}
          state={historyPresence.state}
          isTamil={isTa}
          onClose={() => setHistoryOpen(false)}
          onRecall={recallHistoryEntry}
        />
      )}

      {profilePresence.mounted && (
        <ProfilePanel
          prefs={prefs}
          state={profilePresence.state}
          onClose={() => setProfileOpen(false)}
          onOpenSettings={() => {
            setProfileOpen(false);
            switchView('settings');
          }}
        />
      )}

      {buyPresence.mounted && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs ${
            buyPresence.state === 'enter' ? 'draco-backdrop-enter' : 'draco-backdrop-exit'
          }`}
        >
          <div
            className={`draco-floating-surface rounded-2xl w-full max-w-md overflow-hidden ${
              buyPresence.state === 'enter' ? 'draco-pop-enter' : 'draco-pop-exit'
            }`}
          >
            <div className="px-5 py-4 border-b border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={OFFICIAL_LOGO_SRC}
                  alt="Draco Calculator emblem"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-xl object-cover shrink-0"
                />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t.purchase.title}
                  </h3>
                  <div className="text-xs text-[var(--draco-brand)] font-semibold">
                    {t.purchase.price}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBuyModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/60 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {t.purchase.subtitle}
              </p>
              <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {t.purchase.benefitsTitle}
                </div>
                <p>· {t.purchase.benefit1}</p>
                <p>· {t.purchase.benefit2}</p>
                <p>· {t.purchase.benefit3}</p>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.purchase.disclaimer}
              </p>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setBuyModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                >
                  {t.purchase.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    dracoPrefs.unlockDracoThemePreview();
                    setBuyModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--draco-brand)] hover:bg-[var(--draco-brand-hover)] text-white"
                >
                  {t.purchase.activateLocal}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SciToggleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 7h5" />
      <path d="M7.5 4.5v5" />
      <path d="M14 7h5" />
      <path d="M5.5 14.5l4 4" />
      <path d="M9.5 14.5l-4 4" />
      <path d="M14 15h5" />
      <path d="M14 18.5h5" />
    </svg>
  );
}
