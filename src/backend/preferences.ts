import { LanguagePref, resolveLanguage, ResolvedLanguage } from './i18n';

export type ThemeFamily = 'classic' | 'draco';
export type AppearanceMode = 'light' | 'dark' | 'system';
export type ProfileVisibility = 'private' | 'registered' | 'connections' | 'public';

export interface DracoPreferencesSnapshot {
  themeFamily: ThemeFamily;
  appearanceMode: AppearanceMode;
  resolvedDark: boolean;
  language: LanguagePref;
  resolvedLanguage: ResolvedLanguage;
  dracoUnlocked: boolean;
  leftRailCollapsed: boolean;
  displayName: string;
  username: string;
  email: string;
  visibility: ProfileVisibility;
  linkedCentralAccount: boolean;
  reducedMotion: boolean;
}

const PREF_KEY = 'draco_calculator_preferences_v2';

type PrefListener = (snap: DracoPreferencesSnapshot) => void;

class DracoPreferencesService {
  private themeFamily: ThemeFamily = 'classic';
  private appearanceMode: AppearanceMode = 'light';
  private language: LanguagePref = 'en';
  private dracoUnlocked = false;
  private leftRailCollapsed = false;
  private displayName = 'Draco User';
  private username = 'draco_user';
  private email = 'local@draco.device';
  private visibility: ProfileVisibility = 'private';
  private linkedCentralAccount = false;
  private reducedMotion = false;
  private listeners = new Set<PrefListener>();

  constructor() {
    this.hydrate();
    this.applyDomAttributes();

    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener?.('change', () => {
        if (this.appearanceMode === 'system') {
          this.applyDomAttributes();
          this.emit();
        }
      });
    }
  }

  private hydrate(): void {
    try {
      const raw = localStorage.getItem(PREF_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.themeFamily === 'classic' || data.themeFamily === 'draco') this.themeFamily = data.themeFamily;
      if (data.appearanceMode === 'light' || data.appearanceMode === 'dark' || data.appearanceMode === 'system') {
        this.appearanceMode = data.appearanceMode;
      }
      if (data.language === 'en' || data.language === 'ta' || data.language === 'system') {
        this.language = data.language;
      }
      if (typeof data.dracoUnlocked === 'boolean') this.dracoUnlocked = data.dracoUnlocked;
      if (typeof data.leftRailCollapsed === 'boolean') this.leftRailCollapsed = data.leftRailCollapsed;
      if (typeof data.displayName === 'string' && data.displayName.trim()) this.displayName = data.displayName;
      if (typeof data.username === 'string' && data.username.trim()) this.username = data.username;
      if (typeof data.email === 'string' && data.email.trim()) this.email = data.email;
      if (['private', 'registered', 'connections', 'public'].includes(data.visibility)) {
        this.visibility = data.visibility;
      }
      if (typeof data.reducedMotion === 'boolean') this.reducedMotion = data.reducedMotion;
    } catch {
      // Ignore storage access errors
    }
  }

  private persist(): void {
    try {
      localStorage.setItem(
        PREF_KEY,
        JSON.stringify({
          themeFamily: this.themeFamily,
          appearanceMode: this.appearanceMode,
          language: this.language,
          dracoUnlocked: this.dracoUnlocked,
          leftRailCollapsed: this.leftRailCollapsed,
          displayName: this.displayName,
          username: this.username,
          email: this.email,
          visibility: this.visibility,
          reducedMotion: this.reducedMotion,
        }),
      );
    } catch {
      // Ignore storage access errors
    }
  }

  private computeDark(): boolean {
    if (this.appearanceMode === 'dark') return true;
    if (this.appearanceMode === 'light') return false;
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  }

  private applyDomAttributes(): void {
    if (typeof document === 'undefined') return;
    const isDark = this.computeDark();
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute(
      'data-theme-family',
      this.dracoUnlocked ? this.themeFamily : 'classic',
    );
    document.documentElement.setAttribute('lang', resolveLanguage(this.language));
  }

  public getSnapshot(): DracoPreferencesSnapshot {
    return {
      themeFamily: this.dracoUnlocked ? this.themeFamily : 'classic',
      appearanceMode: this.appearanceMode,
      resolvedDark: this.computeDark(),
      language: this.language,
      resolvedLanguage: resolveLanguage(this.language),
      dracoUnlocked: this.dracoUnlocked,
      leftRailCollapsed: this.leftRailCollapsed,
      displayName: this.displayName,
      username: this.username,
      email: this.email,
      visibility: this.visibility,
      linkedCentralAccount: this.linkedCentralAccount,
      reducedMotion: this.reducedMotion,
    };
  }

  public subscribe(listener: PrefListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((l) => l(snap));
  }

  public setThemeFamily(family: ThemeFamily): void {
    if (family === 'draco' && !this.dracoUnlocked) return;
    this.themeFamily = family;
    this.applyDomAttributes();
    this.persist();
    this.emit();
  }

  public unlockDracoThemePreview(): void {
    this.dracoUnlocked = true;
    this.themeFamily = 'draco';
    this.applyDomAttributes();
    this.persist();
    this.emit();
  }

  public setAppearanceMode(mode: AppearanceMode): void {
    this.appearanceMode = mode;
    this.applyDomAttributes();
    this.persist();
    this.emit();
  }

  public setLanguage(lang: LanguagePref): void {
    this.language = lang;
    this.applyDomAttributes();
    this.persist();
    this.emit();
  }

  public setLeftRailCollapsed(collapsed: boolean): void {
    this.leftRailCollapsed = collapsed;
    this.persist();
    this.emit();
  }

  public updateProfile(patch: Partial<{ displayName: string; username: string; visibility: ProfileVisibility }>): void {
    if (patch.displayName !== undefined) this.displayName = patch.displayName.trim() || 'Draco User';
    if (patch.username !== undefined) this.username = patch.username.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase() || 'draco_user';
    if (patch.visibility !== undefined) this.visibility = patch.visibility;
    this.persist();
    this.emit();
  }

  public setReducedMotion(value: boolean): void {
    this.reducedMotion = value;
    this.persist();
    this.emit();
  }

  public resetAppearance(): void {
    this.themeFamily = 'classic';
    this.appearanceMode = 'light';
    this.applyDomAttributes();
    this.persist();
    this.emit();
  }
}

export const dracoPrefs = new DracoPreferencesService();
