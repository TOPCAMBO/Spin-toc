import React, { useEffect, useRef } from 'react';
import { CLASSIC_WHEEL_COLORS } from '../data/defaultWheels';

interface ConfettiCanvasProps {
  accentColor: string;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  phase: number;
  alpha: number;
}

const CONFETTI_DURATION_MS = 5200;
const FADE_START_MS = 3800;

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = React.memo(
  function ConfettiCanvas({ accentColor }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
      if (
        typeof window === 'undefined' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let rafId: number | null = null;
      let stopped = false;
      let width = window.innerWidth;
      let height = window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      };
      resize();
      window.addEventListener('resize', resize);

      const palette = [accentColor, ...CLASSIC_WHEEL_COLORS, '#FFFFFF'];
      const particleCount = width < 640 ? 48 : 72;

      const particles: ConfettiParticle[] = Array.from(
        { length: particleCount },
        () => ({
          x: Math.random() * width,
          y: -24 - Math.random() * height * 0.75,
          vx: (Math.random() - 0.5) * 1.8,
          vy: 2.1 + Math.random() * 2.9,
          w: 6 + Math.random() * 5,
          h: 9 + Math.random() * 7,
          color: palette[Math.floor(Math.random() * palette.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.14,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.92,
        })
      );

      const startTime = performance.now();
      let lastTime = startTime;

      const stopLoop = () => {
        stopped = true;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      };

      const handleVisibilityChange = () => {
        if (document.hidden) {
          stopLoop();
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);

      const render = (now: number) => {
        if (stopped) return;

        const elapsed = now - startTime;
        // Frame-rate normalized delta (1.0 at 60fps)
        const dt = Math.min(2.2, (now - lastTime) / 16.6667);
        lastTime = now;

        const fadeFactor =
          elapsed < FADE_START_MS
            ? 1
            : Math.max(
                0,
                1 - (elapsed - FADE_START_MS) / (CONFETTI_DURATION_MS - FADE_START_MS)
              );

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        let anyVisible = false;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += (p.vx + Math.sin(p.y * 0.015 + p.phase) * 0.55) * dt;
          p.y += p.vy * dt;
          p.rotation += p.rotationSpeed * dt;

          // Only recycle particles during the initial burst phase
          if (p.y > height + 24 && elapsed < FADE_START_MS - 400) {
            p.y = -18;
            p.x = Math.random() * width;
          }

          if (p.y <= height + 24 && fadeFactor > 0.01) {
            anyVisible = true;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.globalAlpha = p.alpha * fadeFactor;
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
          }
        }

        if (elapsed >= CONFETTI_DURATION_MS || !anyVisible) {
          ctx.clearRect(0, 0, width, height);
          stopLoop();
          return;
        }

        rafId = requestAnimationFrame(render);
      };

      rafId = requestAnimationFrame(render);

      return () => {
        stopLoop();
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }, [accentColor]);

    return (
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />
    );
  }
);
