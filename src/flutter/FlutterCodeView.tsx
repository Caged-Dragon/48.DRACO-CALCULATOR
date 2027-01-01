import React, { useMemo, useState } from 'react';
import JSZip from 'jszip';
import { Check, Copy, Download, FileCode2, Folder, Image as ImageIcon, Terminal } from 'lucide-react';
import {
  BINARY_BLUEPRINT_ASSETS,
  BinaryBlueprintAsset,
  BlueprintFile,
  FLUTTER_BLUEPRINT_FILES,
  POWERSHELL_RELEASE_SCRIPT,
  RELEASE_STEM,
  RELEASE_VERSION,
} from './blueprintFiles';
import { FloatingSection } from '../shell/FloatingSection';

export async function downloadFlutterProjectZip(): Promise<void> {
  const zip = new JSZip();
  FLUTTER_BLUEPRINT_FILES.forEach((file) => {
    zip.file(file.path, file.content);
  });

  // Bundle real binary brand assets into ASSETS/, FLUTTER/ASSETS/, android/, windows/, web/, and WEB/
  await Promise.all(
    BINARY_BLUEPRINT_ASSETS.map(async (asset) => {
      const response = await fetch(asset.publicUrl);
      if (!response.ok) {
        throw new Error(`Failed to load asset ${asset.publicUrl}`);
      }
      const bytes = await response.arrayBuffer();
      zip.file(asset.path, bytes);
    }),
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${RELEASE_STEM}_v${RELEASE_VERSION}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadPowerShellScript(): void {
  const blob = new Blob([POWERSHELL_RELEASE_SCRIPT], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${RELEASE_STEM}_v${RELEASE_VERSION}.ps1`;
  a.click();
  URL.revokeObjectURL(url);
}

interface FlutterCodeViewProps {
  focusedId: string | null;
  onToggleFocus: (id: string) => void;
  expandLabel: string;
  restoreLabel: string;
}

type ExplorerEntry =
  | { kind: 'text'; file: BlueprintFile }
  | { kind: 'binary'; asset: BinaryBlueprintAsset };

const GROUPS: Array<{ id: BlueprintFile['group'] | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'docs', label: 'Six Docs' },
  { id: 'assets', label: 'Assets' },
  { id: 'backend', label: 'Backend' },
  { id: 'shared', label: 'Shared UI' },
  { id: 'windows', label: 'Windows' },
  { id: 'android', label: 'Android' },
  { id: 'web', label: 'Web' },
  { id: 'tests', label: 'Tests' },
  { id: 'root', label: 'Root' },
];

export function FlutterCodeView({
  focusedId,
  onToggleFocus,
  expandLabel,
  restoreLabel,
}: FlutterCodeViewProps) {
  const [group, setGroup] = useState<BlueprintFile['group'] | 'all'>('all');
  const [selectedPath, setSelectedPath] = useState<string>(FLUTTER_BLUEPRINT_FILES[0].path);
  const [copied, setCopied] = useState(false);
  const [zipBusy, setZipBusy] = useState(false);

  const allEntries = useMemo<ExplorerEntry[]>(
    () => [
      ...FLUTTER_BLUEPRINT_FILES.map((file): ExplorerEntry => ({ kind: 'text', file })),
      ...BINARY_BLUEPRINT_ASSETS.map((asset): ExplorerEntry => ({ kind: 'binary', asset })),
    ],
    [],
  );

  const visibleEntries = useMemo(
    () =>
      group === 'all'
        ? allEntries
        : allEntries.filter((entry) =>
            entry.kind === 'text' ? entry.file.group === group : entry.asset.group === group,
          ),
    [allEntries, group],
  );

  const activeEntry = useMemo<ExplorerEntry>(
    () =>
      visibleEntries.find((e) =>
        (e.kind === 'text' ? e.file.path : e.asset.path) === selectedPath,
      ) ??
      allEntries.find((e) =>
        (e.kind === 'text' ? e.file.path : e.asset.path) === selectedPath,
      ) ??
      visibleEntries[0],
    [visibleEntries, allEntries, selectedPath],
  );

  const activePath = activeEntry.kind === 'text' ? activeEntry.file.path : activeEntry.asset.path;
  const activeDesc =
    activeEntry.kind === 'text' ? activeEntry.file.description : activeEntry.asset.description;

  const copyContent = async () => {
    if (activeEntry.kind !== 'text') return;
    try {
      await navigator.clipboard.writeText(activeEntry.file.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadZip = async () => {
    if (zipBusy) return;
    setZipBusy(true);
    try {
      await downloadFlutterProjectZip();
    } finally {
      setZipBusy(false);
    }
  };

  return (
    <div className="w-full h-full min-h-0 flex flex-col gap-2.5 overflow-hidden">
      {/* Floating Release Downloads Bar (Condition 06 & 07) */}
      <FloatingSection
        id="flutter-release"
        title="Release Package"
        subtitle={`${RELEASE_STEM}_v${RELEASE_VERSION} · ${allEntries.length} files (${FLUTTER_BLUEPRINT_FILES.length} source + ${BINARY_BLUEPRINT_ASSETS.length} brand assets)`}
        isFocused={focusedId === 'flutter-release'}
        onToggleFocus={onToggleFocus}
        expandLabel={expandLabel}
        restoreLabel={restoreLabel}
        bodyClassName="p-4 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex flex-wrap gap-1.5">
          {GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroup(g.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                group === g.id
                  ? 'bg-[var(--draco-brand)] text-white'
                  : 'bg-slate-100/90 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/10'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={zipBusy}
            onClick={() => void handleDownloadZip()}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 bg-[var(--draco-brand)] hover:bg-[var(--draco-brand-hover)] disabled:opacity-60 text-white transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            {zipBusy ? 'Packing ZIP…' : `${RELEASE_STEM}_v${RELEASE_VERSION}.zip`}
          </button>
          <button
            type="button"
            onClick={downloadPowerShellScript}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Terminal className="w-3.5 h-3.5" />
            {RELEASE_STEM}_v{RELEASE_VERSION}.ps1
          </button>
        </div>
      </FloatingSection>

      {/* Floating File Explorer + Code / Asset Preview */}
      <FloatingSection
        id="flutter-code"
        title={activePath}
        subtitle={activeDesc}
        isFocused={focusedId === 'flutter-code'}
        onToggleFocus={onToggleFocus}
        expandLabel={expandLabel}
        restoreLabel={restoreLabel}
        headerActions={
          activeEntry.kind === 'text' ? (
            <button
              type="button"
              onClick={copyContent}
              className="px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          ) : undefined
        }
        className="flex-1 min-h-0"
        bodyClassName="grid grid-cols-1 lg:grid-cols-[310px_1fr] h-full min-h-0 overflow-hidden"
      >
        <aside className="border-b lg:border-b-0 lg:border-r border-slate-200/70 dark:border-slate-700/60 overflow-y-auto max-h-48 lg:max-h-none p-2 space-y-0.5">
          {visibleEntries.map((entry) => {
            const path = entry.kind === 'text' ? entry.file.path : entry.asset.path;
            const active = path === activePath;
            return (
              <button
                key={path}
                type="button"
                onClick={() => setSelectedPath(path)}
                className={`w-full px-3 py-2 rounded-lg text-left flex items-center gap-2 text-xs transition-colors ${
                  active
                    ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-white/5'
                }`}
              >
                {entry.kind === 'binary' ? (
                  <ImageIcon className="w-3.5 h-3.5 shrink-0 text-[var(--draco-brand)]" />
                ) : entry.file.group === 'backend' || entry.file.group === 'shared' ? (
                  <Folder className="w-3.5 h-3.5 shrink-0 text-[var(--draco-brand)]" />
                ) : (
                  <FileCode2 className="w-3.5 h-3.5 shrink-0 opacity-70" />
                )}
                <span className="font-mono truncate">{path}</span>
              </button>
            );
          })}
        </aside>

        {activeEntry.kind === 'binary' ? (
          <div className="h-full min-h-0 flex flex-col items-center justify-center gap-4 p-6 overflow-auto">
            {activeEntry.asset.path.endsWith('.ico') ? (
              <div className="px-5 py-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200/70 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300">
                Multi-resolution Windows icon bundle (16, 32, 48, 64, 128, 256 px) — packed directly into the ZIP.
              </div>
            ) : (
              <img
                src={activeEntry.asset.publicUrl}
                alt={activeEntry.asset.path}
                className="max-h-64 max-w-64 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 shadow-lg object-contain bg-white dark:bg-slate-900 p-2"
              />
            )}
            <div className="text-center space-y-1">
              <div className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                {activeEntry.asset.path}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {activeEntry.asset.description}
              </div>
            </div>
          </div>
        ) : (
          <pre className="p-4 overflow-auto font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 min-h-0 h-full">
            <code>{activeEntry.file.content}</code>
          </pre>
        )}
      </FloatingSection>
    </div>
  );
}
