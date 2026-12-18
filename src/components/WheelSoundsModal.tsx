import React, { useEffect } from 'react';
import { Check, Music, Play, Volume2, VolumeX, X } from 'lucide-react';
import { SpinTickSoundType, WinnerSoundType } from '../types/wheel';
import {
  SPIN_TICK_SOUND_OPTIONS,
  soundEngine,
  WINNER_SOUND_OPTIONS,
} from '../utils/soundEngine';

interface WheelSoundsModalProps {
  open: boolean;
  spinSound: SpinTickSoundType;
  winnerSound: WinnerSoundType;
  onChangeSpinSound: (sound: SpinTickSoundType) => void;
  onChangeWinnerSound: (sound: WinnerSoundType) => void;
  onClose: () => void;
}

export const WheelSoundsModal: React.FC<WheelSoundsModalProps> = ({
  open,
  spinSound,
  winnerSound,
  onChangeSpinSound,
  onChangeWinnerSound,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wheel-sounds-modal-title"
      onClick={onClose}
      className="animate-backdrop-in fixed inset-0 z-[60] flex items-end justify-center bg-black/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-[#2B3345] bg-[#161A23] text-white shadow-2xl sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#242B3A] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2E7D32]/25 text-[#81C784]">
              <Music className="h-4 w-4" />
            </span>
            <div>
              <h2
                id="wheel-sounds-modal-title"
                className="font-display text-lg font-extrabold text-[#F8FAFC]"
              >
                Sounds
              </h2>
              <p className="text-[11px] text-[#94A3B8]">
                Offline Web Audio sound effects for this wheel
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#94A3B8] transition-colors hover:bg-[#222836] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#66BB6A]"
            aria-label="Close Sounds picker"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Sections */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Section 1: Spin / Tick Sound */}
          <section>
            <div className="mb-2.5 flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm font-bold text-[#F8FAFC]">
                  Spin / Tick Sound
                </h3>
                <p className="text-[11px] text-[#94A3B8]">
                  Plays as slices pass the pointer
                </p>
              </div>
              <Volume2 className="h-4 w-4 text-[#66BB6A]" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              {SPIN_TICK_SOUND_OPTIONS.map((opt) => {
                const selected = spinSound === opt.id;
                const isMute = opt.id === 'mute';
                return (
                  <div
                    key={opt.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                      selected
                        ? 'border-[#2E7D32] bg-[#2E7D32]/20'
                        : 'border-[#252C3B] bg-[#11151E] hover:border-[#364156]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onChangeSpinSound(opt.id);
                        if (!isMute) {
                          soundEngine.previewTickSound(opt.id);
                        }
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-none"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-[#66BB6A] bg-[#2E7D32] text-white'
                            : 'border-[#475569] bg-transparent'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-[#F8FAFC]">
                          {opt.label}
                        </div>
                        <div className="truncate text-[11px] text-[#94A3B8]">
                          {opt.description}
                        </div>
                      </div>
                    </button>

                    {isMute ? (
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B]">
                        <VolumeX className="h-4 w-4" aria-hidden="true" />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => soundEngine.previewTickSound(opt.id)}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2C3446] bg-[#1A202E] text-[#81C784] transition-colors hover:border-[#66BB6A] hover:bg-[#2E7D32]/25 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#66BB6A]"
                        aria-label={`Preview ${opt.label}`}
                        title={`Preview ${opt.label}`}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section 2: Winner Celebration Sound */}
          <section>
            <div className="mb-2.5 flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm font-bold text-[#F8FAFC]">
                  Winner Celebration Sound
                </h3>
                <p className="text-[11px] text-[#94A3B8]">
                  Plays when the winner overlay appears
                </p>
              </div>
              <Music className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              {WINNER_SOUND_OPTIONS.map((opt) => {
                const selected = winnerSound === opt.id;
                const isMute = opt.id === 'mute';
                return (
                  <div
                    key={opt.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                      selected
                        ? 'border-[#2E7D32] bg-[#2E7D32]/20'
                        : 'border-[#252C3B] bg-[#11151E] hover:border-[#364156]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onChangeWinnerSound(opt.id);
                        if (!isMute) {
                          soundEngine.playWinnerSound(opt.id);
                        }
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-none"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-[#66BB6A] bg-[#2E7D32] text-white'
                            : 'border-[#475569] bg-transparent'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-[#F8FAFC]">
                          {opt.label}
                        </div>
                        <div className="truncate text-[11px] text-[#94A3B8]">
                          {opt.description}
                        </div>
                      </div>
                    </button>

                    {isMute ? (
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B]">
                        <VolumeX className="h-4 w-4" aria-hidden="true" />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => soundEngine.playWinnerSound(opt.id)}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2C3446] bg-[#1A202E] text-[#FACC15] transition-colors hover:border-[#FACC15] hover:bg-[#FACC15]/15 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
                        aria-label={`Preview ${opt.label}`}
                        title={`Preview ${opt.label}`}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer with Centered CLOSE Button & Subtle Yellow Left Accent */}
        <div className="flex justify-center border-t border-[#242B3A] bg-[#131720] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="relative inline-flex min-h-[42px] min-w-[140px] items-center justify-center overflow-hidden rounded-xl border border-[#2E374B] bg-[#1D2330] px-6 py-2 text-xs font-extrabold tracking-wider text-white transition-colors hover:bg-[#262E3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
          >
            <span
              className="absolute inset-y-1.5 left-1 w-1 rounded-full bg-[#FFC107]"
              aria-hidden="true"
            />
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};
