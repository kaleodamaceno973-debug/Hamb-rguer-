import { ShoppingBag } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useCart } from '../context/CartContext.tsx';
import { ASSETS, GROUP_RESTAURANTS, OFFICIAL_LINKS } from '../data/menu.ts';

interface FooterProps {
  onOrderClick: () => void;
}

export function BilbaoFooter({ onOrderClick }: FooterProps) {
  const { totalCount } = useCart();

  return (
    <footer className="border-t border-white/10 bg-[#050505] pb-32 pt-14 text-white sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand + Official Logo */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={ASSETS.logoYellow}
                alt="Logotipo oficial Take a buey"
                width={52}
                height={52}
                loading="lazy"
                className="h-12 w-12 rounded-xl object-contain"
              />
              <div>
                <p className="font-display text-2xl tracking-wider text-buey-yellow uppercase">TAKE A BUEY</p>
                <p className="text-xs text-buey-gray">Hamburguesas bueynísimas · Bilbao</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-white/70">
              Plaza Circular 2, 48008 Bilbao · Tel. 944 454 262 · info@takeabuey.com
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-semibold text-white/80">
              <a href={OFFICIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-buey-yellow">
                Instagram
              </a>
              <span aria-hidden="true" className="text-white/25">·</span>
              <a href={OFFICIAL_LINKS.tiktok} target="_blank" rel="noopener noreferrer" className="hover:text-buey-yellow">
                TikTok
              </a>
              <span aria-hidden="true" className="text-white/25">·</span>
              <a href={OFFICIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-buey-yellow">
                Facebook
              </a>
              <span aria-hidden="true" className="text-white/25">·</span>
              <a href={OFFICIAL_LINKS.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-buey-yellow">
                YouTube
              </a>
            </div>
          </div>

          {/* Group Restaurants */}
          <div className="md:col-span-5">
            <p className="text-xs font-bold tracking-[0.18em] text-buey-yellow uppercase">
              Visita también en Bilbao
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-white/80">
              {GROUP_RESTAURANTS.map((rest) => (
                <li key={rest.name}>
                  <a
                    href={rest.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block py-0.5 transition hover:text-buey-yellow"
                  >
                    {rest.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Redesign credit */}
          <div className="md:col-span-3 space-y-3 text-xs text-white/70">
            <p className="font-bold tracking-[0.18em] text-buey-yellow uppercase">Información legal</p>
            <ul className="space-y-1.5">
              <li>
                <a href={OFFICIAL_LINKS.avisoLegal} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  Aviso legal
                </a>
              </li>
              <li>
                <a href={OFFICIAL_LINKS.privacidad} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  Política de privacidad
                </a>
              </li>
              <li>
                <a href={OFFICIAL_LINKS.cookies} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  Política de cookies
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-[11px] text-buey-gray">
          <p>Propuesta de rediseño para Take a buey Bilbao · por Kal Digital Solutions</p>
          <p>Datos de local y carta oficiales de takeabuey.com</p>
        </div>
      </div>

      {/* Mobile sticky bottom CTA bar (never collides with floating cart pill which sits higher when items > 0) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-buey-yellow/35 bg-black/95 px-4 py-2.5 sm:hidden">
        <button
          type="button"
          onClick={onOrderClick}
          className="touch-target flex w-full items-center justify-center gap-2 rounded-xl bg-buey-yellow px-4 py-2.5 text-sm font-bold text-black uppercase"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>{totalCount > 0 ? `Ver carta · ${totalCount} en vagón` : 'Haz tu pedido · Ver carta'}</span>
        </button>
      </div>
    </footer>
  );
}

export function DiamondCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const node = cursorRef.current;
    if (!node) return;

    document.documentElement.classList.add('custom-cursor-active');
    let visible = false;
    let expanded = false;
    let raf = 0;
    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;

    const render = () => {
      cx += (tx - cx) * 0.25;
      cy += (ty - cy) * 0.25;
      const scale = expanded ? 1.55 : 1;
      node.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) rotate(45deg) scale(${scale})`;
      if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) {
        raf = requestAnimationFrame(render);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        node.style.opacity = '1';
      }
      const target = e.target as HTMLElement | null;
      expanded = Boolean(target?.closest('a, button, input, select, label, [role="button"]'));
      if (!raf) raf = requestAnimationFrame(render);
    };

    const onLeave = () => {
      visible = false;
      node.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[120] hidden h-3.5 w-3.5 rounded-[2px] border-2 border-buey-yellow bg-black/50 opacity-0 transition-opacity duration-150 will-change-transform lg:block"
    />
  );
}
