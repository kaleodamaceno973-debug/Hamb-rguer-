import { Plus, TrainFront } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext.tsx';
import { BURGERS, MenuItem, formatPrice } from '../data/menu.ts';

interface MetroStopsSectionProps {
  onSelectProduct: (item: MenuItem) => void;
  reducedMotion: boolean;
  onStopChangeExpose?: (setter: (index: number) => void) => void;
}

export default function MetroStopsSection({
  onSelectProduct,
  reducedMotion,
  onStopChangeExpose,
}: MetroStopsSectionProps) {
  const { addItem } = useCart();
  const [activeStop, setActiveStop] = useState(0);
  const [addedPulseId, setAddedPulseId] = useState<string | null>(null);
  const stationRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    onStopChangeExpose?.(setActiveStop);
  }, [onStopChangeExpose]);

  const currentBurger = BURGERS[activeStop] ?? BURGERS[0];
  const progressPct = ((activeStop + 1) / BURGERS.length) * 100;
  const trackPct = (activeStop / Math.max(1, BURGERS.length - 1)) * 100;

  const handleQuickAdd = (item: MenuItem) => {
    addItem({
      productId: item.id,
      name: item.name,
      qty: 1,
      glutenFree: false,
      note: '',
    });
    setAddedPulseId(item.id);
    globalThis.setTimeout(() => setAddedPulseId(null), 650);
  };

  if (reducedMotion) {
    return (
      <section id="paradas" aria-label="Las 8 paradas de Take a buey" className="bg-black py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-buey-yellow uppercase">
                Línea Take a buey · 8 estaciones
              </p>
              <h2 className="font-display mt-1 text-4xl tracking-wide text-white uppercase sm:text-6xl">
                ¿En qué parada te bajas?
              </h2>
            </div>
            <p className="max-w-md text-sm text-buey-gray">
              Recorre la línea de Bilbao desde Sarriko hasta Santutxu. Todas con 180 g de blend Amaren.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BURGERS.map((burger, idx) => (
              <article
                key={burger.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d0d0d] p-4"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-buey-yellow uppercase">
                      <span className="h-2.5 w-2.5 rounded-full bg-buey-red" aria-hidden="true" />
                      Parada 0{idx + 1} · {burger.stationName}
                    </span>
                    <span className="tabular-nums text-white">{formatPrice(burger.price)}</span>
                  </div>
                  <img
                    src={burger.image}
                    alt={burger.name}
                    width={burger.width}
                    height={burger.height}
                    loading="lazy"
                    className="studio-fade mb-3 aspect-[4/5] w-full rounded-xl object-contain"
                  />
                  <h3 className="font-display text-2xl tracking-wide text-white uppercase">{burger.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/70">{burger.ingredients}</p>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(burger)}
                    className="touch-target flex-1 rounded-lg bg-buey-yellow px-3 py-2 text-xs font-bold text-black uppercase transition hover:bg-[#ffc14e]"
                  >
                    {addedPulseId === burger.id ? '¡Añadida!' : 'Añadir'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(burger)}
                    className="touch-target rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:border-buey-yellow"
                  >
                    Detalle
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="paradas"
      aria-label="¿En qué parada te bajas? Recorrido de metro por Bilbao"
      className="relative min-h-[100svh] overflow-hidden bg-black pt-20 pb-20 sm:pt-24 sm:pb-10 flex flex-col justify-center"
    >
      {/* Ambient radial ember */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_68%_58%,rgba(249,178,51,0.14),transparent_58%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* Header + LED readout */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-buey-yellow uppercase sm:text-xs">
              Viaje en metro · Línea Take a buey
            </p>
            <h2 className="font-display text-[clamp(2.1rem,5vw,4rem)] leading-[0.92] text-white uppercase">
              ¿En qué parada te bajas?
            </h2>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-buey-yellow/35 bg-[#100d06] px-3.5 py-2">
            <span className="h-2.5 w-2.5 rounded-full bg-buey-red" aria-hidden="true" />
            <div className="leading-tight">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-buey-gray uppercase">
                Próxima parada · 0{activeStop + 1}/0{BURGERS.length}
              </p>
              <p className="font-display text-xl tracking-[0.08em] text-buey-yellow uppercase sm:text-2xl">
                {currentBurger.stationName}
              </p>
            </div>
          </div>
        </div>

        {/* Horizontal Metro Track with 8 stops & sliding vagón */}
        <div className="relative mt-4 mb-4 sm:mt-6 sm:mb-6">
          <div className="relative mx-auto px-1 sm:px-4">
            {/* Base yellow line */}
            <div className="relative h-1.5 w-full rounded-full bg-white/15">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-buey-yellow transition-[width] duration-300"
                style={{ width: `${trackPct}%` }}
              />
              {/* Sliding train vagón badge */}
              <div
                aria-hidden="true"
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-[left] duration-300"
                style={{ left: `${trackPct}%` }}
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-md border border-black bg-buey-yellow text-black shadow-[0_0_14px_rgba(249,178,51,0.55)]">
                  <TrainFront className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* 8 Station dots — horizontally scrollable full names on mobile, 8-col grid on desktop */}
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-8 sm:overflow-visible">
              {BURGERS.map((stop, idx) => {
                const isActive = idx === activeStop;
                const isPassed = idx < activeStop;
                return (
                  <button
                    key={stop.id}
                    ref={(el) => {
                      stationRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => setActiveStop(idx)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-left transition sm:shrink ${
                      isActive
                        ? 'border-buey-yellow bg-buey-yellow/15 text-white'
                        : isPassed
                        ? 'border-white/15 bg-white/[0.04] text-white/80 hover:border-buey-yellow/40'
                        : 'border-white/10 bg-transparent text-buey-gray hover:border-white/30 hover:text-white'
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        isActive ? 'bg-buey-red ring-2 ring-buey-yellow' : isPassed ? 'bg-buey-yellow' : 'bg-white/30'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="whitespace-nowrap text-[11px] font-semibold sm:truncate">{stop.stationName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Featured Active Station Stage */}
        <div className="grid items-center gap-5 lg:grid-cols-12 lg:gap-8">
          {/* Station Info & CTA */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-buey-yellow px-2.5 py-1 text-xs font-bold tracking-wider text-black uppercase">
                Parada 0{activeStop + 1}
              </span>
              {currentBurger.tag && (
                <span className="rounded-md border border-buey-red/60 bg-buey-red/20 px-2.5 py-1 text-xs font-bold tracking-wider text-white uppercase">
                  {currentBurger.tag}
                </span>
              )}
            </div>

            <h3 className="font-display mt-2 text-[clamp(2rem,4.5vw,3.6rem)] leading-[0.95] text-white uppercase">
              {currentBurger.name}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-white/80 sm:mt-3 sm:text-base">
              {currentBurger.ingredients}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-5 sm:gap-4">
              <div>
                <p className="text-[10px] tracking-widest text-buey-gray uppercase sm:text-[11px]">Precio carta</p>
                <p className="font-display tabular-nums text-3xl leading-none text-buey-yellow sm:text-4xl">
                  {formatPrice(currentBurger.price)}
                </p>
              </div>

              <div className="flex flex-1 flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleQuickAdd(currentBurger)}
                  className="touch-target inline-flex items-center justify-center gap-2 rounded-xl bg-buey-yellow px-4 py-2.5 text-xs font-bold text-black uppercase transition hover:bg-[#ffc14e] active:scale-95 sm:px-5 sm:py-3 sm:text-sm"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{addedPulseId === currentBurger.id ? '¡En tu vagón!' : 'Añadir'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProduct(currentBurger)}
                  className="touch-target rounded-xl border border-white/20 bg-white/5 px-3.5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition hover:border-buey-yellow hover:text-buey-yellow sm:px-4 sm:py-3"
                >
                  Personalizar pan
                </button>
              </div>
            </div>

            {/* Line progress bar */}
            <div className="mt-4 hidden sm:block">
              <div className="mb-1 flex items-center justify-between text-[11px] text-buey-gray">
                <span>Recorrido de línea</span>
                <span className="tabular-nums font-semibold text-white">{Math.round(progressPct)}%</span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-buey-yellow transition-[width] duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Studio Photo Stage */}
          <div className="order-1 lg:order-2 lg:col-span-7 flex justify-center">
            <div className="relative w-full max-w-[260px] sm:max-w-[380px] lg:max-w-[430px]">
              <img
                key={currentBurger.id}
                src={currentBurger.image}
                alt={currentBurger.name}
                width={currentBurger.width}
                height={currentBurger.height}
                className="studio-fade mx-auto aspect-[4/5] w-full max-h-[32svh] object-contain transition-transform duration-300 sm:max-h-[52svh]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
