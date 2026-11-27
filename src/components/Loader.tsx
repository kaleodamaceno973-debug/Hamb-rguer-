import { useEffect, useState } from 'react';

interface LoaderProps {
  onComplete?: () => void;
}

export default function Loader({ onComplete }: LoaderProps) {
  const [progress, setProgress] = useState(12);
  const [opening, setOpening] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setHidden(true);
      onComplete?.();
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 850; // <= 1.2s total

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - ratio, 2);
      setProgress(Math.round(12 + eased * 88));
      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setOpening(true);
        globalThis.setTimeout(() => {
          setHidden(true);
          onComplete?.();
        }, 320);
      }
    };

    rafId = requestAnimationFrame(tick);

    // Failsafe so loader never blocks page under any circumstance
    const failsafe = globalThis.setTimeout(() => {
      setOpening(true);
      setHidden(true);
      onComplete?.();
    }, 1250);

    return () => {
      cancelAnimationFrame(rafId);
      globalThis.clearTimeout(failsafe);
    };
  }, [onComplete]);

  if (hidden) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Cargando Take a buey"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden pointer-events-auto"
    >
      {/* Left vagón door */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 bg-black border-r border-buey-yellow/25 transition-transform duration-300 ease-out will-change-transform ${
          opening ? '-translate-x-full' : 'translate-x-0'
        }`}
      />
      {/* Right vagón door */}
      <div
        className={`absolute inset-y-0 right-0 w-1/2 bg-black border-l border-buey-yellow/25 transition-transform duration-300 ease-out will-change-transform ${
          opening ? 'translate-x-full' : 'translate-x-0'
        }`}
      />

      {/* Center metro diamond & yellow progress bar */}
      <div
        className={`relative z-10 flex flex-col items-center gap-4 px-6 transition-opacity duration-200 ${
          opening ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <svg width="78" height="78" viewBox="0 0 80 80" aria-hidden="true" className="drop-shadow-[0_0_18px_rgba(249,178,51,0.3)]">
          <rect
            x="40"
            y="8"
            width="45"
            height="45"
            rx="6"
            transform="rotate(45 40 8)"
            fill="none"
            stroke="#F9B233"
            strokeWidth="3.5"
            strokeDasharray="185"
            strokeDashoffset={Math.round(185 * (1 - progress / 100))}
          />
          <text
            x="40"
            y="45"
            textAnchor="middle"
            fill="#F9B233"
            fontFamily="Bebas Neue, sans-serif"
            fontSize="18"
            letterSpacing="1.5"
          >
            TB
          </text>
        </svg>

        <div className="text-center">
          <p className="font-display text-2xl tracking-[0.14em] text-white uppercase">TAKE A BUEY · BILBAO</p>
          <p className="mt-0.5 text-xs tracking-widest text-buey-gray uppercase">Abriendo puertas del vagón</p>
        </div>

        <div className="h-1.5 w-52 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-buey-yellow transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="tabular-nums text-[11px] font-semibold text-buey-yellow">{progress}%</span>
      </div>
    </div>
  );
}
