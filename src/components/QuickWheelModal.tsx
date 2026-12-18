import React, { useEffect, useMemo, useState } from 'react';
import { BookmarkPlus, X, Zap } from 'lucide-react';
import {
  getNextArcadeColor,
  QUICK_TEMPLATES,
} from '../data/defaultWheels';
import { WheelSlice } from '../types/wheel';
import { createId } from '../utils/storage';
import { MiniWheelPreview } from './MiniWheelPreview';

interface QuickWheelModalProps {
  onClose: () => void;
  onLaunchQuickWheel: (
    title: string,
    slices: WheelSlice[],
    saveToCustom: boolean
  ) => void;
}

// Extract an optional leading or trailing emoji from a typed line
function parseLineIntoSlice(line: string, index: number): WheelSlice {
  const trimmed = line.trim();
  const emojiRegex = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/gu;
  const matches = trimmed.match(emojiRegex);

  let emoji = '';
  let label = trimmed;

  if (matches && matches.length > 0) {
    const candidate = matches[matches.length - 1];
    const withoutEmoji = trimmed.replace(candidate, '').trim();
    if (withoutEmoji.length > 0) {
      emoji = candidate;
      label = withoutEmoji;
    }
  }

  return {
    id: createId(`qslice-${index}`),
    label,
    emoji,
    color: getNextArcadeColor(index),
  };
}

export const QuickWheelModal: React.FC<QuickWheelModalProps> = ({
  onClose,
  onLaunchQuickWheel,
}) => {
  const [title, setTitle] = useState('Quick Wheel');
  const [rawText, setRawText] = useState(
    'Pizza 🍕\nTacos 🌮\nBurgers 🍔\nSushi 🍣\nRamen 🍜\nSalad 🥗'
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const parsedOptions = useMemo(() => {
    // Support either newline-separated or comma-separated quick entry
    const lines = rawText.includes('\n')
      ? rawText.split('\n')
      : rawText.split(',');
    return lines
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 32);
  }, [rawText]);

  const previewSlices = useMemo(
    () => parsedOptions.map((line, idx) => parseLineIntoSlice(line, idx)),
    [parsedOptions]
  );

  const isValid = parsedOptions.length >= 2;

  const handleApplyTemplate = (templateId: string) => {
    const tpl = QUICK_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setTitle(tpl.title);
    setRawText(tpl.options.join('\n'));
  };

  const handleSubmit = (saveToCustom: boolean) => {
    if (!isValid) return;
    const cleanTitle = title.trim() || 'Quick Wheel';
    onLaunchQuickWheel(cleanTitle, previewSlices, saveToCustom);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-wheel-title"
      onClick={onClose}
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[#2B3345] bg-[#161A23] shadow-2xl sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#242B3A] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FACC15] text-[#0D0F14]">
              <Zap className="h-4 w-4 fill-current" />
            </span>
            <div>
              <h2
                id="quick-wheel-title"
                className="font-display text-lg font-extrabold text-[#F8FAFC]"
              >
                Quick Wheel
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Type or paste options to spin right away
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#94A3B8] transition-colors hover:bg-[#222836] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
            aria-label="Close quick wheel modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Starter Templates */}
          <div>
            <span className="mb-2 block text-xs font-semibold text-[#94A3B8]">
              Fast fill presets
            </span>
            <div className="flex flex-wrap gap-2">
              {QUICK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleApplyTemplate(tpl.id)}
                  className="inline-flex min-h-[36px] items-center rounded-xl border border-[#2C3446] bg-[#1D2330] px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] transition-colors hover:border-[#FACC15]/60 hover:text-[#FACC15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] whitespace-nowrap shrink-0"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Wheel Title + Live Mini Preview */}
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label
                htmlFor="quick-wheel-name"
                className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
              >
                Wheel title
              </label>
              <input
                id="quick-wheel-name"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Quick Wheel"
                maxLength={50}
                className="h-11 w-full rounded-xl border border-[#2C3446] bg-[#0F1218] px-3.5 text-sm font-medium text-[#F8FAFC] placeholder-[#64748B] focus:border-[#FACC15] focus:outline-none"
              />
            </div>

            <div className="flex flex-col items-center">
              <MiniWheelPreview slices={previewSlices} size={66} />
              <span className="font-mono mt-1 text-[11px] font-medium text-[#94A3B8] tabular-nums">
                {parsedOptions.length} slices
              </span>
            </div>
          </div>

          {/* Options Input */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="quick-wheel-options"
                className="text-xs font-semibold text-[#CBD5E1]"
              >
                Options (one per line or comma-separated)
              </label>
              <button
                type="button"
                onClick={() => setRawText('')}
                className="text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                Clear
              </button>
            </div>
            <textarea
              id="quick-wheel-options"
              rows={6}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={'Alice\nBob\nCharlie\nDana'}
              className="w-full resize-none rounded-2xl border border-[#2C3446] bg-[#0F1218] p-3.5 text-sm leading-relaxed text-[#F8FAFC] placeholder-[#64748B] focus:border-[#FACC15] focus:outline-none"
            />
            {!isValid && (
              <p className="mt-1.5 text-xs font-medium text-[#FB7185]">
                Enter at least 2 options to spin.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-[#242B3A] bg-[#131720] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={!isValid}
            onClick={() => handleSubmit(true)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#2E3648] bg-[#181D29] px-4 py-2.5 text-sm font-semibold text-[#E2E8F0] transition-colors hover:border-[#22C55E]/60 hover:text-[#4ADE80] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <BookmarkPlus className="h-4 w-4" />
            Save to Library & Spin
          </button>

          <button
            type="button"
            disabled={!isValid}
            onClick={() => handleSubmit(false)}
            className="font-display inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#FACC15] px-6 py-2.5 text-sm font-extrabold text-[#0D0F14] transition-transform duration-150 hover:bg-[#FDE047] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <Zap className="h-4 w-4 fill-current" />
            Spin Now
          </button>
        </div>
      </div>
    </div>
  );
};
