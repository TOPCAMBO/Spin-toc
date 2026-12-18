import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { getContrastTextColor } from '../data/defaultWheels';
import { WheelSlice } from '../types/wheel';
import {
  computeSpinPlan,
  easeOutQuart,
  getSliceIndexAtRotation,
  normalizeAngle,
  TWO_PI,
} from '../utils/wheelPhysics';

export interface SpinWheelHandle {
  triggerSpin: (direction?: 1 | -1, velocityBoost?: number) => void;
  getWheelRect: () => DOMRect | null;
}

interface SpinWheelCanvasProps {
  slices: WheelSlice[];
  totalSliceCount?: number;
  isSpinning: boolean;
  spinDurationMs?: number;
  predeterminedSliceId?: string | null;
  dynamicTextSize?: boolean;
  optimizeWheelText?: boolean;
  textSize?: number;
  autoTextSize?: boolean;
  onSpinStart: () => void;
  onSliceTick: (slice: WheelSlice, velocityNorm: number) => void;
  onSpinEnd: (winner: WheelSlice) => void;
}

export const SpinWheelCanvas = forwardRef<SpinWheelHandle, SpinWheelCanvasProps>(
  function SpinWheelCanvas(
    {
      slices,
      totalSliceCount,
      isSpinning,
      spinDurationMs = 5000,
      predeterminedSliceId = null,
      dynamicTextSize = true,
      optimizeWheelText = true,
      textSize,
      autoTextSize = true,
      onSpinStart,
      onSliceTick,
      onSpinEnd,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const pointerHubRef = useRef<HTMLButtonElement>(null);

    const [canvasSize, setCanvasSize] = useState(360);

    // 60fps physics & lifecycle refs — zero React state updates during animation frames
    const rotationRef = useRef(0);
    const spinningRef = useRef(false);
    const rafRef = useRef<number | null>(null);
    const bounceTimeoutRef = useRef<number | null>(null);
    const lastSliceIdxRef = useRef<number>(-1);
    const slicesRef = useRef<WheelSlice[]>(slices);
    const spinDurationMsRef = useRef<number>(spinDurationMs);
    const predeterminedSliceIdRef = useRef<string | null>(predeterminedSliceId);
    const callbacksRef = useRef({ onSpinStart, onSliceTick, onSpinEnd });

    // Drag / flick gesture tracking
    const dragRef = useRef<{
      active: boolean;
      pointerId: number | null;
      lastAngle: number;
      lastTime: number;
      angularVelocity: number;
      totalMovement: number;
    }>({
      active: false,
      pointerId: null,
      lastAngle: 0,
      lastTime: 0,
      angularVelocity: 0,
      totalMovement: 0,
    });

    slicesRef.current = slices;
    spinDurationMsRef.current = spinDurationMs;
    predeterminedSliceIdRef.current = predeterminedSliceId;
    callbacksRef.current = { onSpinStart, onSliceTick, onSpinEnd };

    const cancelActiveSpin = useCallback(() => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (bounceTimeoutRef.current !== null) {
        window.clearTimeout(bounceTimeoutRef.current);
        bounceTimeoutRef.current = null;
      }
    }, []);

    // GPU-composited pointer kick without triggering React re-renders
    const triggerPointerKick = useCallback((direction: 1 | -1) => {
      const hub = pointerHubRef.current;
      if (!hub) return;

      if (bounceTimeoutRef.current !== null) {
        window.clearTimeout(bounceTimeoutRef.current);
      }

      hub.style.transition = 'transform 35ms ease-out';
      hub.style.transform = `translate3d(0, 0, 0) rotate(${
        direction === 1 ? -9 : 9
      }deg)`;

      bounceTimeoutRef.current = window.setTimeout(() => {
        if (pointerHubRef.current) {
          pointerHubRef.current.style.transition =
            'transform 120ms cubic-bezier(0.34, 1.56, 0.64, 1)';
          pointerHubRef.current.style.transform =
            'translate3d(0, 0, 0) rotate(0deg)';
        }
        bounceTimeoutRef.current = null;
      }, 90);
    }, []);

    /**
     * Pre-renders the borderless slices and crisp Khmer/English radial text
     * onto an offscreen DPR-scaled canvas whenever slices or dimensions change.
     */
    const rebuildWheelCache = useCallback(() => {
      const list = slicesRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const size = canvasSize;
      const pixelSize = Math.round(size * dpr);

      let offscreen = offscreenCanvasRef.current;
      if (!offscreen) {
        offscreen = document.createElement('canvas');
        offscreenCanvasRef.current = offscreen;
      }
      if (offscreen.width !== pixelSize || offscreen.height !== pixelSize) {
        offscreen.width = pixelSize;
        offscreen.height = pixelSize;
      }

      const ctx = offscreen.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const wheelRadius = size / 2 - 4;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, wheelRadius, 0, TWO_PI);
      ctx.clip();

      const count = list.length;
      if (count > 0) {
        const sliceAngle = TWO_PI / count;
        const rimWidth = Math.max(8, wheelRadius * 0.06);
        const hubClearance = size * 0.165;
        const outerTextX = wheelRadius - rimWidth - 8;
        const availableLength = outerTextX - hubClearance;

        const effectiveCount = dynamicTextSize
          ? count
          : Math.max(count, totalSliceCount ?? count);
        const autoComputedFontSize = Math.round(
          Math.max(
            12,
            Math.min(
              size * 0.058,
              effectiveCount <= 4
                ? 24
                : effectiveCount <= 6
                ? 21
                : effectiveCount <= 10
                ? 18
                : effectiveCount <= 14
                ? 15
                : 13
            )
          )
        );
        const baseFontSize =
          !autoTextSize && typeof textSize === 'number'
            ? Math.round(
                Math.max(
                  10,
                  Math.min(size * 0.095, textSize * (size / 380))
                )
              )
            : autoComputedFontSize;
        const emojiSize = Math.round(baseFontSize * 1.05);
        const labelFont = `bold ${baseFontSize}px 'Times New Roman', Times, 'Noto Serif Khmer', serif`;
        const emojiFont = `${emojiSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        const renderAsLines = optimizeWheelText && count > 20;

        for (let i = 0; i < count; i++) {
          const slice = list[i];
          const startAngle = -Math.PI / 2 + i * sliceAngle;
          const endAngle = startAngle + sliceAngle;

          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, wheelRadius + 1, startAngle, endAngle);
          ctx.closePath();
          ctx.fillStyle = slice.color;
          ctx.fill();

          // Subpixel anti-aliasing seam prevention without visible borders
          ctx.lineWidth = 0.75;
          ctx.strokeStyle = slice.color;
          ctx.stroke();

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(startAngle + sliceAngle / 2);

          const inkColor =
            slice.textColor || getContrastTextColor(slice.color);

          if (renderAsLines) {
            ctx.globalAlpha = 0.65;
            ctx.fillStyle = inkColor;
            ctx.fillRect(
              hubClearance + 8,
              -1.5,
              Math.max(16, availableLength - 14),
              3
            );
          } else {
            ctx.fillStyle = inkColor;
            ctx.textBaseline = 'middle';

            const trimmedEmoji = slice.emoji ? slice.emoji.trim() : '';
            const emojiSpace = trimmedEmoji ? emojiSize + 10 : 0;

            // Draw bold label toward the outer rim (inside the glossy rim ring)
            ctx.font = labelFont;
            ctx.textAlign = 'right';
            const maxTextWidth = Math.max(40, availableLength - emojiSpace - 4);
            let displayLabel = slice.label.trim();

            if (ctx.measureText(displayLabel).width > maxTextWidth) {
              while (
                displayLabel.length > 1 &&
                ctx.measureText(`${displayLabel}…`).width > maxTextWidth
              ) {
                displayLabel = displayLabel.slice(0, -1);
              }
              displayLabel = `${displayLabel}…`;
            }

            const renderedTextWidth = ctx.measureText(displayLabel).width;
            ctx.fillText(displayLabel, outerTextX, 0.5);

            // Position slice emoji neatly near the inner side toward the center
            if (trimmedEmoji) {
              ctx.font = emojiFont;
              ctx.textAlign = 'center';
              const minEmojiX = hubClearance + emojiSize * 0.62;
              const preferredEmojiX =
                outerTextX - renderedTextWidth - emojiSize * 0.78;
              const emojiX = Math.max(minEmojiX, preferredEmojiX);
              ctx.fillText(trimmedEmoji, emojiX, 0.5);
            }
          }
          ctx.restore();
        }

        // Subtle semi-transparent white outer rim ring (~6% of wheel radius) for a polished glossy look
        ctx.beginPath();
        ctx.arc(cx, cy, wheelRadius - rimWidth / 2, 0, TWO_PI);
        ctx.lineWidth = rimWidth;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.stroke();

        // Subtle outer edge sheen hairline
        ctx.beginPath();
        ctx.arc(cx, cy, wheelRadius - 0.75, 0, TWO_PI);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, wheelRadius, 0, TWO_PI);
        ctx.fillStyle = '#2B2B2B';
        ctx.fill();
      }

      ctx.restore();
    }, [
      canvasSize,
      dynamicTextSize,
      optimizeWheelText,
      totalSliceCount,
      textSize,
      autoTextSize,
    ]);

    /**
     * Ultra-fast 60fps draw step: composites the DPR-cached wheel bitmap
     * rotated by `rotationRef.current` with zero text layout work per frame.
     */
    const drawFrame = useCallback(() => {
      const canvas = canvasRef.current;
      const offscreen = offscreenCanvasRef.current;
      if (!canvas || !offscreen) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const size = canvasSize;
      const pixelSize = Math.round(size * dpr);

      if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
        canvas.width = pixelSize;
        canvas.height = pixelSize;
      }

      const cx = size / 2;
      const cy = size / 2;
      const wheelRadius = size / 2 - 4;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // Grounding drop shadow behind borderless wheel
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, wheelRadius, 0, TWO_PI);
      ctx.fillStyle = '#181818';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 5;
      ctx.fill();
      ctx.restore();

      // Rotate and blit cached wheel bitmap in a single GPU-friendly call
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotationRef.current);
      ctx.drawImage(offscreen, -cx, -cy, size, size);
      ctx.restore();
    }, [canvasSize]);

    // Responsive sizing observer (nearly full width on mobile, clean on desktop)
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const updateSize = () => {
        const width = el.clientWidth;
        const maxByHeight = Math.max(
          280,
          Math.floor(window.innerHeight - 210)
        );
        const clamped = Math.max(280, Math.min(width, 470, maxByHeight));
        setCanvasSize((prev) => {
          const next = Math.floor(clamped);
          return prev === next ? prev : next;
        });
      };

      updateSize();
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      window.addEventListener('resize', updateSize);
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', updateSize);
      };
    }, []);

    // Rebuild static wheel bitmap & paint whenever slices, size, or fonts update
    useEffect(() => {
      rebuildWheelCache();
      drawFrame();

      let cancelled = false;
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready
          .then(() => {
            if (!cancelled) {
              rebuildWheelCache();
              drawFrame();
            }
          })
          .catch(() => {});
      }
      return () => {
        cancelled = true;
      };
    }, [slices, canvasSize, rebuildWheelCache, drawFrame]);

    // Cancel any active RAF/timeouts cleanly on unmount
    useEffect(() => cancelActiveSpin, [cancelActiveSpin]);

    const triggerSpin = useCallback(
      (direction: 1 | -1 = 1, velocityBoost = 1) => {
        const list = slicesRef.current;
        if (spinningRef.current || list.length === 0) return;

        cancelActiveSpin();
        spinningRef.current = true;
        callbacksRef.current.onSpinStart();

        const startRotation = rotationRef.current;

        const { targetRotation, durationMs } = computeSpinPlan(
          startRotation,
          list,
          direction,
          velocityBoost,
          predeterminedSliceIdRef.current,
          spinDurationMsRef.current
        );

        const startTime = performance.now();
        lastSliceIdxRef.current = getSliceIndexAtRotation(
          startRotation,
          list.length
        );

        const step = () => {
          const progress = Math.min(
            Math.max((performance.now() - startTime) / durationMs, 0),
            1
          );
          const eased = easeOutQuart(progress);
          const prevRot = rotationRef.current;
          const nextRot =
            startRotation + (targetRotation - startRotation) * eased;
          rotationRef.current = nextRot;

          const velocityNorm = Math.pow(1 - progress, 3);
          const currentList = slicesRef.current;
          const idx = getSliceIndexAtRotation(nextRot, currentList.length);

          // Only notify React subtitle + tick audio when active slice index actually changes
          if (idx !== -1 && idx !== lastSliceIdxRef.current) {
            lastSliceIdxRef.current = idx;
            triggerPointerKick(nextRot >= prevRot ? 1 : -1);
            callbacksRef.current.onSliceTick(currentList[idx], velocityNorm);
          }

          drawFrame();

          if (progress < 1) {
            rafRef.current = requestAnimationFrame(step);
          } else {
            rotationRef.current = normalizeAngle(targetRotation);
            drawFrame();
            spinningRef.current = false;
            rafRef.current = null;
            const finalIdx = getSliceIndexAtRotation(
              rotationRef.current,
              slicesRef.current.length
            );
            const winner = slicesRef.current[finalIdx] ?? slicesRef.current[0];
            if (winner) {
              callbacksRef.current.onSpinEnd(winner);
            }
          }
        };

        rafRef.current = requestAnimationFrame(step);
      },
      [cancelActiveSpin, drawFrame, triggerPointerKick]
    );

    useImperativeHandle(
      ref,
      () => ({
        triggerSpin,
        getWheelRect: () =>
          canvasRef.current ? canvasRef.current.getBoundingClientRect() : null,
      }),
      [triggerSpin]
    );

    const getPointerAngle = (clientX: number, clientY: number): number => {
      const canvas = canvasRef.current;
      if (!canvas) return 0;
      const rect = canvas.getBoundingClientRect();
      return Math.atan2(
        clientY - (rect.top + rect.height / 2),
        clientX - (rect.left + rect.width / 2)
      );
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (spinningRef.current || slicesRef.current.length === 0) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      const angle = getPointerAngle(e.clientX, e.clientY);
      e.currentTarget.setPointerCapture(e.pointerId);

      dragRef.current = {
        active: true,
        pointerId: e.pointerId,
        lastAngle: angle,
        lastTime: performance.now(),
        angularVelocity: 0,
        totalMovement: 0,
      };
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const drag = dragRef.current;
      if (
        !drag.active ||
        drag.pointerId !== e.pointerId ||
        spinningRef.current
      ) {
        return;
      }

      const now = performance.now();
      const angle = getPointerAngle(e.clientX, e.clientY);
      let delta = angle - drag.lastAngle;

      if (delta > Math.PI) delta -= TWO_PI;
      if (delta < -Math.PI) delta += TWO_PI;

      const dt = Math.max(8, now - drag.lastTime);
      const instantVelocity = (delta / dt) * 1000;

      drag.angularVelocity = drag.angularVelocity * 0.4 + instantVelocity * 0.6;
      drag.lastAngle = angle;
      drag.lastTime = now;
      drag.totalMovement += Math.abs(delta);

      rotationRef.current = normalizeAngle(rotationRef.current + delta);
      drawFrame();

      const idx = getSliceIndexAtRotation(
        rotationRef.current,
        slicesRef.current.length
      );
      if (idx !== -1 && idx !== lastSliceIdxRef.current) {
        lastSliceIdxRef.current = idx;
        triggerPointerKick(delta >= 0 ? 1 : -1);
        callbacksRef.current.onSliceTick(slicesRef.current[idx], 0.25);
      }
    };

    const handlePointerUpOrCancel = (
      e: React.PointerEvent<HTMLCanvasElement>
    ) => {
      const drag = dragRef.current;
      if (!drag.active || drag.pointerId !== e.pointerId) return;

      drag.active = false;
      drag.pointerId = null;

      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }

      if (spinningRef.current || slicesRef.current.length === 0) return;

      if (drag.totalMovement < 0.08) {
        triggerSpin(1, 1);
        return;
      }

      if (Math.abs(drag.angularVelocity) > 1.1) {
        const dir: 1 | -1 = drag.angularVelocity >= 0 ? 1 : -1;
        const boost = Math.min(
          1.45,
          Math.max(0.9, Math.abs(drag.angularVelocity) / 6)
        );
        triggerSpin(dir, boost);
      }
    };

    const hubDiameter = Math.max(66, Math.round(canvasSize * 0.2));
    const pointerTipHeight = Math.round(hubDiameter * 0.34);

    return (
      <div
        ref={containerRef}
        className="relative mx-auto flex w-full max-w-[470px] items-center justify-center select-none"
      >
        <div
          className="relative flex items-center justify-center"
          style={{ width: canvasSize, height: canvasSize }}
        >
          {/* Borderless Full-Width Interactive HTML5 Canvas */}
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            style={{
              width: canvasSize,
              height: canvasSize,
              touchAction: 'none',
            }}
            className={`rounded-full ${
              isSpinning ? 'cursor-wait' : 'cursor-grab active:cursor-grabbing'
            }`}
            aria-label="Spin wheel. Tap, flick, or press Space to spin."
          />

          {/* Black Circular Center "Spin" Button with Integrated Top 12-O'Clock Triangle Pointer */}
          <button
            ref={pointerHubRef}
            type="button"
            disabled={isSpinning || slices.length === 0}
            onClick={() => triggerSpin(1, 1)}
            aria-label="Spin the wheel"
            style={{
              width: hubDiameter,
              height: hubDiameter,
              transform: 'translate3d(0, 0, 0) rotate(0deg)',
              willChange: 'transform',
            }}
            className="group absolute z-10 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 disabled:cursor-wait"
          >
            <svg
              width={hubDiameter + 8}
              height={hubDiameter + pointerTipHeight + 8}
              viewBox="0 0 100 132"
              className="pointer-events-none absolute drop-shadow-[0_4px_12px_rgba(0,0,0,0.55)] transition-transform duration-150 group-hover:scale-105 group-active:scale-95"
              style={{
                top: -(pointerTipHeight + 2),
              }}
              aria-hidden="true"
            >
              <path
                d="M 50 4 L 64.5 35.5 A 44 44 0 1 1 35.5 35.5 Z"
                fill="#0A0A0A"
                stroke="#FFFFFF"
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
            </svg>

            <span className="relative z-10 text-base font-extrabold tracking-tight text-white transition-transform duration-150 group-active:scale-95 sm:text-lg">
              Spin
            </span>
          </button>
        </div>
      </div>
    );
  }
);
