import { ArrowDownRight, CalendarCheck, Flame } from 'lucide-react';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import { ASSETS, OFFICIAL_LINKS } from '../data/menu.ts';

const LazyEmberAtmosphere = React.lazy(() => import('../three/EmberAtmosphere.tsx'));

interface HeroProps {
  onOrderClick: () => void;
}

export default function Hero({ onOrderClick }: HeroProps) {
  const [mountAtmosphere, setMountAtmosphere] = useState(false);
  const photoRef = useRef<HTMLDivElement | null>(null);

  // Lazy mount Three.js ember atmosphere strictly after first paint
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false;
    const trigger = () => {
      if (!cancelled) setMountAtmosphere(true);
    };
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(trigger, { timeout: 600 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const tid = globalThis.setTimeout(trigger, 300);
    return () => {
      cancelled = true;
      globalThis.clearTimeout(tid);
    };
  }, []);

  // Subtle GPU-only pointer parallax on the studio hero photo
  useEffect(() => {
    const el = photoRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;

    const update = () => {
      currX += (targetX - currX) * 0.08;
      currY += (targetY - currY) * 0.08;
      el.style.transform = `translate3d(${currX.toFixed(2)}px, ${currY.toFixed(2)}px, 0) scale(1.03)`;
      if (Math.abs(targetX - currX) > 0.05 || Math.abs(targetY - currY) > 0.05) {
        raf = requestAnimationFrame(update);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * -18;
      targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * -14;
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      id="inicio"
      aria-label="Take a buey Bilbao"
      className="relative min-h-[calc(100svh-68px)] flex items-center overflow-hidden bg-black pt-4 pb-12 sm:py-12"
    >
      {/* Warm spotlight backdrop (pure CSS + zero blend modes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_46%,rgba(249,178,51,0.18),rgba(221,51,51,0.06)_38%,transparent_68%)]"
      />

      {/* Lazy WebGL ember & smoke atmosphere */}
      {mountAtmosphere && (
        <Suspense fallback={null}>
          <LazyEmberAtmosphere />
        </Suspense>
      )}

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10">
        {/* Left editorial typography */}
        <div className="lg:col-span-6">
          <div className="mb-3 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-buey-yellow/35 bg-buey-yellow/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-buey-yellow uppercase">
            <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Línea Take a buey · Bilbao</span>
          </div>

          <h1 className="font-display text-[clamp(3.1rem,10.5vw,7.2rem)] leading-[0.88] tracking-[0.02em] text-white uppercase">
            <span className="block overflow-hidden">
              <span data-hero-line className="block will-change-transform">
                HAMBURGUESAS
              </span>
            </span>
            <span className="block overflow-hidden text-buey-yellow">
              <span data-hero-line className="block will-change-transform">
                BUEYNÍSIMAS
              </span>
            </span>
          </h1>

          <p
            data-hero-fade
            className="mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:mt-5 sm:text-lg"
          >
            Somos <strong className="text-white">Take a buey</strong>. Cada burger lleva el nombre de
            una parada de Bilbao y nace con un blend único del restaurante{' '}
            <strong className="text-buey-yellow">Amaren</strong>: 30% buey y 70% vaca. Puro sabor,
            auténtico gustazo.
          </p>

          <div data-hero-fade className="mt-5 flex flex-wrap items-center gap-3 sm:mt-7 sm:gap-3.5">
            <button
              type="button"
              onClick={onOrderClick}
              className="touch-target inline-flex items-center gap-2 rounded-xl bg-buey-yellow px-5 py-3 text-xs font-bold tracking-wider text-black uppercase shadow-[0_12px_30px_rgba(249,178,51,0.28)] transition hover:bg-[#ffc14e] active:scale-[0.98] sm:px-6 sm:py-3.5 sm:text-sm"
            >
              <span>Haz tu pedido</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href={OFFICIAL_LINKS.reservas}
              target="_blank"
              rel="noopener noreferrer"
              className="touch-target inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-4 py-3 text-xs font-semibold tracking-wider text-white uppercase transition hover:border-buey-yellow hover:text-buey-yellow sm:px-5 sm:py-3.5 sm:text-sm"
            >
              <CalendarCheck className="h-4 w-4 text-buey-yellow" aria-hidden="true" />
              <span>Reserva mesa</span>
            </a>
          </div>

          <div
            data-hero-fade
            className="mt-6 grid max-w-lg grid-cols-3 gap-3 border-t border-white/10 pt-4 text-xs sm:mt-8 sm:gap-4 sm:pt-5 sm:text-sm"
          >
            <div>
              <p className="font-display text-xl tracking-wide text-buey-yellow sm:text-3xl">30% / 70%</p>
              <p className="text-buey-gray">Buey + Vaca Amaren</p>
            </div>
            <div>
              <p className="font-display text-xl tracking-wide text-white sm:text-3xl">8 PARADAS</p>
              <p className="text-buey-gray">De Sarriko a Santutxu</p>
            </div>
            <div>
              <p className="font-display text-xl tracking-wide text-white sm:text-3xl">PL. CIRCULAR 2</p>
              <p className="text-buey-gray">Junto a Abando</p>
            </div>
          </div>
        </div>

        {/* Right hero studio burger stage */}
        <div className="relative lg:col-span-6">
          <div className="relative mx-auto max-w-[340px] sm:max-w-[460px] lg:max-w-[540px]">
            <div
              ref={photoRef}
              className="relative overflow-hidden rounded-2xl will-change-transform"
              style={{ transform: 'translate3d(0,0,0) scale(1.02)' }}
            >
              <img
                src="/assets/aistudio/burger-abando_1a18a192.jpg"
                alt="Abando burger de Take a buey con crema de cheddar y Cheetos, beicon de Euskal Txerri y queso ahumado"
                width={1080}
                height={1350}
                fetchPriority="high"
                decoding="async"
                className="studio-fade mx-auto aspect-[4/5] w-full max-h-[42svh] object-contain sm:max-h-[62svh]"
              />
            </div>

            {/* Rotating station seal */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 right-2 flex h-20 w-20 items-center justify-center sm:right-4 sm:h-28 sm:w-28"
            >
              <svg viewBox="0 0 120 120" className="badge-spin h-full w-full">
                <defs>
                  <path
                    id="heroStationPath"
                    d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                  />
                </defs>
                <text
                  fill="#F9B233"
                  fontSize="10.2"
                  fontWeight="700"
                  letterSpacing="2.3"
                  fontFamily="Poppins, sans-serif"
                >
                  <textPath href="#heroStationPath">
                    PRÓXIMA PARADA · TU BOCA · BILBAO ·
                  </textPath>
                </text>
              </svg>
              <div className="absolute flex h-9 w-9 items-center justify-center rounded-full border border-buey-yellow/50 bg-black sm:h-10 sm:w-10">
                <img src={ASSETS.iconBurger} alt="" width={24} height={24} className="h-5 w-5 object-contain sm:h-6 sm:w-6" />
              </div>
            </div>

            {/* Station caption tag bottom-left */}
            <div className="mt-2 flex items-center justify-center gap-2 text-xs text-white/75 lg:justify-start">
              <span className="h-2.5 w-2.5 rounded-full bg-buey-red" aria-hidden="true" />
              <span className="font-semibold text-white">Parada 06 · Abando burger</span>
              <span className="text-buey-gray">—</span>
              <span className="tabular-nums font-bold text-buey-yellow">14,50 €</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom scroll cue cleanly anchored inside Hero */}
      <a
        href="#paradas"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('paradas')?.scrollIntoView({ behavior: 'smooth' });
        }}
        className="relative z-20 mt-4 hidden items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-white/60 uppercase transition hover:text-buey-yellow lg:absolute lg:bottom-3 lg:left-1/2 lg:mt-0 lg:-translate-x-1/2 lg:inline-flex"
      >
        <span>Desliza</span>
        <span className="inline-block h-4 w-[1px] bg-buey-yellow/70" aria-hidden="true" />
      </a>
    </section>
  );
}
