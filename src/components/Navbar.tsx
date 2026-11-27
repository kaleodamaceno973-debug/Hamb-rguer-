import { Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext.tsx';
import { ASSETS } from '../data/menu.ts';

interface NavbarProps {
  onNavigate: (targetId: string) => void;
}

const NAV_LINKS = [
  { id: 'paradas', label: 'Paradas' },
  { id: 'blend', label: 'El Blend' },
  { id: 'anatomia', label: 'Anatomía' },
  { id: 'carta', label: 'Carta' },
  { id: 'encuentranos', label: 'Encuéntranos' },
];

export default function Navbar({ onNavigate }: NavbarProps) {
  const { totalCount, openCart, lastAddedStamp } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!lastAddedStamp) return;
    setPulsing(true);
    const id = globalThis.setTimeout(() => setPulsing(false), 450);
    return () => globalThis.clearTimeout(id);
  }, [lastAddedStamp]);

  const handleLink = (id: string) => {
    const wasOpen = mobileOpen;
    setMobileOpen(false);
    if (!wasOpen) {
      onNavigate(id);
      return;
    }
    // The open mobile menu sits in the page flow: measure the target only after it has collapsed,
    // otherwise the scroll overshoots by the menu's height.
    requestAnimationFrame(() => requestAnimationFrame(() => onNavigate(id)));
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-white/10 bg-[#080808]/95 shadow-[0_8px_28px_rgba(0,0,0,0.65)]'
          : 'border-b border-transparent bg-black/85'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        {/* Zone 1: Official Bilbao brand mark */}
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            handleLink('inicio');
          }}
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline-buey-yellow"
          aria-label="Take a buey Bilbao — Volver arriba"
        >
          <img
            src={ASSETS.logoYellow}
            alt="Logotipo Take a buey Bilbao"
            width={42}
            height={42}
            className="h-10 w-10 rounded-lg object-contain sm:h-11 sm:w-11"
          />
          <div className="leading-none">
            <span className="font-display block text-lg tracking-[0.06em] text-buey-yellow sm:text-2xl">
              TAKE A BUEY
            </span>
            <span className="hidden text-[10px] font-medium tracking-[0.18em] text-white/70 uppercase sm:block">
              Bilbao · Plaza Circular 2
            </span>
          </div>
        </a>

        {/* Zone 2: Single-row concise links (desktop) */}
        <nav aria-label="Navegación principal" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLink(link.id);
              }}
              className="whitespace-nowrap text-sm font-medium text-white/85 transition-colors hover:text-buey-yellow"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA ("Tu vagón") + Mobile drawer button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openCart}
            data-cart-target
            aria-label={`Abrir tu vagón de pedido con ${totalCount} artículos`}
            className={`touch-target inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-buey-yellow px-3 py-2 text-xs font-bold uppercase tracking-wider text-black transition-transform sm:gap-2 sm:px-4 sm:text-sm hover:bg-[#ffbf4d] active:scale-95 ${
              pulsing ? 'scale-105 ring-2 ring-white/80' : ''
            }`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Tu vagón</span>
            <span className="tabular-nums rounded bg-black px-1.5 py-0.5 text-[11px] font-bold text-buey-yellow">
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="touch-target inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/5 p-2 text-white md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Menú móvil"
          className="border-t border-white/10 bg-[#0b0b0b] px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLink(link.id);
                  }}
                  className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-medium text-white transition hover:bg-white/5 hover:text-buey-yellow"
                >
                  <span>{link.label}</span>
                  <span className="h-2 w-2 rounded-full bg-buey-red" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
