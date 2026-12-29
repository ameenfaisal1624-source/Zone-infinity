import { useEffect, useState } from 'react';
import { CryogonIcon } from './CryogonIcon';

const LOADING_TIPS = [
  'Tip: Target Sniper rifles first!',
  'Tip: Extract early in Extraction Mode to keep your Cryogons!',
  'Tip: Dash behind Shielded Brutes or punish them after a slam!',
  'Tip: Use Crystal Pillars as cover against laser sightlines!',
];

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [tipIndex, setTipIndex] = useState(() =>
    Math.floor(Math.random() * LOADING_TIPS.length)
  );
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const durationMs = 1500;
    const start = performance.now();
    let rafId = 0;
    let fadeTimer = 0;
    let doneTimer = 0;

    const tipTimer = window.setInterval(() => {
      setTipIndex((i) => (i + 1) % LOADING_TIPS.length);
    }, 750);

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      // Smooth ease-out curve reaching 100% crisply at 1.5s
      const eased = 1 - Math.pow(1 - t, 2.2);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        fadeTimer = window.setTimeout(() => {
          setFading(true);
          doneTimer = window.setTimeout(onComplete, 360);
        }, 60);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(tipTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 bg-[#050b16] transition-opacity duration-[350ms] ease-out ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle Cosmic Backdrop Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(34, 211, 238, 0.16), rgba(14, 116, 144, 0.04) 36%, rgba(5, 11, 22, 0) 68%)',
        }}
      />

      <div className="relative flex flex-col items-center text-center max-w-md w-full">
        {/* Glowing Cyan Crystal Emblem */}
        <div className="animate-float-slow relative flex items-center justify-center mb-6">
          <div
            className="absolute w-28 h-28 rounded-full blur-xl opacity-55"
            style={{
              background:
                'radial-gradient(circle, rgba(34, 211, 238, 0.75) 0%, rgba(14, 165, 233, 0) 72%)',
            }}
          />
          <CryogonIcon className="relative w-16 h-20 drop-shadow-[0_0_20px_rgba(34,211,238,0.85)]" />
        </div>

        <h1 className="font-pixel title-pixel-glow text-3xl sm:text-4xl tracking-wider text-sky-100">
          ZONE INFINITY
        </h1>

        {/* Pixel-Art Progress Bar */}
        <div className="mt-7 w-full max-w-xs">
          <div className="flex items-center justify-between mb-1.5 font-pixel text-[11px] text-cyan-300 tabular-nums">
            <span>INITIALIZING</span>
            <span>{progress}%</span>
          </div>
          <div className="h-4 w-full p-0.5 bg-slate-950 border-2 border-cyan-400/70 shadow-[0_0_16px_rgba(34,211,238,0.25)]">
            <div
              className="h-full bg-gradient-to-r from-sky-500 via-cyan-300 to-sky-100"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Rotating Gameplay Tip */}
        <p className="mt-5 min-h-[2.5rem] text-xs sm:text-sm font-medium text-sky-200/85 leading-snug">
          {LOADING_TIPS[tipIndex]}
        </p>
      </div>
    </div>
  );
}
