import { ASSETS } from '../data/menu.ts';

export default function BlendSection() {
  return (
    <section
      id="blend"
      aria-label="Una carne espectacular — Blend Amaren"
      className="relative overflow-hidden border-t border-white/10 bg-[#050505] py-16 sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {/* Left grilled blend studio photo */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black">
            <img
              src={ASSETS.parrilla}
              alt="Carne del blend Amaren 30% buey y 70% vaca chisporroteando a la parrilla en Take a buey"
              width={1200}
              height={900}
              loading="lazy"
              data-blend-parallax
              className="studio-fade-wide aspect-[4/3] w-full object-cover will-change-transform"
            />
            <div className="absolute bottom-4 left-4 rounded-lg border border-buey-yellow/40 bg-black/85 px-3 py-2">
              <p className="text-[11px] font-bold tracking-[0.16em] text-buey-yellow uppercase">
                Selección oficial · Bilbao
              </p>
              <p className="font-display text-xl tracking-wide text-white uppercase">
                Restaurante Amaren
              </p>
            </div>
          </div>
        </div>

        {/* Right storytelling & donut gauge */}
        <div className="lg:col-span-6">
          <div className="mb-3 flex items-center gap-3">
            <img
              src={ASSETS.iconBlend}
              alt="Icono corte vacuno"
              width={44}
              height={44}
              className="h-10 w-10 object-contain"
            />
            <span className="text-xs font-bold tracking-[0.2em] text-buey-yellow uppercase">
              Materia prima de verdad
            </span>
          </div>

          <h2 className="font-display text-[clamp(2.5rem,5.2vw,4.3rem)] leading-[0.94] text-white uppercase">
            Una carne espectacular
          </h2>

          <p className="mt-4 text-base leading-relaxed text-white/85">
            Blend elaborado a partir de una selección de carnes del restaurante{' '}
            <strong className="text-buey-yellow">Amaren</strong>:{' '}
            <strong className="text-white">30% buey + 70% vaca</strong>. El sabor más auténtico del
            street food, en pleno centro de Bilbao. Fast food de la máxima calidad.
          </p>

          {/* Animated SVG Donut 30% buey / 70% vaca */}
          <div className="mt-8 flex flex-wrap items-center gap-6 rounded-2xl border border-white/10 bg-black/80 p-5">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                {/* 70% vaca base ring */}
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="12"
                />
                {/* 30% buey highlight arc (circumference ~289.03; 30% = 86.7) */}
                <circle
                  data-blend-ring
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="#F9B233"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray="87 289"
                  strokeDashoffset="0"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display tabular-nums text-2xl leading-none text-buey-yellow">
                  30 / 70
                </span>
                <span className="text-[10px] font-semibold tracking-wider text-white/75 uppercase">
                  Buey · Vaca
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-sm bg-buey-yellow" aria-hidden="true" />
                <span className="font-semibold text-white">30% Buey madurado Amaren</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-sm bg-white/30" aria-hidden="true" />
                <span className="font-semibold text-white/85">70% Vaca seleccionada</span>
              </div>
              <p className="pt-1 text-xs leading-relaxed text-buey-gray">
                Picado diario para conseguir el equilibrio exacto entre infiltración, jugosidad y tostado en plancha.
              </p>
            </div>
          </div>

          {/* 3 Pillar metrics */}
          <div className="mt-5 grid grid-cols-3 gap-3 text-center sm:text-left">
            <div className="rounded-xl border border-white/10 bg-black p-3.5">
              <p className="font-display text-2xl text-buey-yellow">180 g</p>
              <p className="text-xs text-white/75">De carne por burger</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black p-3.5">
              <p className="font-display text-2xl text-white">AMAREN</p>
              <p className="text-xs text-white/75">Asador de referencia</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black p-3.5">
              <p className="font-display text-2xl text-white">BRIOCHE</p>
              <p className="text-xs text-white/75">Artesano + opción sin gluten</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
