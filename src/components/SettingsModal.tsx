import React, { useEffect, useState } from 'react';
import {
  Clock,
  Pencil,
  RotateCcw,
  Settings,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { LANDING_SOUND_OPTIONS } from '../data/defaultWheels';
import { LandingSoundType, Wheel, WheelSlice, Win100Mode } from '../types/wheel';
import { PWAInstallButton } from './PWAInstallButton';

const DURATION_PRESETS = [3, 5, 10, 15, 30] as const;

interface SettingsModalProps {
  activeWheel: Wheel;
  activeSlices: WheelSlice[];
  soundEnabled: boolean;
  landingSound: LandingSoundType;
  spinDurationSec: number;
  removeAfterLanding: boolean;
  win100Enabled: boolean;
  win100Mode: Win100Mode;
  win100SliceId: string | null;
  eliminatedIds: Set<string>;
  activeSliceCount: number;
  isSpinning: boolean;
  onToggleSound: () => void;
  onToggleRemoveAfterLanding: () => void;
  onLandingSoundChange: (sound: LandingSoundType) => void;
  onSpinDurationChange: (seconds: number) => void;
  onTestSound: () => void;
  onToggleWin100: () => void;
  onWin100ModeChange: (mode: Win100Mode) => void;
  onWin100SliceChange: (sliceId: string) => void;
  onToggleSliceVisibility: (sliceId: string) => void;
  onRestoreAllSlices: () => void;
  onOpenEditor: () => void;
  onOpenQuickWheel: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  activeWheel,
  activeSlices,
  soundEnabled,
  landingSound,
  spinDurationSec,
  removeAfterLanding,
  win100Enabled,
  win100Mode,
  win100SliceId,
  eliminatedIds,
  activeSliceCount,
  isSpinning,
  onToggleSound,
  onToggleRemoveAfterLanding,
  onLandingSoundChange,
  onSpinDurationChange,
  onTestSound,
  onToggleWin100,
  onWin100ModeChange,
  onWin100SliceChange,
  onToggleSliceVisibility,
  onRestoreAllSlices,
  onOpenEditor,
  onOpenQuickWheel,
  onClose,
}) => {
  const [testFlash, setTestFlash] = useState(false);
  const [customDurationInput, setCustomDurationInput] = useState(
    String(spinDurationSec)
  );
  const hiddenCount = activeWheel.slices.length - activeSliceCount;
  const isPresetDuration = (DURATION_PRESETS as readonly number[]).includes(
    spinDurationSec
  );
  const selectedWin100Slice =
    activeSlices.find((s) => s.id === win100SliceId) ?? activeSlices[0] ?? null;

  useEffect(() => {
    setCustomDurationInput(String(spinDurationSec));
  }, [spinDurationSec]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleTest = () => {
    onTestSound();
    setTestFlash(true);
    window.setTimeout(() => setTestFlash(false), 300);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-[#343434] bg-[#1C1C1C] shadow-2xl sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2E2E2E] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2E7D32]/20 text-[#66BB6A]">
              <Settings className="h-4 w-4" />
            </span>
            <div>
              <h2
                id="settings-modal-title"
                className="font-display text-lg font-bold text-white"
              >
                Wheel Settings
              </h2>
              <p className="truncate text-xs text-[#9E9E9E]">
                {activeWheel.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#9E9E9E] transition-colors hover:bg-[#2A2A2A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32]"
            aria-label="Close settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Sound Effects Toggle */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <label
                htmlFor="settings-sound-toggle"
                className="block cursor-pointer text-sm font-semibold text-white"
              >
                Sound effects
              </label>
              <p className="mt-0.5 text-xs text-[#9E9E9E]">
                Tick clicks and landing audio
              </p>
            </div>

            <button
              id="settings-sound-toggle"
              type="button"
              role="switch"
              aria-checked={soundEnabled}
              onClick={onToggleSound}
              className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#66BB6A] ${
                soundEnabled
                  ? 'border-[#2E7D32] bg-[#2E7D32]'
                  : 'border-[#3E3E3E] bg-[#121212]'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  soundEnabled ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Comedy Landing Sound Selector + Test Sound */}
          <div>
            <label
              htmlFor="settings-landing-sound"
              className="mb-2 block text-sm font-semibold text-white"
            >
              Comedy Landing Sound
            </label>
            <div className="flex items-center gap-2.5">
              <select
                id="settings-landing-sound"
                value={landingSound}
                onChange={(e) =>
                  onLandingSoundChange(e.target.value as LandingSoundType)
                }
                className="h-11 min-w-0 flex-1 rounded-xl border border-[#383838] bg-[#141414] px-3.5 text-sm font-medium text-white focus:border-[#4CAF50] focus:outline-none"
              >
                {LANDING_SOUND_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleTest}
                className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 ${
                  testFlash
                    ? 'border-[#FFC107] bg-[#FFC107] text-[#111111] scale-[0.97]'
                    : 'border-[#3C3C3C] bg-[#262626] text-white hover:bg-[#323232]'
                }`}
              >
                <Volume2 className="h-4 w-4" />
                Test Sound
              </button>
            </div>
          </div>

          <hr className="border-[#2E2E2E]" />

          {/* Spin Duration Selector */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                  <Clock className="h-4 w-4 text-[#66BB6A]" />
                  <span>Spin Duration</span>
                </div>
                <p className="mt-0.5 text-xs text-[#9E9E9E]">
                  How long the wheel spins before landing
                </p>
              </div>
              <span className="rounded-lg border border-[#2E7D32]/50 bg-[#2E7D32]/20 px-2.5 py-0.5 text-xs font-bold text-[#81C784] tabular-nums">
                {spinDurationSec}s
              </span>
            </div>

            {/* Preset Buttons: 3s, 5s, 10s, 15s, 30s */}
            <div className="grid grid-cols-5 gap-1.5">
              {DURATION_PRESETS.map((sec) => {
                const isActive = spinDurationSec === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onSpinDurationChange(sec)}
                    className={`min-h-[40px] rounded-xl border text-xs font-bold transition-colors tabular-nums ${
                      isActive
                        ? 'border-[#2E7D32] bg-[#2E7D32] text-white shadow-sm'
                        : 'border-[#383838] bg-[#141414] text-[#D4D4D4] hover:bg-[#242424] hover:text-white'
                    }`}
                  >
                    {sec}s
                  </button>
                );
              })}
            </div>

            {/* Custom Seconds Input (1-60s) */}
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <label
                htmlFor="settings-custom-duration"
                className="text-xs font-semibold text-[#BDBDBD]"
              >
                Custom (1–60s)
              </label>
              <div
                className={`flex h-10 w-28 items-center rounded-xl border bg-[#141414] px-3 transition-colors focus-within:border-[#4CAF50] ${
                  !isPresetDuration
                    ? 'border-[#4CAF50] ring-1 ring-[#4CAF50]/35'
                    : 'border-[#383838]'
                }`}
              >
                <input
                  id="settings-custom-duration"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={60}
                  step={1}
                  value={customDurationInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setCustomDurationInput(raw);
                    const parsed = parseInt(raw, 10);
                    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 60) {
                      onSpinDurationChange(parsed);
                    }
                  }}
                  onBlur={() => {
                    const parsed = parseInt(customDurationInput, 10);
                    const clamped = Number.isNaN(parsed)
                      ? spinDurationSec
                      : Math.max(1, Math.min(60, parsed));
                    onSpinDurationChange(clamped);
                    setCustomDurationInput(String(clamped));
                  }}
                  className="w-full min-w-0 bg-transparent text-right text-sm font-bold text-white tabular-nums focus:outline-none"
                  aria-label="Custom spin duration in seconds"
                />
                <span className="ml-1.5 text-xs font-semibold text-[#9E9E9E]">
                  sec
                </span>
              </div>
            </div>
          </div>

          <hr className="border-[#2E2E2E]" />

          {/* Remove Slice After Landing Toggle */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <label
                htmlFor="settings-remove-toggle"
                className="block cursor-pointer text-sm font-semibold text-white"
              >
                Remove slice after landing
              </label>
              <p className="mt-0.5 text-xs text-[#9E9E9E]">
                Eliminate winners for no repeats
              </p>
            </div>

            <button
              id="settings-remove-toggle"
              type="button"
              role="switch"
              aria-checked={removeAfterLanding}
              onClick={onToggleRemoveAfterLanding}
              className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#66BB6A] ${
                removeAfterLanding
                  ? 'border-[#2E7D32] bg-[#2E7D32]'
                  : 'border-[#3E3E3E] bg-[#121212]'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  removeAfterLanding ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <hr className="border-[#2E2E2E]" />

          {/* Win 100% (Predetermined Winner) Control */}
          <div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <label
                  htmlFor="settings-win100-toggle"
                  className="block cursor-pointer text-sm font-semibold text-white"
                >
                  Win 100%
                </label>
                <p className="mt-0.5 text-xs text-[#9E9E9E]">
                  Pick a guaranteed winning slice
                </p>
              </div>

              <button
                id="settings-win100-toggle"
                type="button"
                role="switch"
                aria-checked={win100Enabled}
                onClick={onToggleWin100}
                className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#66BB6A] ${
                  win100Enabled
                    ? 'border-[#2E7D32] bg-[#2E7D32]'
                    : 'border-[#3E3E3E] bg-[#121212]'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    win100Enabled ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {win100Enabled && activeSlices.length > 0 && (
              <div className="mt-3.5 space-y-3 rounded-2xl border border-[#2F2F2F] bg-[#151515] p-3.5">
                {/* Target Slice Selector */}
                <div>
                  <label
                    htmlFor="settings-win100-slice"
                    className="mb-1.5 block text-xs font-semibold text-[#BDBDBD]"
                  >
                    Winning slice
                  </label>
                  <div className="flex items-center gap-2.5">
                    {selectedWin100Slice && (
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-white/25"
                        style={{ backgroundColor: selectedWin100Slice.color }}
                        aria-hidden="true"
                      />
                    )}
                    <select
                      id="settings-win100-slice"
                      value={selectedWin100Slice?.id ?? ''}
                      onChange={(e) => onWin100SliceChange(e.target.value)}
                      className="h-10 min-w-0 flex-1 rounded-xl border border-[#383838] bg-[#1F1F1F] px-3 text-sm font-medium text-white focus:border-[#4CAF50] focus:outline-none"
                    >
                      {activeSlices.map((slice) => (
                        <option key={slice.id} value={slice.id}>
                          {slice.emoji ? `${slice.emoji} ` : ''}
                          {slice.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Mode Selector: Next spin only vs Every spin */}
                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-[#BDBDBD]">
                    Mode
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#2C2C2C] bg-[#101010] p-1">
                    <button
                      type="button"
                      onClick={() => onWin100ModeChange('next_spin')}
                      className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        win100Mode === 'next_spin'
                          ? 'bg-[#2E7D32] text-white'
                          : 'text-[#A3A3A3] hover:text-white'
                      }`}
                    >
                      Next spin only
                    </button>
                    <button
                      type="button"
                      onClick={() => onWin100ModeChange('every_spin')}
                      className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        win100Mode === 'every_spin'
                          ? 'bg-[#2E7D32] text-white'
                          : 'text-[#A3A3A3] hover:text-white'
                      }`}
                    >
                      Every spin
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <hr className="border-[#2E2E2E]" />

          {/* Active / Hidden Slices Toggle List */}
          <div>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#BDBDBD]">
                Active slices ({activeSliceCount}/{activeWheel.slices.length})
              </span>
              {hiddenCount > 0 && (
                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={onRestoreAllSlices}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#2A2A2A] px-2.5 py-1 text-xs font-semibold text-[#FFC107] hover:bg-[#363636] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore All
                </button>
              )}
            </div>

            <ul className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
              {activeWheel.slices.map((slice) => {
                const isHidden = eliminatedIds.has(slice.id);
                const isLastActive = !isHidden && activeSliceCount <= 1;
                return (
                  <li key={slice.id}>
                    <button
                      type="button"
                      disabled={isSpinning || isLastActive}
                      onClick={() => onToggleSliceVisibility(slice.id)}
                      className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                        isHidden
                          ? 'bg-[#141414] text-[#757575] line-through hover:bg-[#1E1E1E]'
                          : 'bg-[#242424] text-[#F5F5F5] hover:bg-[#2E2E2E]'
                      } disabled:cursor-default`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`h-3 w-3 shrink-0 rounded-full ${
                            isHidden ? 'opacity-35' : ''
                          }`}
                          style={{ backgroundColor: slice.color }}
                        />
                        <span className="truncate font-medium">
                          {slice.emoji ? `${slice.emoji} ` : ''}
                          {slice.label}
                        </span>
                      </span>
                      <span className="shrink-0 text-[11px] font-medium text-[#9E9E9E]">
                        {isHidden ? 'Restore' : isLastActive ? '' : 'Hide'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Quick Shortcuts */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEditor();
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#383838] bg-[#252525] px-3 py-2 text-xs font-semibold text-white hover:bg-[#303030] whitespace-nowrap shrink-0"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Wheel
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenQuickWheel();
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#FFC107] px-3 py-2 text-xs font-bold text-[#111111] hover:bg-[#FFCA28] whitespace-nowrap shrink-0"
            >
              <Zap className="h-3.5 w-3.5 fill-current" />
              Quick Wheel
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#2E2E2E] bg-[#161616] px-5 py-3.5">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onClose}
            className="ml-auto inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#2E7D32] px-6 py-2 text-sm font-bold text-white transition-colors hover:bg-[#388E3C] whitespace-nowrap shrink-0"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
