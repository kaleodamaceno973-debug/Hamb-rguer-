import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import anatomia01 from '../assets/images/anatomia_01_1795784524512.jpg';
import anatomia02 from '../assets/images/anatomia_02_1795784524078.jpg';
import anatomia03 from '../assets/images/anatomia_03_1795784523974.jpg';
import anatomia04 from '../assets/images/anatomia_04_1795784523029.jpg';
import anatomia05 from '../assets/images/anatomia_05_1795784522383.jpg';
import anatomia06 from '../assets/images/anatomia_06_1795784522434.jpg';
import anatomia07 from '../assets/images/anatomia_07_1795784504744.jpg';
import { useCart } from '../context/CartContext.tsx';
import { BURGERS, formatPrice } from '../data/menu.ts';

const ANATOMY_STEPS = [
  {
    layer: '01 · Base',
    title: 'Brioche artesano tostado',
    detail: 'Base tierna marcada en mantequilla para sostener sin miedo al chorreo.',
    image: anatomia01,
  },
  {
    layer: '02 · Corazón',
    title: '180 g Blend Amaren (30% buey + 70% vaca)',
    detail: 'Sellado a la plancha con bordes crujientes y centro jugoso.',
    image: anatomia02,
  },
  {
    layer: '03 · Fundido',
    title: 'Queso cheddar fundido',
    detail: 'Abraza la carne caliente aportando cremosidad y carácter.',
    image: anatomia03,
  },
  {
    layer: '04 · Huerta',
    title: 'Tomate fresco en rodaja',
    detail: 'Acidez equilibrada para refrescar cada bocado.',
    image: anatomia04,
  },
  {
    layer: '05 · Crujiente',
    title: 'Lechuga fresca de hoja limpia',
    detail: 'Textura ligera y contraste natural sobre el cheddar.',
    image: anatomia05,
  },
  {
    layer: '06 · Firma',
    title: 'Salsa Take a buey',
    detail: 'Nuestra emulsión secreta, cremosa y ligeramente ahumada.',
    image: anatomia06,
  },
  {
    layer: '07 · Cierre',
    title: 'Tapa brioche dorada · Moyua completa',
    detail: 'Parada 05 lista para morder con las dos manos. On egin.',
    image: anatomia07,
  },
];

interface AnatomySectionProps {
  reducedMotion: boolean;
  onStepChangeExpose?: (setter: (index: number) => void) => void;
}

export default function AnatomySection({
  reducedMotion,
  onStepChangeExpose,
}: AnatomySectionProps) {
  const { addItem } = useCart();
  const [activeStep, setActiveStep] = useState(reducedMotion ? 6 : 0);
  const [added, setAdded] = useState(false);

  const moyuaBurger = BURGERS.find((b) => b.id === 'moyua') ?? BURGERS[4];

  useEffect(() => {
    onStepChangeExpose?.(setActiveStep);
  }, [onStepChangeExpose]);

  // Pre-decode all 7 anatomy stages so scroll scrubbing never flashes white/blank
  useEffect(() => {
    let cancelled = false;
    ANATOMY_STEPS.forEach((step) => {
      const img = new Image();
      img.src = step.image;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {
          if (!cancelled) {
            // No-op fallback if decode rejects
          }
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddMoyua = () => {
    addItem({
      productId: moyuaBurger.id,
      name: moyuaBurger.name,
      qty: 1,
      glutenFree: false,
      note: '',
    });
    setAdded(true);
    globalThis.setTimeout(() => setAdded(false), 900);
  };

  return (
    <section
      id="anatomia"
      aria-label="Anatomía de la Moyua — capa por capa"
      className="relative min-h-[100svh] overflow-hidden border-t border-white/10 bg-black pt-20 pb-20 sm:pt-24 sm:pb-14 flex items-center"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-buey-yellow uppercase">
              Parada 05 · La clásica de Bilbao
            </p>
            <h2 className="font-display mt-1 text-[clamp(2.3rem,5vw,4.2rem)] leading-[0.92] text-white uppercase">
              Anatomía de la Moyua
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-display tabular-nums text-3xl text-buey-yellow sm:text-4xl">
              {formatPrice(moyuaBurger.price)}
            </span>
            <button
              type="button"
              onClick={handleAddMoyua}
              className="touch-target inline-flex items-center gap-2 rounded-xl bg-buey-yellow px-4 py-2.5 text-xs font-bold tracking-wider text-black uppercase transition hover:bg-[#ffc14e] active:scale-95 sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{added ? '¡Moyua añadida!' : 'Añadir la Moyua'}</span>
            </button>
          </div>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left 7 ingredient steps */}
          <ol className="order-2 grid gap-2 sm:grid-cols-2 lg:order-1 lg:col-span-5 lg:grid-cols-1">
            {ANATOMY_STEPS.map((step, idx) => {
              const isActive = idx === activeStep;
              const isBuilt = idx <= activeStep;
              return (
                <li key={step.layer}>
                  <button
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition ${
                      isActive
                        ? 'border-buey-yellow bg-buey-yellow/12 text-white'
                        : isBuilt
                        ? 'border-white/20 bg-white/[0.03] text-white/85'
                        : 'border-white/10 bg-black text-white/45 hover:border-white/25 hover:text-white/75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold tracking-wider uppercase ${
                          isActive ? 'text-buey-yellow' : 'text-buey-gray'
                        }`}
                      >
                        {step.layer}
                      </span>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-buey-red" aria-hidden="true" />
                      )}
                    </div>
                    <p className="text-sm font-semibold leading-snug">{step.title}</p>
                    {isActive && (
                      <p className="mt-1 text-xs leading-relaxed text-white/75">{step.detail}</p>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Right stacked 1:1 studio frame container */}
          <div className="order-1 lg:order-2 lg:col-span-7 flex flex-col items-center">
            <div className="relative aspect-square w-full max-w-[300px] sm:max-w-[440px] overflow-hidden rounded-2xl bg-black lg:max-w-[500px]">
              {ANATOMY_STEPS.map((step, idx) => (
                <img
                  key={step.layer}
                  src={step.image}
                  alt={`Anatomía de la Moyua — ${step.title}`}
                  width={1024}
                  height={1024}
                  loading={idx === 0 || idx === 6 ? 'eager' : 'lazy'}
                  className={`studio-fade absolute inset-0 h-full w-full object-contain transition-opacity duration-200 ${
                    idx === activeStep ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                />
              ))}
            </div>
            <p className="mt-2 text-center text-xs text-buey-gray">
              Capa {activeStep + 1} de {ANATOMY_STEPS.length} · Haz clic en cualquier capa o desliza para montarla
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
