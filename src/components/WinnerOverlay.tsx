import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, PieChart, Share2 } from 'lucide-react';
import { getContrastTextColor } from '../data/defaultWheels';
import { getTranslations } from '../data/translations';
import { AppLanguage, WheelSlice } from '../types/wheel';
import { ConfettiCanvas } from './ConfettiCanvas';

interface WinnerOverlayProps {
  wheelTitle: string;
  winner: WheelSlice;
  language: AppLanguage;
  canRemoveSlice: boolean;
  alreadyScheduledRemoval: boolean;
  quickActionsAfterSpin: boolean;
  getWheelRect?: () => DOMRect | null;
  onRemoveSlice: () => void;
  onSpinAgain: () => void;
  onHideAndSpinAgain: () => void;
  onClose: () => void;
}

interface WheelAnchorMetrics {
  centerY: number;
  actionsTop: number;
}

function measureWheelAnchor(
  getWheelRect?: () => DOMRect | null
): WheelAnchorMetrics {
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const rect = getWheelRect?.();
  if (rect && rect.height > 0) {
    const centerY = rect.top + rect.height / 2;
    const actionsTop = Math.max(
      centerY + 68,
      Math.min(rect.bottom + 18, vh - 138)
    );
    return { centerY, actionsTop };
  }
  return {
    centerY: Math.round(vh * 0.45),
    actionsTop: Math.round(vh * 0.72),
  };
}

export const WinnerOverlay: React.FC<WinnerOverlayProps> = ({
  wheelTitle,
  winner,
  language,
  canRemoveSlice,
  alreadyScheduledRemoval,
  quickActionsAfterSpin,
  getWheelRect,
  onRemoveSlice,
  onSpinAgain,
  onHideAndSpinAgain,
  onClose,
}) => {
  const [sharedStatus, setSharedStatus] = useState<'idle' | 'copied'>('idle');
  const [anchor, setAnchor] = useState<WheelAnchorMetrics>(() =>
    measureWheelAnchor(getWheelRect)
  );
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipedRef = useRef(false);

  const inkColor = winner.textColor || getContrastTextColor(winner.color);
  const t = getTranslations(language);

  const syncAnchor = useCallback(() => {
    setAnchor(measureWheelAnchor(getWheelRect));
  }, [getWheelRect]);

  useEffect(() => {
    syncAnchor();
    window.addEventListener('resize', syncAnchor);
    window.addEventListener('scroll', syncAnchor, { passive: true });
    return () => {
      window.removeEventListener('resize', syncAnchor);
      window.removeEventListener('scroll', syncAnchor);
    };
  }, [syncAnchor]);

  // Dismiss on Escape or Space
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.code === 'Space') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleShareResult = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const winnerText = `${winner.emoji ? `${winner.emoji} ` : ''}${winner.label}`;
    const shareText = `${wheelTitle} — Winner: ${winnerText}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: wheelTitle,
          text: shareText,
        });
        return;
      }
    } catch {
      // Fall through to clipboard if share is cancelled or unavailable
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setSharedStatus('copied');
      window.setTimeout(() => setSharedStatus('idle'), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!quickActionsAfterSpin) return;
    if ((e.target as HTMLElement).closest('button')) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
    swipedRef.current = false;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!quickActionsAfterSpin || !swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const threshold = 55;

    if (absX > threshold || absY > threshold) {
      swipedRef.current = true;
      if (dy < -threshold && absY > absX) {
        onHideAndSpinAgain();
      } else if (dx < -threshold && absX > absY) {
        if (canRemoveSlice) {
          onRemoveSlice();
        } else {
          onClose();
        }
      } else if (dx > threshold && absX > absY) {
        onSpinAgain();
      } else {
        swipedRef.current = false;
      }
    }
  };

  const handleBackdropClick = () => {
    if (swipedRef.current) {
      swipedRef.current = false;
      return;
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Winner: ${winner.label}`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onClick={handleBackdropClick}
      className={`animate-backdrop-in fixed inset-0 z-50 cursor-pointer overflow-hidden bg-black/74 ${
        quickActionsAfterSpin ? 'touch-none' : ''
      }`}
    >
      {/* Self-terminating DPR-scaled Falling Confetti */}
      <ConfettiCanvas accentColor={winner.color} />

      {/* Full-Width Tilted Winner Ribbon (-6deg) Aligned Directly Over the Wheel's Center Spin Button */}
      <div
        className="pointer-events-none fixed inset-x-0 z-10 flex -translate-y-1/2 items-center justify-center"
        style={{ top: `${anchor.centerY}px` }}
      >
        <div
          className="animate-ribbon-pop w-[116vw] shrink-0 border-y-[4px] border-[#0A0A0A] px-6 py-6 text-center shadow-[0_20px_50px_rgba(0,0,0,0.65)] sm:py-8"
          style={{ backgroundColor: winner.color, color: inkColor }}
        >
          <div className="mx-auto flex max-w-2xl items-center justify-center gap-3 px-6">
            <div className="font-display flex flex-wrap items-center justify-center gap-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {winner.emoji && (
                <span className="text-4xl sm:text-5xl" aria-hidden="true">
                  {winner.emoji}
                </span>
              )}
              <span>{winner.label}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Controls Positioned Directly Underneath the Bottom Edge of the Wheel */}
      <div
        className="animate-actions-in pointer-events-none fixed inset-x-0 z-10 flex flex-col items-center gap-2 px-4"
        style={{ top: `${anchor.actionsTop}px` }}
      >
        <button
          type="button"
          onClick={handleShareResult}
          className="pointer-events-auto inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full border border-white/15 bg-[#121212]/90 px-7 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-xs transition-colors hover:bg-[#1E1E1E] active:scale-[0.98] whitespace-nowrap shrink-0"
        >
          {sharedStatus === 'copied' ? (
            <>
              <Check className="h-4 w-4 text-[#66BB6A]" />
              <span>{t.resultCopied}</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4 text-white/80" />
              <span>{t.shareResult}</span>
            </>
          )}
        </button>

        {canRemoveSlice && !alreadyScheduledRemoval && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemoveSlice();
            }}
            className="pointer-events-auto inline-flex min-h-[38px] items-center justify-center gap-2 rounded-full px-4 py-1 text-sm font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0"
          >
            <PieChart className="h-4 w-4 text-white/80" />
            <span>{t.hideSlice}</span>
          </button>
        )}

        <div className="space-y-0.5 text-center">
          <p className="text-xs font-medium text-white/65">
            {alreadyScheduledRemoval && canRemoveSlice
              ? t.sliceHiddenNextSpin
              : t.tapToClose}
          </p>
          {quickActionsAfterSpin && (
            <p className="text-[11px] font-medium text-white/55">
              {t.swipeHint}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
