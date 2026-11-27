import { ArrowUpRight, Bike, MessageCircle, Newspaper, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext.tsx';
import { ACTUALIDAD_POSTS, ASSETS, OFFICIAL_LINKS } from '../data/menu.ts';

interface ChannelsAndNewsSectionProps {
  onGoToMenu: () => void;
}

const DELIVERY_CHANNELS = [
  {
    name: 'Recoger en local',
    badge: 'Sin espera',
    desc: 'Pide online y pasa a por tu vagón por Plaza Circular 2.',
    url: OFFICIAL_LINKS.recoger,
    cta: 'Pedir para recoger',
  },
  {
    name: 'Glovo',
    badge: 'A domicilio',
    desc: 'Envío rápido en Bilbao directo desde nuestra plancha.',
    url: OFFICIAL_LINKS.glovo,
    cta: 'Pedir en Glovo',
  },
  {
    name: 'Just Eat',
    badge: 'A domicilio',
    desc: 'Tu parada favorita en casa en pocos minutos.',
    url: OFFICIAL_LINKS.justEat,
    cta: 'Pedir en Just Eat',
  },
  {
    name: 'Uber Eats',
    badge: 'A domicilio',
    desc: 'Disponible todos los días según horario de cocina.',
    url: OFFICIAL_LINKS.uberEats,
    cta: 'Pedir en Uber Eats',
  },
];

export default function ChannelsAndNewsSection({ onGoToMenu }: ChannelsAndNewsSectionProps) {
  const { totalCount, openCart } = useCart();

  return (
    <section
      id="pedir"
      aria-label="Pide como quieras y actualidad de Take a buey"
      className="border-t border-white/10 bg-black py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-20">
        {/* Te las llevamos a casa */}
        <div>
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold tracking-[0.2em] text-buey-yellow uppercase">
                En el local, para recoger o a domicilio
              </p>
              <h2 className="font-display mt-1 text-[clamp(2.5rem,5vw,4.3rem)] leading-[0.92] text-white uppercase">
                Te las llevamos a casa
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                Puedes disfrutar nuestras hamburguesas en el local, venir a recogerlas o pedir a
                domicilio. Tú eliges.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0b]">
                <img
                  src={ASSETS.bannerParadas}
                  alt="Selección de burgers artesanales Take a buey Bilbao"
                  width={1600}
                  height={900}
                  loading="lazy"
                  className="studio-fade-wide aspect-[16/7] w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4 Official Channels + 5th Highlighted Direct WhatsApp Card */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {DELIVERY_CHANNELS.map((ch) => (
              <a
                key={ch.name}
                href={ch.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0b0b] p-5 transition hover:border-buey-yellow/60"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-buey-gray uppercase">{ch.badge}</span>
                    <Bike className="h-4 w-4 text-buey-yellow" aria-hidden="true" />
                  </div>
                  <h3 className="font-display mt-2 text-2xl text-white uppercase group-hover:text-buey-yellow transition-colors">
                    {ch.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/75">{ch.desc}</p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-buey-yellow uppercase">
                  <span>{ch.cta}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}

            {/* 5th Highlighted Card: Direct WhatsApp zero commissions */}
            <div className="flex flex-col justify-between rounded-2xl border-2 border-buey-yellow bg-[#141005] p-5 shadow-[0_10px_30px_rgba(249,178,51,0.14)]">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded bg-buey-yellow px-2 py-0.5 text-[10px] font-bold text-black uppercase">
                    Nuevo canal
                  </span>
                  <MessageCircle className="h-4 w-4 text-buey-yellow" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-2 text-2xl text-buey-yellow uppercase">
                  WhatsApp directo · sin comisiones
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                  Arma tu vagón en la carta y envía tu pedido directo al local en 10 segundos, sin intermediarios.
                </p>
              </div>

              <button
                type="button"
                onClick={() => (totalCount > 0 ? openCart() : onGoToMenu())}
                className="touch-target mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-buey-yellow px-3 py-2 text-xs font-bold text-black uppercase transition hover:bg-[#ffc14e]"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{totalCount > 0 ? `Abrir tu vagón (${totalCount})` : 'Armar pedido ahora'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Actualidad */}
        <div>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-buey-yellow uppercase">
                Prensa y eventos · Bilbao
              </p>
              <h2 className="font-display mt-1 text-[clamp(2.3rem,4.5vw,3.8rem)] leading-[0.94] text-white uppercase">
                Actualidad Take a buey
              </h2>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {ACTUALIDAD_POSTS.map((post) => (
              <a
                key={post.title}
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0b0b] p-5 transition hover:border-buey-yellow/60"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-buey-gray">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-buey-yellow">
                      <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Actualidad</span>
                    </span>
                    <time>{post.date}</time>
                  </div>
                  <h3 className="font-display mt-3 text-2xl leading-tight text-white uppercase group-hover:text-buey-yellow transition-colors">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/75">{post.summary}</p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-white uppercase group-hover:text-buey-yellow">
                  <span>Leer en takeabuey.com</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
