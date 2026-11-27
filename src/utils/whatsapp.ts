import { ALL_MENU_ITEMS, formatPrice } from '../data/menu.ts';

// Demo WhatsApp number ONLY (never use the real restaurant landline for demo checkout)
export const WHATSAPP_NUMBER = '34600000000';

export interface CartLine {
  uid: string;
  productId: string;
  name: string;
  qty: number;
  glutenFree: boolean;
  note: string;
}

export interface BilbaoOpeningStatus {
  isOpen: boolean;
  label: string;
  detail: string;
  dayIndex: number; // 0 Sun .. 6 Sat
}

export interface BilbaoCheckoutInput {
  customerName: string;
  phone: string;
  mode: 'recoger' | 'domicilio';
  address: string;
  floor: string;
  payment: 'Bizum' | 'Tarjeta' | 'Efectivo';
  note: string;
}

export interface CheckoutValidationErrors {
  customerName?: string;
  phone?: string;
  address?: string;
}

function getBilbaoClock(now: Date = new Date()): { dayIndex: number; minutes: number } {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const weekday = parts.find((p) => p.type === 'weekday')?.value || 'Mon';
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || '12') % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || '0');
  const map: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    dayIndex: map[weekday] ?? 1,
    minutes: hour * 60 + minute,
  };
}

/**
 * Real Take a buey Bilbao schedule:
 * Lunes a jueves: 7:00–23:00
 * Viernes a domingo: 7:00–23:30
 */
export function getBilbaoOpeningStatus(now: Date = new Date()): BilbaoOpeningStatus {
  const { dayIndex, minutes } = getBilbaoClock(now);
  const isWeekend = dayIndex === 5 || dayIndex === 6 || dayIndex === 0;
  const openMin = 7 * 60;
  const closeMin = isWeekend ? 23 * 60 + 30 : 23 * 60;
  const closeLabel = isWeekend ? '23:30' : '23:00';

  if (minutes >= openMin && minutes < closeMin) {
    return {
      isOpen: true,
      label: 'Abierto ahora',
      detail: `Horario de hoy hasta las ${closeLabel}`,
      dayIndex,
    };
  }

  return {
    isOpen: false,
    label: 'Ahora estamos cerrados',
    detail: 'Abrimos a las 7:00',
    dayIndex,
  };
}

export function generateTBOrderCode(): string {
  const num = Math.floor(10 + Math.random() * 89);
  return `#TB${num}`;
}

export function validateBilbaoCheckout(input: BilbaoCheckoutInput): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};
  if (!input.customerName || input.customerName.trim().length < 2) {
    errors.customerName = 'Introduce tu nombre completo para preparar tu pedido.';
  }
  const digits = (input.phone || '').replace(/[^\d+]/g, '');
  if (digits.length < 9) {
    errors.phone = 'Introduce un teléfono válido (ej. +34 600 000 000).';
  }
  if (input.mode === 'domicilio' && (!input.address || input.address.trim().length < 5)) {
    errors.address = 'Indica la dirección en Bilbao para el reparto.';
  }
  return errors;
}

export function recalculateCartLinePrice(productId: string): number {
  const found = ALL_MENU_ITEMS.find((item) => item.id === productId);
  return found ? found.price : 0;
}

export function buildBilbaoWhatsAppMessage(
  lines: CartLine[],
  input: BilbaoCheckoutInput,
  orderCode: string
): { message: string; total: number } {
  const msgLines: string[] = [];
  msgLines.push(`🍔 NUEVO PEDIDO ${orderCode} · Take a buey`);
  msgLines.push('━━━━━━━━━━━━━━');

  let total = 0;
  const glutenFreeLines: string[] = [];

  for (const line of lines) {
    const unit = recalculateCartLinePrice(line.productId);
    const lineTotal = unit * line.qty;
    total += lineTotal;
    msgLines.push(`${line.qty}× ${line.name} — ${formatPrice(lineTotal)}`);
    if (line.glutenFree) {
      glutenFreeLines.push(`${line.qty} ${line.name.replace(' burger', '')}`);
    }
    if (line.note && line.note.trim()) {
      msgLines.push(`   ↳ Nota: ${line.note.trim()}`);
    }
  }

  if (glutenFreeLines.length > 0) {
    msgLines.push(`🌾 Pan sin gluten: ${glutenFreeLines.join(', ')}`);
  }

  msgLines.push('━━━━━━━━━━━━━━');
  msgLines.push(`TOTAL: ${formatPrice(total)}`);
  msgLines.push(`👤 ${input.customerName.trim()} · 📞 ${input.phone.trim()}`);

  if (input.mode === 'recoger') {
    msgLines.push('🚏 Paso a recogerlo · Plaza Circular 2');
  } else {
    const floorStr = input.floor && input.floor.trim() ? `, ${input.floor.trim()}` : '';
    msgLines.push(`🛵 Te lo llevamos: ${input.address.trim()}${floorStr} (Bilbao)`);
  }

  msgLines.push(`💳 Pago: ${input.payment}`);

  if (input.note && input.note.trim()) {
    msgLines.push(`📝 Nota: ${input.note.trim()}`);
  }

  return { message: msgLines.join('\n'), total };
}

export function buildBilbaoWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
