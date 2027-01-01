import React, { useState } from 'react';
import { MessageSquare, Settings, Star, X } from 'lucide-react';
import { getTranslations } from '../backend/i18n';
import {
  dracoPrefs,
  DracoPreferencesSnapshot,
  ProfileVisibility,
} from '../backend/preferences';

const OFFICIAL_LOGO_SRC = '/src/assets/images/draco_official_logo_1798651756411.jpg';

interface ProfilePanelProps {
  prefs: DracoPreferencesSnapshot;
  state?: 'enter' | 'exit';
  onClose: () => void;
  onOpenSettings: () => void;
}

export function ProfilePanel({ prefs, state = 'enter', onClose, onOpenSettings }: ProfilePanelProps) {
  const t = getTranslations(prefs.resolvedLanguage);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const initials = prefs.displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const submitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const existing = JSON.parse(localStorage.getItem('draco_feedback_local') || '[]');
      existing.unshift({
        product: 'draco_calculator',
        version: '1.0.0',
        rating,
        comment,
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem('draco_feedback_local', JSON.stringify(existing.slice(0, 20)));
    } catch {
      // Ignore storage errors
    }
    setSubmittedMsg(t.feedback.submitted);
    setComment('');
    window.setTimeout(() => {
      setSubmittedMsg(null);
      setFeedbackOpen(false);
    }, 1600);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-start p-4 bg-black/35 backdrop-blur-xs ${
        state === 'enter' ? 'draco-backdrop-enter' : 'draco-backdrop-exit'
      }`}
    >
      <div
        className={`draco-floating-surface rounded-2xl w-full max-w-md overflow-hidden mt-12 ${
          state === 'enter' ? 'draco-pop-enter' : 'draco-pop-exit'
        }`}
      >
        <div className="px-5 py-3.5 border-b border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {t.profile.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/60 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto draco-scroll">
          {/* Identity Header */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-[var(--draco-brand)] text-white font-semibold flex items-center justify-center text-sm shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-base font-semibold text-slate-900 dark:text-white truncate">
                {prefs.displayName}
              </div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                @{prefs.username} · {prefs.email}
              </div>
            </div>
          </div>

          {/* Editable Display Name & Username */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t.profile.displayName}</span>
              <input
                type="text"
                value={prefs.displayName}
                onChange={(e) => dracoPrefs.updateProfile({ displayName: e.target.value })}
                className="w-full h-9 px-3 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t.profile.username}</span>
              <input
                type="text"
                value={prefs.username}
                onChange={(e) => dracoPrefs.updateProfile({ username: e.target.value })}
                className="w-full h-9 px-3 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white"
              />
            </label>
          </div>

          {/* Visibility Control */}
          <label className="block space-y-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.profile.visibility}</span>
            <select
              value={prefs.visibility}
              onChange={(e) => dracoPrefs.updateProfile({ visibility: e.target.value as ProfileVisibility })}
              className="w-full h-9 px-3 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            >
              <option value="private">{t.profile.visibilityPrivate}</option>
              <option value="registered">{t.profile.visibilityRegistered}</option>
              <option value="connections">{t.profile.visibilityConnections}</option>
              <option value="public">{t.profile.visibilityPublic}</option>
            </select>
          </label>

          {/* Actions */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-2.5 text-sm text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-white/5 transition-colors"
            >
              <Settings className="w-4 h-4 text-[var(--draco-brand)]" />
              {t.profile.openSettings}
            </button>
            <button
              type="button"
              onClick={() => setFeedbackOpen((v) => !v)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-2.5 text-sm text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-white/5 transition-colors"
            >
              <MessageSquare className="w-4 h-4 text-[var(--draco-brand)]" />
              {t.profile.rateFeedback}
            </button>
          </div>

          {feedbackOpen && (
            <form onSubmit={submitFeedback} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                {t.feedback.title}
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`${star} stars`}
                    className="p-1"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= rating
                          ? 'fill-[var(--draco-brand)] text-[var(--draco-brand)]'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={2}
                placeholder={t.feedback.commentPlaceholder}
                className="w-full p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
              {submittedMsg ? (
                <p className="text-xs text-emerald-600 dark:text-emerald-400">{submittedMsg}</p>
              ) : (
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setFeedbackOpen(false)}
                    className="px-3 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
                  >
                    {t.feedback.later}
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-md text-xs font-semibold bg-[var(--draco-brand)] text-white"
                  >
                    {t.feedback.submit}
                  </button>
                </div>
              )}
            </form>
          )}

          {/* Condition 10: Open DRACO Accounts shown ONLY for verified linked central account */}
          <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/60 flex items-start gap-3">
            <img
              src={OFFICIAL_LOGO_SRC}
              alt="Draco Calculator"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover shrink-0"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {t.profile.localModeNote} {t.profile.linkedHint}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
