import { CartItem, DeliveryZone } from './cart.ts';
import { COMBO_UPGRADE_PRICE, formatPrice } from './menuData.ts';

export const WHATSAPP_NUMBER = '34600000000';

export interface OpeningStatus {
  isOpen: boolean;
  headline: string;
  detail: string;
  nextOpenLabel: string;
  dayIndex: number; // 0 = Sun, 1 = Mon ... 6 = Sat
}

export interface CheckoutPayload {
  customerName: string;
  phone: string;
  mode: 'recoger' | 'domicilio';
  address?: string;
  floor?: string;
  zone?: DeliveryZone;
  payment: 'Bizum' | 'Tarjeta' | 'Efectivo';
  note?: string;
  scheduledTime?: string;
}

export interface ValidationErrors {
  customerName?: string;
  phone?: string;
  address?: string;
  minOrder?: string;
  schedule?: string;
}

function getMadridParts(now: Date = new Date()): {
  dayIndex: number;
  minutes: number;
} {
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

  const dayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  return {
    dayIndex: dayMap[weekday] ?? 1,
    minutes: hour * 60 + minute,
  };
}

/**
 * Schedule:
 * lun a jue: 13:00–16:00 y 20:00–23:30
 * vie y sáb: 13:00–00:30
 * dom: 13:00–23:00
 */
export function getMadridOpeningStatus(now: Date = new Date()): OpeningStatus {
  const { dayIndex, minutes } = getMadridParts(now);

  // Early morning 00:00–00:30 spillover from Friday (5) or Saturday (6)
  // If today is Sat (6) or Sun (0) and minutes < 30, Friday or Saturday night service is still open!
  if ((dayIndex === 6 || dayIndex === 0) && minutes < 30) {
    return {
      isOpen: true,
      headline: 'Abierto ahora',
      detail: 'Servicio nocturno hasta las 00:30',
      nextOpenLabel: '00:30',
      dayIndex: dayIndex === 0 ? 6 : 5,
    };
  }

  // Mon-Thu (1..4)
  if (dayIndex >= 1 && dayIndex <= 4) {
    const lunchOpen = 13 * 60;
    const lunchClose = 16 * 60;
    const dinnerOpen = 20 * 60;
    const dinnerClose = 23 * 60 + 30;

    if (minutes >= lunchOpen && minutes < lunchClose) {
      return {
        isOpen: true,
        headline: 'Abierto ahora',
        detail: 'Plancha encendida hasta las 16:00',
        nextOpenLabel: '16:00',
        dayIndex,
      };
    }
    if (minutes >= dinnerOpen && minutes < dinnerClose) {
      return {
        isOpen: true,
        headline: 'Abierto ahora',
        detail: 'Plancha encendida hasta las 23:30',
        nextOpenLabel: '23:30',
        dayIndex,
      };
    }
    if (minutes < lunchOpen) {
      return {
        isOpen: false,
        headline: 'Ahora estamos cerrados',
        detail: 'Volvemos a las 13:00',
        nextOpenLabel: '13:00',
        dayIndex,
      };
    }
    if (minutes >= lunchClose && minutes < dinnerOpen) {
      return {
        isOpen: false,
        headline: 'Ahora estamos cerrados',
        detail: 'Volvemos a las 20:00',
        nextOpenLabel: '20:00',
        dayIndex,
      };
    }
    return {
      isOpen: false,
      headline: 'Ahora estamos cerrados',
      detail: 'Volvemos mañana a las 13:00',
      nextOpenLabel: '13:00',
      dayIndex,
    };
  }

  // Fri-Sat (5..6): 13:00–00:30
  if (dayIndex === 5 || dayIndex === 6) {
    const openMin = 13 * 60;
    if (minutes >= openMin) {
      return {
        isOpen: true,
        headline: 'Abierto ahora',
        detail: 'Plancha continua hasta las 00:30',
        nextOpenLabel: '00:30',
        dayIndex,
      };
    }
    return {
      isOpen: false,
      headline: 'Ahora estamos cerrados',
      detail: 'Volvemos a las 13:00',
      nextOpenLabel: '13:00',
      dayIndex,
    };
  }

  // Sunday (0): 13:00–23:00
  const sunOpen = 13 * 60;
  const sunClose = 23 * 60;
  if (minutes >= sunOpen && minutes < sunClose) {
    return {
      isOpen: true,
      headline: 'Abierto ahora',
      detail: 'Plancha encendida hasta las 23:00',
      nextOpenLabel: '23:00',
      dayIndex,
    };
  }
  if (minutes < sunOpen) {
    return {
      isOpen: false,
      headline: 'Ahora estamos cerrados',
      detail: 'Volvemos a las 13:00',
      nextOpenLabel: '13:00',
      dayIndex,
    };
  }
  return {
    isOpen: false,
    headline: 'Ahora estamos cerrados',
    detail: 'Volvemos el lunes a las 13:00',
    nextOpenLabel: '13:00',
    dayIndex,
  };
}

export function generateOrderCode(): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const letter = letters[Math.floor(Math.random() * letters.length)];
  const num = Math.floor(10 + Math.random() * 89);
  return `#${letter}${num}`;
}

export function validateCheckout(
  payload: CheckoutPayload,
  subtotal: number,
  isOpen: boolean
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!payload.customerName || payload.customerName.trim().length < 2) {
    errors.customerName = 'Escribe tu nombre para preparar el pedido.';
  }

  const digits = (payload.phone || '').replace(/[^\d+]/g, '');
  if (digits.length < 9) {
    errors.phone = 'Introduce un teléfono válido (ej. +34 600 000 000).';
  }

  if (payload.mode === 'domicilio') {
    if (!payload.address || payload.address.trim().length < 5) {
      errors.address = 'Indica la calle y el número para el reparto en Madrid.';
    }
    if (payload.zone && subtotal < payload.zone.minOrder) {
      errors.minOrder = `El pedido mínimo para ${payload.zone.label.split(' (')[0]} es de ${formatPrice(payload.zone.minOrder)}.`;
    }
  }

  if (!isOpen && !payload.scheduledTime) {
    errors.schedule = 'Selecciona una hora para programar tu pedido cuando abramos.';
  }

  return errors;
}

export function buildWhatsAppMessage(
  items: CartItem[],
  payload: CheckoutPayload,
  orderCode: string
): string {
  const lines: string[] = [];
  lines.push(`🍔 NUEVO PEDIDO ${orderCode}`);
  lines.push('━━━━━━━━━━━━━━');

  let subtotal = 0;

  for (const item of items) {
    const mods: string[] = [];
    if (item.doneness) mods.push(item.doneness.toLowerCase());
    if (item.removed.length > 0) {
      mods.push(...item.removed.map((r) => `sin ${r.toLowerCase()}`));
    }
    const modStr = mods.length > 0 ? ` (${mods.join(', ')})` : '';
    const baseLineTotal = item.unitPrice * item.qty;
    subtotal += baseLineTotal;
    lines.push(`${item.qty}× ${item.name}${modStr} — ${formatPrice(baseLineTotal)}`);

    if (item.isCombo) {
      const comboTotal = COMBO_UPGRADE_PRICE * item.qty;
      subtotal += comboTotal;
      const drinkSuffix = item.comboDrink ? ` (${item.comboDrink})` : '';
      lines.push(`${item.qty}× Combo Patatas + Refresco${drinkSuffix} — ${formatPrice(comboTotal)}`);
    }

    for (const extra of item.extras) {
      const extraTotal = extra.price * item.qty;
      subtotal += extraTotal;
      lines.push(`➕ ${extra.label}${item.qty > 1 ? ` ×${item.qty}` : ''} — ${formatPrice(extraTotal)}`);
    }

    if (item.note && item.note.trim()) {
      lines.push(`   ↳ Nota plato: ${item.note.trim()}`);
    }
  }

  const deliveryFee = payload.mode === 'domicilio' && payload.zone ? payload.zone.fee : 0;
  if (payload.mode === 'domicilio') {
    lines.push(
      `🛵 Envío (${payload.zone?.label.split(' (')[0] || 'Madrid'}) — ${
        deliveryFee === 0 ? 'Gratis' : formatPrice(deliveryFee)
      }`
    );
  }

  const total = subtotal + deliveryFee;

  lines.push('━━━━━━━━━━━━━━');
  lines.push(`TOTAL: ${formatPrice(total)}`);
  lines.push(`👤 ${payload.customerName.trim()} · 📞 ${payload.phone.trim()}`);

  if (payload.mode === 'domicilio') {
    const floorText = payload.floor && payload.floor.trim() ? `, ${payload.floor.trim()}` : '';
    lines.push(`🛵 A domicilio: ${payload.address?.trim()}${floorText}`);
  } else {
    lines.push('🏪 Recoger en local (C/ Manuela Malasaña, 24)');
  }

  if (payload.scheduledTime) {
    lines.push(`🕒 Programado para: ${payload.scheduledTime}`);
  }

  lines.push(`💳 Pago: ${payload.payment}`);

  if (payload.note && payload.note.trim()) {
    lines.push(`📝 Nota: ${payload.note.trim()}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
