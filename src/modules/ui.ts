import { cart, CartItem, DELIVERY_ZONES } from './cart.ts';
import {
  ALLERGENS,
  AllergenId,
  CATEGORIES,
  CategoryId,
  COMBO_DRINKS,
  COMBO_UPGRADE_PRICE,
  DONENESS_OPTIONS,
  EXTRA_OPTIONS,
  formatPrice,
  MENU_ITEMS,
  MenuItem,
  normalizeText,
} from './menuData.ts';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  CheckoutPayload,
  generateOrderCode,
  getMadridOpeningStatus,
  validateCheckout,
} from './whatsapp.ts';

interface ReviewItem {
  author: string;
  neighborhood: string;
  rating: number;
  date: string;
  text: string;
  order: string;
}

const REVIEWS: ReviewItem[] = [
  {
    author: 'Lucía Fernández',
    neighborhood: 'Malasaña, Madrid',
    rating: 5,
    date: 'Hace 3 días',
    text: 'Los bordes crujientes de la Doble Smash Malasaña son de otro planeta. El brioche aguanta hasta el último bocado sin deshacerse y el pedido por WhatsApp tardó 18 minutos en llegar.',
    order: 'Doble Smash Malasaña + Patatas Cheddar',
  },
  {
    author: 'Marcos Velasco',
    neighborhood: 'Chamberí, Madrid',
    rating: 5,
    date: 'Hace 1 semana',
    text: 'La Trufada & Boletus tiene el punto justo de trufa sin tapar el sabor de la vaca gallega. Pedí por Bizum para recoger al salir del metro Tribunal y estaba recién salida de la chapa.',
    order: 'Trufada & Boletus',
  },
  {
    author: 'Elena Domínguez',
    neighborhood: 'Conde Duque, Madrid',
    rating: 5,
    date: 'Hace 2 semanas',
    text: 'Por fin una burger veggie que cruje de verdad. La Portobello Crunch con alioli de ajo negro está brutal, y las patatas caseras llegan súper crujientes.',
    order: 'Portobello Crunch + Boniato Frito',
  },
  {
    author: 'Javier Ortega',
    neighborhood: 'Chueca, Madrid',
    rating: 5,
    date: 'Hace 3 semanas',
    text: 'Si te gusta el picante real, La Brasa Picante y el pollo Nashville no defraudan. Todo cuidado al detalle y sin complicaciones para pedir.',
    order: 'La Brasa Picante + IPA Madrileña',
  },
];

let activeCategory: 'todos' | CategoryId = 'todos';
let searchQuery = '';
let activeCustomItem: MenuItem | null = null;
let customQty = 1;
let lastOrderLink: { url: string; code: string; message: string } | null = null;

function renderAllergenChips(allergens: AllergenId[]): string {
  if (!allergens.length) {
    return '<span class="text-xs text-[#b7aaa0]">Sin alérgenos declarados</span>';
  }
  return allergens
    .map((id) => {
      const info = ALLERGENS[id];
      return `<span class="inline-flex items-center gap-1 text-[11px] font-medium tracking-wide text-[#d4c8bc] border border-[#f4ebdd]/15 px-1.5 py-0.5 rounded" title="${info.label}" aria-label="Alérgeno: ${info.label}">${info.short}</span>`;
    })
    .join('');
}

function renderBadgesText(item: MenuItem): string {
  const parts: string[] = [item.categoryLabel];
  if (item.badges?.includes('nuevo')) parts.push('Nuevo');
  if (item.badges?.includes('picante')) parts.push('Picante');
  if (item.badges?.includes('vegetariano')) parts.push('Vegetariano');
  return parts.join(' · ');
}

function showToast(message: string): void {
  const toast = document.getElementById('buey-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
  toast.classList.add('opacity-100', 'translate-y-0');
  window.clearTimeout(Number(toast.dataset.timer || 0));
  const id = window.setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
    toast.classList.remove('opacity-100', 'translate-y-0');
  }, 2600);
  toast.dataset.timer = String(id);
}

function quickAddProduct(item: MenuItem): void {
  cart.addItem({
    productId: item.id,
    name: item.name,
    unitPrice: item.price,
    qty: 1,
    doneness: item.supportsDoneness ? 'Al punto' : undefined,
    extras: [],
    removed: [],
    isCombo: false,
  });
  showToast(`Añadido: ${item.name}`);
}

export function renderFeaturedCarousel(): void {
  const track = document.getElementById('featured-track');
  if (!track) return;

  const featured = MENU_ITEMS.filter((i) => i.featured);
  track.innerHTML = featured
    .map(
      (item) => `
      <article class="tilt-card snap-start shrink-0 w-[290px] sm:w-[330px] bg-[#1d1716] border border-[#f4ebdd]/10 rounded-xl p-5 flex flex-col justify-between group hover:border-[#e8541e]/50 transition-colors">
        <div>
          <div class="relative aspect-[4/3] w-full rounded-lg bg-[#141010] border border-[#f4ebdd]/5 flex items-center justify-center overflow-hidden mb-4">
            <img
              src="${item.image}"
              alt="${item.name} - ${item.categoryLabel} artesanal de Take a buey"
              loading="lazy"
              decoding="async"
              referrerpolicy="no-referrer"
              class="w-4/5 h-4/5 object-contain transition-transform duration-300 group-hover:scale-105"
              onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
            />
            <div class="hidden absolute inset-0 items-center justify-center text-center p-4 text-xs text-[#b7aaa0]">
              <span>${item.name}</span>
            </div>
          </div>
          <p class="text-xs uppercase tracking-wider text-[#f2b33d] font-semibold mb-1">
            ${renderBadgesText(item)}
          </p>
          <h3 class="font-display text-2xl font-bold uppercase tracking-tight text-[#f4ebdd] mb-1.5">
            ${item.name}
          </h3>
          <p class="text-sm text-[#b7aaa0] leading-relaxed line-clamp-3 mb-4">
            ${item.description}
          </p>
        </div>
        <div class="pt-3 border-t border-[#f4ebdd]/10 flex items-center justify-between gap-3">
          <span class="font-display text-2xl font-bold text-[#f4ebdd] tabular-nums">
            ${formatPrice(item.price)}
          </span>
          <div class="flex items-center gap-2">
            ${
              item.customizable
                ? `<button type="button" data-customize="${item.id}" class="touch-target px-3 py-2 text-xs font-semibold text-[#f4ebdd] border border-[#f4ebdd]/20 rounded-lg hover:border-[#f2b33d] transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    Personalizar
                  </button>`
                : ''
            }
            <button type="button" data-quick-add="${item.id}" class="touch-target px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#e8541e] text-[#141010] rounded-lg hover:bg-[#f2b33d] transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              Añadir
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join('');

  // Subtle 3D tilt on desktop pointer
  if (!window.matchMedia('(pointer: coarse)').matches) {
    track.querySelectorAll<HTMLElement>('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(800px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }
}

export function renderMenuFilters(): void {
  const container = document.getElementById('menu-filters');
  if (!container) return;

  container.innerHTML = CATEGORIES.map((cat) => {
    const isActive = cat.id === activeCategory;
    return `
      <button
        type="button"
        data-filter="${cat.id}"
        aria-pressed="${isActive}"
        class="touch-target px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          isActive
            ? 'bg-[#e8541e] text-[#141010]'
            : 'bg-[#1d1716] text-[#f4ebdd]/80 border border-[#f4ebdd]/12 hover:border-[#f2b33d]/50 hover:text-[#f4ebdd]'
        }"
      >
        ${cat.label}
      </button>
    `;
  }).join('');
}

export function renderMenuGrid(): void {
  const grid = document.getElementById('menu-grid');
  const countEl = document.getElementById('menu-count');
  if (!grid) return;

  const q = normalizeText(searchQuery);
  const filtered = MENU_ITEMS.filter((item) => {
    const matchesCat = activeCategory === 'todos' || item.category === activeCategory;
    if (!matchesCat) return false;
    if (!q) return true;
    const haystack = normalizeText(`${item.name} ${item.description} ${item.categoryLabel}`);
    return haystack.includes(q);
  });

  if (countEl) {
    countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'plato' : 'platos'}`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-12 px-6 text-center bg-[#1d1716] border border-[#f4ebdd]/10 rounded-xl">
        <p class="font-display text-2xl uppercase text-[#f4ebdd] mb-2">Sin resultados para "${searchQuery}"</p>
        <p class="text-sm text-[#b7aaa0] mb-4">Prueba otra categoría o limpia el buscador para ver toda la carta.</p>
        <button type="button" id="reset-menu-search" class="touch-target px-5 py-2.5 text-sm font-bold bg-[#e8541e] text-[#141010] rounded-lg cursor-pointer">
          Ver toda la carta
        </button>
      </div>
    `;
    document.getElementById('reset-menu-search')?.addEventListener('click', () => {
      activeCategory = 'todos';
      searchQuery = '';
      const searchInput = document.getElementById('menu-search') as HTMLInputElement | null;
      if (searchInput) searchInput.value = '';
      renderMenuFilters();
      renderMenuGrid();
    });
    return;
  }

  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="bg-[#1d1716] border border-[#f4ebdd]/10 rounded-xl p-5 flex flex-col justify-between hover:border-[#f4ebdd]/25 transition-colors">
        <div>
          <div class="flex items-start gap-4 mb-3">
            <div class="w-24 h-24 shrink-0 rounded-lg bg-[#141010] border border-[#f4ebdd]/5 flex items-center justify-center overflow-hidden">
              <img
                src="${item.image}"
                alt="${item.name} en Take a buey"
                loading="lazy"
                decoding="async"
                referrerpolicy="no-referrer"
                class="w-20 h-20 object-contain"
                onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
              />
              <div class="hidden w-full h-full items-center justify-center text-[11px] text-[#b7aaa0] p-2 text-center">
                ${item.categoryLabel}
              </div>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[12px] uppercase tracking-wider font-semibold ${
                item.badges?.includes('picante')
                  ? 'text-[#e8541e]'
                  : item.badges?.includes('vegetariano')
                    ? 'text-[#7fd16a]'
                    : 'text-[#f2b33d]'
              }">
                ${renderBadgesText(item)}
              </p>
              <h3 class="font-display text-2xl font-bold uppercase tracking-tight text-[#f4ebdd] leading-tight mt-0.5">
                ${item.name}
              </h3>
              <p class="font-display text-xl font-bold text-[#f4ebdd] tabular-nums mt-1">
                ${formatPrice(item.price)}
              </p>
            </div>
          </div>

          <p class="text-sm text-[#b7aaa0] leading-relaxed mb-4">
            ${item.description}
          </p>
        </div>

        <div>
          <div class="flex flex-wrap items-center gap-1.5 mb-4" aria-label="Alérgenos">
            ${renderAllergenChips(item.allergens)}
          </div>

          <div class="pt-3 border-t border-[#f4ebdd]/10 flex items-center justify-end gap-2">
            ${
              item.customizable
                ? `<button type="button" data-customize="${item.id}" class="touch-target px-3.5 py-2 text-xs font-semibold text-[#f4ebdd] border border-[#f4ebdd]/20 rounded-lg hover:border-[#f2b33d] transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    Personalizar
                  </button>`
                : ''
            }
            <button type="button" data-quick-add="${item.id}" class="touch-target px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#e8541e] text-[#141010] rounded-lg hover:bg-[#f2b33d] transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              Añadir
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

export function renderReviews(): void {
  const track = document.getElementById('reviews-track');
  if (!track) return;

  track.innerHTML = REVIEWS.map(
    (rev) => `
    <article class="snap-start shrink-0 w-[300px] sm:w-[360px] bg-[#1d1716] border border-[#f4ebdd]/10 rounded-xl p-6 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 text-xs text-[#b7aaa0] mb-3">
          <span class="text-[#f2b33d] font-bold tracking-widest" aria-label="${rev.rating} de 5 estrellas">★★★★★</span>
          <span>${rev.date}</span>
        </div>
        <p class="text-sm sm:text-base text-[#f4ebdd]/95 leading-relaxed mb-5">
          «${rev.text}»
        </p>
      </div>
      <div class="pt-3 border-t border-[#f4ebdd]/10">
        <p class="font-semibold text-sm text-[#f4ebdd]">${rev.author}</p>
        <p class="text-xs text-[#b7aaa0] mt-0.5">${rev.neighborhood} · ${rev.order}</p>
      </div>
    </article>
  `
  ).join('');
}

export function updateOpenStatusUI(): void {
  const status = getMadridOpeningStatus();
  const statusEl = document.getElementById('madrid-live-status');
  if (statusEl) {
    statusEl.innerHTML = `
      <span class="font-semibold ${status.isOpen ? 'text-[#7fd16a]' : 'text-[#f2b33d]'}">${status.headline}</span>
      <span class="text-[#b7aaa0]"> · ${status.detail}</span>
    `;
  }

  // Highlight today's schedule row
  const group =
    status.dayIndex >= 1 && status.dayIndex <= 4
      ? 'mon-thu'
      : status.dayIndex === 5 || status.dayIndex === 6
        ? 'fri-sat'
        : 'sun';

  document.querySelectorAll<HTMLElement>('[data-schedule-group]').forEach((row) => {
    const isToday = row.dataset.scheduleGroup === group;
    row.classList.toggle('bg-[#e8541e]/15', isToday);
    row.classList.toggle('border-[#e8541e]/40', isToday);
    row.classList.toggle('border-transparent', !isToday);
  });
}

function openCustomizeDialog(item: MenuItem): void {
  const dialog = document.getElementById('customize-dialog') as HTMLDialogElement | null;
  const body = document.getElementById('customize-dialog-body');
  if (!dialog || !body) return;

  activeCustomItem = item;
  customQty = 1;

  body.innerHTML = `
    <div class="flex items-start justify-between gap-4 p-5 border-b border-[#f4ebdd]/10">
      <div>
        <p class="text-xs uppercase tracking-wider text-[#f2b33d] font-semibold">${item.categoryLabel}</p>
        <h3 class="font-display text-3xl font-bold uppercase text-[#f4ebdd]">${item.name}</h3>
      </div>
      <button type="button" id="close-customize" aria-label="Cerrar personalización" class="touch-target flex items-center justify-center rounded-lg border border-[#f4ebdd]/15 text-[#f4ebdd] hover:border-[#f2b33d] cursor-pointer">
        ✕
      </button>
    </div>

    <form id="customize-form" class="p-5 space-y-5 overflow-y-auto max-h-[68dvh]">
      <p class="text-sm text-[#b7aaa0]">${item.description}</p>

      ${
        item.supportsDoneness
          ? `
        <fieldset class="space-y-2">
          <legend class="text-xs font-bold uppercase tracking-wider text-[#f4ebdd]">Punto de la carne</legend>
          <div class="grid grid-cols-1 gap-2">
            ${DONENESS_OPTIONS.map(
              (opt, idx) => `
              <label class="flex items-center gap-3 p-3 rounded-lg bg-[#141010] border border-[#f4ebdd]/12 cursor-pointer hover:border-[#f2b33d]/50">
                <input type="radio" name="doneness" value="${opt.label.split(' (')[0]}" ${
                  idx === 1 ? 'checked' : ''
                } class="accent-[#e8541e] w-4 h-4" />
                <span class="text-sm text-[#f4ebdd]">${opt.label}</span>
              </label>
            `
            ).join('')}
          </div>
        </fieldset>
      `
          : ''
      }

      <fieldset class="space-y-2">
        <legend class="text-xs font-bold uppercase tracking-wider text-[#f4ebdd]">Extras de la plancha</legend>
        <div class="grid grid-cols-1 gap-2">
          ${EXTRA_OPTIONS.map(
            (ex) => `
            <label class="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#141010] border border-[#f4ebdd]/12 cursor-pointer hover:border-[#f2b33d]/50">
              <span class="flex items-center gap-3 text-sm text-[#f4ebdd]">
                <input type="checkbox" name="extras" value="${ex.id}" data-price="${ex.price}" class="accent-[#e8541e] w-4 h-4" />
                ${ex.label}
              </span>
              <span class="text-sm font-semibold text-[#f2b33d] tabular-nums">+${formatPrice(ex.price)}</span>
            </label>
          `
          ).join('')}
        </div>
      </fieldset>

      ${
        item.removableIngredients && item.removableIngredients.length > 0
          ? `
        <fieldset class="space-y-2">
          <legend class="text-xs font-bold uppercase tracking-wider text-[#f4ebdd]">Quitar ingredientes</legend>
          <div class="flex flex-wrap gap-2">
            ${item.removableIngredients
              .map(
                (ing) => `
              <label class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#141010] border border-[#f4ebdd]/12 text-xs text-[#f4ebdd] cursor-pointer">
                <input type="checkbox" name="removed" value="${ing}" class="accent-[#e8541e] w-4 h-4" />
                Sin ${ing.toLowerCase()}
              </label>
            `
              )
              .join('')}
          </div>
        </fieldset>
      `
          : ''
      }

      ${
        item.supportsCombo
          ? `
        <div class="p-4 rounded-xl bg-[#141010] border border-[#f2b33d]/25 space-y-3">
          <label class="flex items-center justify-between gap-3 cursor-pointer">
            <span class="flex items-center gap-3 text-sm font-semibold text-[#f4ebdd]">
              <input type="checkbox" id="combo-toggle" name="isCombo" class="accent-[#e8541e] w-4 h-4" />
              Convertir en Combo (Patatas caseras + Refresco)
            </span>
            <span class="text-sm font-bold text-[#f2b33d] tabular-nums">+${formatPrice(COMBO_UPGRADE_PRICE)}</span>
          </label>
          <div id="combo-drink-wrap" class="hidden">
            <label for="combo-drink" class="block text-xs text-[#b7aaa0] mb-1">Elige tu bebida</label>
            <select id="combo-drink" name="comboDrink" class="w-full rounded-lg bg-[#1d1716] border border-[#f4ebdd]/15 px-3 py-2.5 text-sm text-[#f4ebdd]">
              ${COMBO_DRINKS.map((d) => `<option value="${d}">${d}</option>`).join('')}
            </select>
          </div>
        </div>
      `
          : ''
      }

      <div>
        <label for="custom-note" class="block text-xs font-bold uppercase tracking-wider text-[#f4ebdd] mb-1.5">
          Nota para cocina (opcional)
        </label>
        <input id="custom-note" name="note" type="text" maxlength="120" placeholder="Ej. Pan muy tostado, salsa aparte..." class="w-full rounded-lg bg-[#141010] border border-[#f4ebdd]/15 px-3 py-2.5 text-[#f4ebdd] placeholder:text-[#b7aaa0]/60" />
      </div>

      <div class="pt-3 border-t border-[#f4ebdd]/10 flex items-center justify-between gap-4">
        <div class="flex items-center gap-2 bg-[#141010] border border-[#f4ebdd]/15 rounded-lg p-1">
          <button type="button" id="custom-qty-minus" aria-label="Reducir cantidad" class="touch-target flex items-center justify-center text-lg font-bold text-[#f4ebdd] cursor-pointer">−</button>
          <span id="custom-qty-val" class="w-7 text-center font-bold tabular-nums">1</span>
          <button type="button" id="custom-qty-plus" aria-label="Aumentar cantidad" class="touch-target flex items-center justify-center text-lg font-bold text-[#f4ebdd] cursor-pointer">+</button>
        </div>

        <button type="submit" id="custom-submit-btn" class="touch-target flex-1 px-5 py-3 rounded-lg bg-[#e8541e] text-[#141010] font-bold uppercase tracking-wider text-sm hover:bg-[#f2b33d] transition-colors tabular-nums cursor-pointer">
          Añadir · ${formatPrice(item.price)}
        </button>
      </div>
    </form>
  `;

  const form = document.getElementById('customize-form') as HTMLFormElement;
  const comboToggle = document.getElementById('combo-toggle') as HTMLInputElement | null;
  const comboDrinkWrap = document.getElementById('combo-drink-wrap');
  const submitBtn = document.getElementById('custom-submit-btn');
  const qtyVal = document.getElementById('custom-qty-val');

  const recalc = () => {
    if (!activeCustomItem || !submitBtn) return;
    const fd = new FormData(form);
    const chosenExtras = fd.getAll('extras') as string[];
    let unit = activeCustomItem.price;
    for (const exId of chosenExtras) {
      const opt = EXTRA_OPTIONS.find((e) => e.id === exId);
      if (opt) unit += opt.price;
    }
    if (comboToggle?.checked) unit += COMBO_UPGRADE_PRICE;
    submitBtn.textContent = `Añadir · ${formatPrice(unit * customQty)}`;
  };

  comboToggle?.addEventListener('change', () => {
    comboDrinkWrap?.classList.toggle('hidden', !comboToggle.checked);
    recalc();
  });
  form.addEventListener('change', recalc);

  document.getElementById('custom-qty-minus')?.addEventListener('click', () => {
    if (customQty > 1) {
      customQty--;
      if (qtyVal) qtyVal.textContent = String(customQty);
      recalc();
    }
  });
  document.getElementById('custom-qty-plus')?.addEventListener('click', () => {
    if (customQty < 20) {
      customQty++;
      if (qtyVal) qtyVal.textContent = String(customQty);
      recalc();
    }
  });

  document.getElementById('close-customize')?.addEventListener('click', () => dialog.close());

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!activeCustomItem) return;
    const fd = new FormData(form);
    const doneness = fd.get('doneness') as string | null;
    const extraIds = fd.getAll('extras') as string[];
    const extras = EXTRA_OPTIONS.filter((ex) => extraIds.includes(ex.id));
    const removed = fd.getAll('removed') as string[];
    const isCombo = Boolean(comboToggle?.checked);
    const comboDrink = isCombo ? ((fd.get('comboDrink') as string) || COMBO_DRINKS[0]) : undefined;
    const note = (fd.get('note') as string) || '';

    cart.addItem({
      productId: activeCustomItem.id,
      name: activeCustomItem.name,
      unitPrice: activeCustomItem.price,
      qty: customQty,
      doneness: doneness || undefined,
      extras,
      removed,
      isCombo,
      comboDrink,
      note,
    });
    dialog.close();
    showToast(`Añadido: ${customQty}× ${activeCustomItem.name}`);
  });

  dialog.showModal();
}

function renderCartDialogContent(items: CartItem[]): void {
  const body = document.getElementById('cart-dialog-body');
  if (!body) return;

  const subtotal = cart.getSubtotal();
  const status = getMadridOpeningStatus();

  if (items.length === 0) {
    body.innerHTML = `
      <div class="flex items-center justify-between gap-4 p-5 border-b border-[#f4ebdd]/10">
        <h3 class="font-display text-3xl font-bold uppercase text-[#f4ebdd]">Tu pedido</h3>
        <button type="button" id="close-cart" aria-label="Cerrar carrito" class="touch-target flex items-center justify-center rounded-lg border border-[#f4ebdd]/15 text-[#f4ebdd] cursor-pointer">✕</button>
      </div>
      <div class="p-8 text-center space-y-4">
        <p class="font-display text-2xl uppercase text-[#f4ebdd]">La bandeja está vacía</p>
        <p class="text-sm text-[#b7aaa0]">Elige tu smash favorita de la carta o monta la tuya paso a paso.</p>
        <button type="button" id="empty-go-carta" class="touch-target px-5 py-3 rounded-lg bg-[#e8541e] text-[#141010] font-bold uppercase tracking-wider text-sm cursor-pointer">
          Ver la carta
        </button>
      </div>
    `;
    document.getElementById('close-cart')?.addEventListener('click', () => {
      (document.getElementById('cart-dialog') as HTMLDialogElement | null)?.close();
    });
    document.getElementById('empty-go-carta')?.addEventListener('click', () => {
      (document.getElementById('cart-dialog') as HTMLDialogElement | null)?.close();
      document.getElementById('carta')?.scrollIntoView({ behavior: 'smooth' });
    });
    return;
  }

  body.innerHTML = `
    <div class="flex items-center justify-between gap-4 p-5 border-b border-[#f4ebdd]/10">
      <div>
        <h3 class="font-display text-3xl font-bold uppercase text-[#f4ebdd]">Tu pedido</h3>
        <p class="text-xs text-[#b7aaa0]">Confirmación directa por WhatsApp · Malasaña</p>
      </div>
      <button type="button" id="close-cart" aria-label="Cerrar carrito" class="touch-target flex items-center justify-center rounded-lg border border-[#f4ebdd]/15 text-[#f4ebdd] hover:border-[#f2b33d] cursor-pointer">✕</button>
    </div>

    <div class="p-5 space-y-5 overflow-y-auto max-h-[76dvh]">
      ${
        !status.isOpen
          ? `<div class="p-3.5 rounded-xl bg-[#f2b33d]/10 border border-[#f2b33d]/40 text-sm text-[#f4ebdd]" role="status">
              <p class="font-bold text-[#f2b33d]">${status.headline} · ${status.detail}</p>
              <p class="text-xs text-[#b7aaa0] mt-1">Puedes programar tu pedido para cuando encendamos la plancha (${status.nextOpenLabel}).</p>
            </div>`
          : ''
      }

      <ul class="space-y-3" aria-label="Artículos en tu pedido">
        ${items
          .map((item) => {
            const lineTotal = cart.getItemLineTotal(item);
            const mods: string[] = [];
            if (item.doneness) mods.push(item.doneness);
            if (item.removed.length) mods.push(...item.removed.map((r) => `Sin ${r.toLowerCase()}`));
            if (item.isCombo) mods.push(`Combo (${item.comboDrink || 'Refresco'})`);
            if (item.extras.length) mods.push(...item.extras.map((e) => `+ ${e.label}`));
            return `
            <li class="p-3.5 rounded-xl bg-[#141010] border border-[#f4ebdd]/10 flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <p class="font-semibold text-sm text-[#f4ebdd]">${item.name}</p>
                ${mods.length ? `<p class="text-xs text-[#b7aaa0] mt-0.5">${mods.join(' · ')}</p>` : ''}
                ${item.note ? `<p class="text-xs text-[#f2b33d] mt-0.5">Nota: ${item.note}</p>` : ''}
                <p class="text-sm font-bold text-[#f4ebdd] tabular-nums mt-1.5">${formatPrice(lineTotal)}</p>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" data-cart-minus="${item.uid}" aria-label="Quitar uno de ${item.name}" class="touch-target w-9 h-9 rounded-lg border border-[#f4ebdd]/15 text-[#f4ebdd] font-bold cursor-pointer">−</button>
                <span class="w-6 text-center text-sm font-bold tabular-nums">${item.qty}</span>
                <button type="button" data-cart-plus="${item.uid}" aria-label="Añadir uno más de ${item.name}" class="touch-target w-9 h-9 rounded-lg border border-[#f4ebdd]/15 text-[#f4ebdd] font-bold cursor-pointer">+</button>
              </div>
            </li>
          `;
          })
          .join('')}
      </ul>

      <form id="checkout-form" class="space-y-4 pt-3 border-t border-[#f4ebdd]/10" novalidate>
        <div class="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#141010] border border-[#f4ebdd]/10">
          <button type="button" id="mode-recoger" data-mode="recoger" class="touch-target py-2.5 px-3 rounded-lg text-xs font-bold uppercase tracking-wider bg-[#e8541e] text-[#141010] cursor-pointer">
            Recoger en local
          </button>
          <button type="button" id="mode-domicilio" data-mode="domicilio" class="touch-target py-2.5 px-3 rounded-lg text-xs font-bold uppercase tracking-wider text-[#f4ebdd] cursor-pointer">
            A domicilio
          </button>
        </div>

        <div id="domicilio-fields" class="hidden space-y-3 p-3.5 rounded-xl bg-[#141010] border border-[#f4ebdd]/10">
          <div>
            <label for="checkout-zone" class="block text-xs font-semibold text-[#b7aaa0] mb-1">Zona de reparto en Madrid</label>
            <select id="checkout-zone" name="zone" class="w-full rounded-lg bg-[#1d1716] border border-[#f4ebdd]/15 px-3 py-2.5 text-sm text-[#f4ebdd]">
              ${DELIVERY_ZONES.map(
                (z) => `<option value="${z.id}">${z.label} — ${z.fee === 0 ? 'Gratis' : formatPrice(z.fee)} (mín. ${formatPrice(z.minOrder)})</option>`
              ).join('')}
            </select>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div class="sm:col-span-2">
              <label for="checkout-address" class="block text-xs font-semibold text-[#b7aaa0] mb-1">Calle y número *</label>
              <input id="checkout-address" name="address" type="text" placeholder="Ej. C/ Fuencarral, 82" class="w-full rounded-lg bg-[#1d1716] border border-[#f4ebdd]/15 px-3 py-2.5 text-[#f4ebdd]" />
            </div>
            <div>
              <label for="checkout-floor" class="block text-xs font-semibold text-[#b7aaa0] mb-1">Piso / Puerta</label>
              <input id="checkout-floor" name="floor" type="text" placeholder="Ej. 3º B" class="w-full rounded-lg bg-[#1d1716] border border-[#f4ebdd]/15 px-3 py-2.5 text-[#f4ebdd]" />
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="checkout-name" class="block text-xs font-semibold text-[#b7aaa0] mb-1">Tu nombre *</label>
            <input id="checkout-name" name="customerName" type="text" required placeholder="Ej. Sofía Martín" class="w-full rounded-lg bg-[#141010] border border-[#f4ebdd]/15 px-3 py-2.5 text-[#f4ebdd]" />
          </div>
          <div>
            <label for="checkout-phone" class="block text-xs font-semibold text-[#b7aaa0] mb-1">Teléfono *</label>
            <input id="checkout-phone" name="phone" type="tel" required placeholder="+34 600 000 000" class="w-full rounded-lg bg-[#141010] border border-[#f4ebdd]/15 px-3 py-2.5 text-[#f4ebdd]" />
          </div>
        </div>

        ${
          !status.isOpen
            ? `<div>
                <label for="checkout-schedule" class="block text-xs font-semibold text-[#f2b33d] mb-1">Hora programada (estamos cerrados ahora)</label>
                <select id="checkout-schedule" name="scheduledTime" class="w-full rounded-lg bg-[#141010] border border-[#f2b33d]/40 px-3 py-2.5 text-sm text-[#f4ebdd]">
                  <option value="">Selecciona hora para hoy / próxima apertura...</option>
                  <option value="${status.nextOpenLabel} (apertura)">A la apertura (${status.nextOpenLabel})</option>
                  <option value="13:30">13:30</option>
                  <option value="14:15">14:15</option>
                  <option value="20:30">20:30</option>
                  <option value="21:30">21:30</option>
                </select>
              </div>`
            : ''
        }

        <div>
          <span class="block text-xs font-semibold text-[#b7aaa0] mb-1.5">Método de pago</span>
          <div class="grid grid-cols-3 gap-2">
            ${(['Bizum', 'Tarjeta', 'Efectivo'] as const)
              .map(
                (pm, idx) => `
              <label class="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-[#141010] border border-[#f4ebdd]/15 text-xs font-semibold text-[#f4ebdd] cursor-pointer has-[:checked]:border-[#e8541e] has-[:checked]:bg-[#e8541e]/15">
                <input type="radio" name="payment" value="${pm}" ${idx === 0 ? 'checked' : ''} class="sr-only" />
                ${pm}
              </label>
            `
              )
              .join('')}
          </div>
        </div>

        <div>
          <label for="checkout-note" class="block text-xs font-semibold text-[#b7aaa0] mb-1">Nota del pedido (opcional)</label>
          <input id="checkout-note" name="note" type="text" placeholder="Ej. Sin timbre, llamar al llegar..." class="w-full rounded-lg bg-[#141010] border border-[#f4ebdd]/15 px-3 py-2.5 text-[#f4ebdd]" />
        </div>

        <div id="checkout-errors" class="hidden p-3 rounded-lg bg-[#c92a2a]/20 border border-[#c92a2a] text-xs text-[#ffd7d7] space-y-1" role="alert"></div>

        <div class="pt-3 border-t border-[#f4ebdd]/10 space-y-2">
          <div class="flex items-center justify-between text-sm text-[#b7aaa0]">
            <span>Subtotal</span>
            <span class="tabular-nums">${formatPrice(subtotal)}</span>
          </div>
          <div id="checkout-fee-row" class="hidden items-center justify-between text-sm text-[#b7aaa0]">
            <span>Envío a domicilio</span>
            <span id="checkout-fee-val" class="tabular-nums">0,00 €</span>
          </div>
          <div class="flex items-center justify-between font-display text-2xl font-bold text-[#f4ebdd]">
            <span>TOTAL</span>
            <span id="checkout-total-val" class="tabular-nums">${formatPrice(subtotal)}</span>
          </div>
        </div>

        <button type="submit" class="touch-target w-full py-3.5 px-5 rounded-xl bg-[#e8541e] text-[#141010] font-display text-xl font-bold uppercase tracking-wide hover:bg-[#f2b33d] transition-colors cursor-pointer">
          ${status.isOpen ? 'Enviar pedido por WhatsApp' : 'Programar pedido por WhatsApp'}
        </button>

        <div id="whatsapp-ready-box" class="hidden p-4 rounded-xl bg-[#141010] border border-[#7fd16a]/50 space-y-3">
          <p class="text-sm font-bold text-[#7fd16a]" id="whatsapp-ready-title"></p>
          <pre id="whatsapp-ready-preview" class="text-xs text-[#d4c8bc] whitespace-pre-wrap font-sans bg-[#1d1716] p-3 rounded-lg border border-[#f4ebdd]/10"></pre>
          <div class="flex flex-wrap gap-2">
            <a id="whatsapp-ready-link" href="#" target="_blank" rel="noopener noreferrer" class="touch-target inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#25D366] text-[#141010] font-bold text-xs uppercase tracking-wider">
              Abrir en WhatsApp
            </a>
            <button type="button" id="whatsapp-copy-btn" class="touch-target px-4 py-2.5 rounded-lg border border-[#f4ebdd]/20 text-xs font-semibold text-[#f4ebdd] cursor-pointer">
              Copiar mensaje
            </button>
          </div>
        </div>
      </form>
    </div>
  `;

  let deliveryMode: 'recoger' | 'domicilio' = 'recoger';
  const modeRecoger = document.getElementById('mode-recoger');
  const modeDomicilio = document.getElementById('mode-domicilio');
  const domicilioFields = document.getElementById('domicilio-fields');
  const zoneSelect = document.getElementById('checkout-zone') as HTMLSelectElement | null;
  const feeRow = document.getElementById('checkout-fee-row');
  const feeVal = document.getElementById('checkout-fee-val');
  const totalVal = document.getElementById('checkout-total-val');

  const updateTotals = () => {
    const selectedZone = DELIVERY_ZONES.find((z) => z.id === zoneSelect?.value) || DELIVERY_ZONES[0];
    const fee = deliveryMode === 'domicilio' ? selectedZone.fee : 0;
    if (feeRow) {
      feeRow.classList.toggle('hidden', deliveryMode !== 'domicilio');
      feeRow.classList.toggle('flex', deliveryMode === 'domicilio');
    }
    if (feeVal) feeVal.textContent = fee === 0 ? 'Gratis' : formatPrice(fee);
    if (totalVal) totalVal.textContent = formatPrice(subtotal + fee);
  };

  const setMode = (mode: 'recoger' | 'domicilio') => {
    deliveryMode = mode;
    domicilioFields?.classList.toggle('hidden', mode !== 'domicilio');
    modeRecoger?.classList.toggle('bg-[#e8541e]', mode === 'recoger');
    modeRecoger?.classList.toggle('text-[#141010]', mode === 'recoger');
    modeDomicilio?.classList.toggle('bg-[#e8541e]', mode === 'domicilio');
    modeDomicilio?.classList.toggle('text-[#141010]', mode === 'domicilio');
    updateTotals();
  };

  modeRecoger?.addEventListener('click', () => setMode('recoger'));
  modeDomicilio?.addEventListener('click', () => setMode('domicilio'));
  zoneSelect?.addEventListener('change', updateTotals);

  document.getElementById('close-cart')?.addEventListener('click', () => {
    (document.getElementById('cart-dialog') as HTMLDialogElement | null)?.close();
  });

  body.querySelectorAll<HTMLElement>('[data-cart-minus]').forEach((btn) => {
    btn.addEventListener('click', () => cart.updateQty(btn.dataset.cartMinus!, -1));
  });
  body.querySelectorAll<HTMLElement>('[data-cart-plus]').forEach((btn) => {
    btn.addEventListener('click', () => cart.updateQty(btn.dataset.cartPlus!, 1));
  });

  const checkoutForm = document.getElementById('checkout-form') as HTMLFormElement | null;
  checkoutForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(checkoutForm);
    const zone = DELIVERY_ZONES.find((z) => z.id === fd.get('zone')) || DELIVERY_ZONES[0];
    const payload: CheckoutPayload = {
      customerName: String(fd.get('customerName') || ''),
      phone: String(fd.get('phone') || ''),
      mode: deliveryMode,
      address: String(fd.get('address') || ''),
      floor: String(fd.get('floor') || ''),
      zone,
      payment: (fd.get('payment') as CheckoutPayload['payment']) || 'Bizum',
      note: String(fd.get('note') || ''),
      scheduledTime: String(fd.get('scheduledTime') || '') || undefined,
    };

    const currentStatus = getMadridOpeningStatus();
    const errors = validateCheckout(payload, subtotal, currentStatus.isOpen);
    const errorBox = document.getElementById('checkout-errors');

    const errorMessages = Object.values(errors).filter(Boolean) as string[];
    if (errorMessages.length > 0) {
      if (errorBox) {
        errorBox.innerHTML = errorMessages.map((msg) => `<p>• ${msg}</p>`).join('');
        errorBox.classList.remove('hidden');
      }
      return;
    }

    errorBox?.classList.add('hidden');
    const code = generateOrderCode();
    const message = buildWhatsAppMessage(items, payload, code);
    const url = buildWhatsAppUrl(message);
    lastOrderLink = { url, code, message };

    const readyBox = document.getElementById('whatsapp-ready-box');
    const readyTitle = document.getElementById('whatsapp-ready-title');
    const readyPreview = document.getElementById('whatsapp-ready-preview');
    const readyLink = document.getElementById('whatsapp-ready-link') as HTMLAnchorElement | null;
    if (readyBox && readyTitle && readyPreview && readyLink) {
      readyTitle.textContent = `Pedido ${code} listo para enviar por WhatsApp`;
      readyPreview.textContent = message;
      readyLink.href = url;
      readyBox.classList.remove('hidden');
      readyLink.focus();
    }
  });

  document.getElementById('whatsapp-copy-btn')?.addEventListener('click', async () => {
    if (!lastOrderLink) return;
    try {
      await navigator.clipboard.writeText(lastOrderLink.message);
      showToast('Mensaje copiado al portapapeles');
    } catch {
      showToast('Pulsa "Abrir en WhatsApp" para enviar el pedido');
    }
  });
}

export function initUI(): void {
  renderFeaturedCarousel();
  renderMenuFilters();
  renderMenuGrid();
  renderReviews();
  updateOpenStatusUI();

  // Refresh opening status every 60s
  window.setInterval(updateOpenStatusUI, 60_000);

  // Event delegation for menu cards & featured cards
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const filterBtn = target.closest<HTMLElement>('[data-filter]');
    if (filterBtn) {
      activeCategory = (filterBtn.dataset.filter as 'todos' | CategoryId) || 'todos';
      renderMenuFilters();
      renderMenuGrid();
      return;
    }

    const quickAddBtn = target.closest<HTMLElement>('[data-quick-add]');
    if (quickAddBtn) {
      const item = MENU_ITEMS.find((i) => i.id === quickAddBtn.dataset.quickAdd);
      if (item) quickAddProduct(item);
      return;
    }

    const customizeBtn = target.closest<HTMLElement>('[data-customize]');
    if (customizeBtn) {
      const item = MENU_ITEMS.find((i) => i.id === customizeBtn.dataset.customize);
      if (item) openCustomizeDialog(item);
      return;
    }
  });

  // Search input (accent-insensitive)
  const searchInput = document.getElementById('menu-search') as HTMLInputElement | null;
  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value;
    renderMenuGrid();
  });

  // Builder "Añadir este burger" CTA
  document.getElementById('builder-add-btn')?.addEventListener('click', () => {
    const signature = MENU_ITEMS.find((i) => i.id === 'smash-doble-malasana');
    if (signature) quickAddProduct(signature);
  });

  // Carousel prev/next buttons
  const bindCarouselArrows = (trackId: string, prevId: string, nextId: string) => {
    const track = document.getElementById(trackId);
    document.getElementById(prevId)?.addEventListener('click', () => {
      track?.scrollBy({ left: -340, behavior: 'smooth' });
    });
    document.getElementById(nextId)?.addEventListener('click', () => {
      track?.scrollBy({ left: 340, behavior: 'smooth' });
    });
  };
  bindCarouselArrows('featured-track', 'featured-prev', 'featured-next');
  bindCarouselArrows('reviews-track', 'reviews-prev', 'reviews-next');

  // Cart triggers & live badge sync
  const cartDialog = document.getElementById('cart-dialog') as HTMLDialogElement | null;
  const openCart = () => {
    renderCartDialogContent(cart.getItems());
    cartDialog?.showModal();
  };

  document.getElementById('header-cart-btn')?.addEventListener('click', openCart);
  document.getElementById('floating-cart-btn')?.addEventListener('click', openCart);
  document.getElementById('mobile-cart-btn')?.addEventListener('click', openCart);

  // Close <dialog> on backdrop click
  document.querySelectorAll<HTMLDialogElement>('dialog.buey-dialog').forEach((dlg) => {
    dlg.addEventListener('click', (ev) => {
      if (ev.target === dlg) dlg.close();
    });
  });

  cart.subscribe((items) => {
    const count = cart.getItemCount();
    const subtotal = cart.getSubtotal();
    document.querySelectorAll<HTMLElement>('[data-cart-count]').forEach((el) => {
      el.textContent = String(count);
    });
    document.querySelectorAll<HTMLElement>('[data-cart-total]').forEach((el) => {
      el.textContent = formatPrice(subtotal);
    });
    const floatingCart = document.getElementById('floating-cart-btn');
    if (floatingCart) {
      floatingCart.classList.toggle('hidden', count === 0);
      floatingCart.classList.toggle('flex', count > 0);
    }
    if (cartDialog?.open) {
      renderCartDialogContent(items);
    }
  });

  // Mobile Menu Dialog
  const mobileDialog = document.getElementById('mobile-menu-dialog') as HTMLDialogElement | null;
  document.getElementById('mobile-menu-open')?.addEventListener('click', () => {
    mobileDialog?.showModal();
  });
  document.getElementById('mobile-menu-close')?.addEventListener('click', () => {
    mobileDialog?.close();
  });
  mobileDialog?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => mobileDialog.close());
  });

  // Newsletter "Club del Buey"
  const clubForm = document.getElementById('club-form') as HTMLFormElement | null;
  const clubInput = document.getElementById('club-email') as HTMLInputElement | null;
  const clubMsg = document.getElementById('club-feedback');
  clubForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!clubInput || !clubMsg) return;
    const val = clubInput.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
    if (!valid) {
      clubMsg.textContent = 'Introduce un correo electrónico válido (ej. hola@correo.es).';
      clubMsg.className = 'text-sm text-[#ff8f8f] mt-2';
      clubInput.focus();
      return;
    }
    clubMsg.textContent = '¡Dentro del Club del Buey! Te enviaremos la próxima burger secreta de Malasaña.';
    clubMsg.className = 'text-sm text-[#7fd16a] mt-2 font-semibold';
    clubInput.value = '';
  });
}
