import { WheelSlice } from '../types/wheel';

export const TWO_PI = Math.PI * 2;

export function normalizeAngle(rad: number): number {
  return ((rad % TWO_PI) + TWO_PI) % TWO_PI;
}

export function easeOutQuart(progress: number): number {
  return 1 - Math.pow(1 - progress, 4);
}

/**
 * Resolves which slice index is currently directly under the 12 o'clock pointer
 * for a wheel rotated by `rotation` radians (where slice 0 starts at -π/2).
 */
export function getSliceIndexAtRotation(
  rotation: number,
  sliceCount: number
): number {
  if (sliceCount <= 0) return -1;
  const sliceAngle = TWO_PI / sliceCount;
  const localPointerAngle = normalizeAngle(-rotation);
  return Math.floor(localPointerAngle / sliceAngle) % sliceCount;
}

export interface SpinPlan {
  totalDelta: number;
  targetRotation: number;
  durationMs: number;
}

/**
 * Computes a natural multi-rotation spin plan with smooth ease-out deceleration
 * over the user-selected spin duration (default 5000ms).
 * When `predeterminedSliceId` matches an active slice, targets cleanly near the
 * middle of that slice with subtle natural variation while keeping identical
 * revolution count, velocity profile, and duration.
 */
export function computeSpinPlan(
  startRotation: number,
  slices: WheelSlice[],
  direction: 1 | -1,
  velocityBoost: number,
  predeterminedSliceId: string | null,
  spinDurationMs = 5000
): SpinPlan {
  const count = slices.length;
  const sliceAngle = TWO_PI / count;

  const durationMs = Math.max(1000, Math.min(60000, spinDurationMs));
  const durationScale = Math.max(0.65, durationMs / 5000);

  const clampedBoost = Math.max(0.85, Math.min(1.5, velocityBoost));
  const extraTurns = Math.max(
    3,
    Math.round((5 + Math.random() * 3) * clampedBoost * durationScale)
  );

  const forcedIdx = predeterminedSliceId
    ? slices.findIndex((s) => s.id === predeterminedSliceId)
    : -1;
  const isForced = forcedIdx !== -1;

  const targetSliceIdx = isForced
    ? forcedIdx
    : Math.floor(Math.random() * count);

  // Land cleanly near center of predetermined slice, or comfortably away from edges on random spins
  const insideFraction = isForced
    ? 0.34 + Math.random() * 0.32
    : 0.14 + Math.random() * 0.72;
  const desiredLocalPointerAngle =
    (targetSliceIdx + insideFraction) * sliceAngle;

  const desiredRotMod = normalizeAngle(-desiredLocalPointerAngle);
  const currentRotMod = normalizeAngle(startRotation);

  const deltaMod =
    direction === 1
      ? normalizeAngle(desiredRotMod - currentRotMod)
      : -normalizeAngle(currentRotMod - desiredRotMod);

  const totalDelta = direction * extraTurns * TWO_PI + deltaMod;
  const targetRotation = startRotation + totalDelta;

  return { totalDelta, targetRotation, durationMs };
}
