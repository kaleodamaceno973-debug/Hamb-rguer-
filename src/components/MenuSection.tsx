import { Plus, Search, ShieldCheck, WheatOff } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useCart } from '../context/CartContext.tsx';
import {
  ALL_MENU_ITEMS,
  BURGERS,
  MenuCategory,
  MenuItem,
  PIKA_BUEY,
  TAKE_A_GOXO,
  formatPrice,
  normalizeText,
} from '../data/menu.ts';

interface MenuSectionProps {
  onSelectProduct: (item: MenuItem) => void;
}

const TABS: { id: MenuCategory; label: string; emoji: string; count: number }[] = [
  { id: 'burgers', label: 'Take a Burger', emoji: '🍔', count: BURGERS.length },
  { id: 'pikabuey', label: 'Pika buey', emoji: '🥟', count: PIKA_BUEY.length },
  { id: 'goxo', label: 'Take a Goxo', emoji: '🍦', count: TAKE_A_GOXO.length },
];

export default function MenuSection({ onSelectProduct }: MenuSectionProps) {
  const { addItem } = useCart();
  const [activeTab, setActiveTab] = useState<MenuCategory>('burgers');
  const [query, setQuery] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const normalizedQuery = normalizeText(query);

  const visibleItems = useMemo(() => {
    if (normalizedQuery.length > 0) {
      return ALL_MENU_ITEMS.filter((item) => {
        const haystack = normalizeText(
          `${item.name} ${item.stationName ?? ''} ${item.ingredients} ${item.categoryLabel} ${item.tag ?? ''}`
        );
        return haystack.includes(normalizedQuery);
      });
    }
    if (activeTab === 'burgers') return BURGERS;
    if (activeTab === 'pikabuey') return PIKA_BUEY;
    return TAKE_A_GOXO;
  }, [activeTab, normalizedQuery]);

  const handleQuickAdd = (e: React.MouseEvent, item: MenuItem) => {
    e.stopPropagation();
    addItem({
      productId: item.id,
      name: item.name,
      qty: 1,
      glutenFree: false,
      note: '',
    });
    setJustAddedId(item.id);
    globalThis.setTimeout(() => setJustAddedId(null), 650);
  };

  return (
    <section id="carta" aria-label="Nuestra carta" className="border-t border-white/10 bg-[#050505] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-buey-yellow uppercase">
              Línea completa · Bilbao
            </p>
            <h2 className="font-display mt-1 text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.92] text-white uppercase">
              Nuestra carta
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
              Cada burger está planeada para que la goces de principio a fin. Ven sin miedo al chorreo,
              prepárate a mancharte las manos y a chuparte los dedos.
            </p>
          </div>

          {/* Search input (accent-insensitive) */}
          <div className="w-full max-w-sm">
            <label htmlFor="carta-buscador" className="sr-only">
              Buscar en la carta de Take a buey
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-buey-gray"
                aria-hidden="true"
              />
              <input
                id="carta-buscador"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar parada o ingrediente (ej. Santutxu, trufa...)"
                className="w-full rounded-xl border border-white/15 bg-black py-3 pl-10 pr-4 text-sm text-white placeholder:text-buey-gray focus:border-buey-yellow focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Category Tabs + Real Bilbao notices */}
        <div className="mt-7 flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div role="tablist" aria-label="Categorías de la carta" className="flex flex-wrap gap-2">
            {TABS.map((tab) => {
              const selected = activeTab === tab.id && normalizedQuery.length === 0;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (query) setQuery('');
                  }}
                  className={`touch-target inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                    selected
                      ? 'border-buey-yellow bg-buey-yellow text-black'
                      : 'border-white/15 bg-black text-white hover:border-buey-yellow/50'
                  }`}
                >
                  <span aria-hidden="true">{tab.emoji}</span>
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-nums rounded px-1.5 py-0.5 text-[11px] ${
                      selected ? 'bg-black text-buey-yellow' : 'bg-white/10 text-white/75'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-white/80">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-buey-yellow/30 bg-buey-yellow/10 px-2.5 py-1.5 text-buey-yellow">
              <WheatOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Pan sin gluten disponible en todas nuestras burgers</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-buey-gray">
              <ShieldCheck className="h-3.5 w-3.5 text-white/60" aria-hidden="true" />
              <span>Precios con IVA incluido · Alérgenos disponibles en el local</span>
            </span>
          </div>
        </div>

        {/* Active search summary */}
        {normalizedQuery.length > 0 && (
          <div className="mt-4 flex items-center justify-between text-xs text-buey-gray">
            <p>
              Mostrando <strong className="text-white">{visibleItems.length}</strong> resultado(s) para “{query}”
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="font-semibold text-buey-yellow hover:underline"
            >
              Limpiar búsqueda
            </button>
          </div>
        )}

        {/* Cards grid */}
        {visibleItems.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-black p-10 text-center">
            <p className="font-display text-2xl text-white uppercase">Sin paradas con ese filtro</p>
            <p className="mt-2 text-sm text-buey-gray">
              Prueba con otro nombre de parada de Bilbao o ingrediente.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleItems.map((item) => {
              const isBurger = item.category === 'burgers';
              return (
                <article
                  key={item.id}
                  onClick={() => onSelectProduct(item)}
                  className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/10 bg-black p-4 transition hover:border-buey-yellow/60"
                >
                  <div>
                    <div className="mb-2 flex min-h-[24px] items-center justify-between gap-2">
                      {item.stopNumber ? (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-buey-yellow uppercase">
                          <span className="h-2 w-2 rounded-full bg-buey-red" aria-hidden="true" />
                          Parada 0{item.stopNumber}
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold tracking-wider text-buey-gray uppercase">
                          {item.categoryLabel}
                        </span>
                      )}

                      {item.tag && (
                        <span className="rounded bg-buey-red/20 px-2 py-0.5 text-[10px] font-bold text-white uppercase border border-buey-red/50">
                          {item.tag}
                        </span>
                      )}
                    </div>

                    <div className="relative mb-3 overflow-hidden rounded-xl bg-black">
                      <img
                        src={item.image}
                        alt={item.name}
                        width={item.width}
                        height={item.height}
                        loading="lazy"
                        decoding="async"
                        className={`${
                          isBurger ? 'studio-fade aspect-[4/5]' : 'studio-fade-wide aspect-[16/10]'
                        } w-full object-contain transition-transform duration-300 group-hover:scale-[1.04]`}
                      />
                    </div>

                    <h3 className="font-display text-2xl leading-tight tracking-wide text-white uppercase group-hover:text-buey-yellow transition-colors">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/75 line-clamp-3">
                      {item.ingredients}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="font-display tabular-nums text-2xl text-buey-yellow">
                      {formatPrice(item.price)}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, item)}
                      aria-label={`Añadir ${item.name} al vagón`}
                      className="touch-target inline-flex items-center gap-1.5 rounded-lg bg-buey-yellow px-3.5 py-2 text-xs font-bold text-black uppercase transition hover:bg-[#ffc14e] active:scale-95"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{justAddedId === item.id ? '¡Añadido!' : 'Añadir'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
