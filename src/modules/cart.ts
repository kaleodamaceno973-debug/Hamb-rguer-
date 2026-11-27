import { COMBO_UPGRADE_PRICE, ExtraOption } from './menuData.ts';

export interface CartItem {
  uid: string;
  productId: string;
  name: string;
  unitPrice: number;
  qty: number;
  doneness?: string;
  extras: ExtraOption[];
  removed: string[];
  isCombo?: boolean;
  comboDrink?: string;
  note?: string;
}

export interface DeliveryZone {
  id: string;
  label: string;
  fee: number;
  minOrder: number;
}

export const DELIVERY_ZONES: DeliveryZone[] = [
  { id: 'malasana', label: 'Malasaña / Centro (28004, 28001, 28013)', fee: 0, minOrder: 12 },
  { id: 'chamberi', label: 'Chamberí / Argüelles / Chueca (28010, 28008)', fee: 2.5, minOrder: 15 },
  { id: 'madrid_interior', label: 'Salamanca / Retiro / Lavapiés (M-30)', fee: 3.5, minOrder: 18 },
];

const STORAGE_KEY = 'takeabuey_cart_v1';

type CartListener = (items: CartItem[]) => void;

class CartStore {
  private items: CartItem[] = [];
  private listeners: Set<CartListener> = new Set();

  constructor() {
    this.load();
  }

  private load(): void {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.items = parsed.filter(
          (item) => item && typeof item.uid === 'string' && typeof item.qty === 'number' && item.qty > 0
        );
      }
    } catch {
      this.items = [];
    }
  }

  private save(): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }

  private notify(): void {
    this.save();
    const snapshot = this.getItems();
    this.listeners.forEach((cb) => cb(snapshot));
  }

  public subscribe(cb: CartListener): () => void {
    this.listeners.add(cb);
    cb(this.getItems());
    return () => {
      this.listeners.delete(cb);
    };
  }

  public getItems(): CartItem[] {
    return this.items.map((item) => ({ ...item, extras: [...item.extras], removed: [...item.removed] }));
  }

  public getItemCount(): number {
    return this.items.reduce((acc, item) => acc + item.qty, 0);
  }

  public getItemLineTotal(item: CartItem): number {
    const extrasSum = item.extras.reduce((sum, ex) => sum + ex.price, 0);
    const comboAdd = item.isCombo ? COMBO_UPGRADE_PRICE : 0;
    return (item.unitPrice + extrasSum + comboAdd) * item.qty;
  }

  public getSubtotal(): number {
    return this.items.reduce((acc, item) => acc + this.getItemLineTotal(item), 0);
  }

  public addItem(input: Omit<CartItem, 'uid'>): void {
    const sig = JSON.stringify({
      productId: input.productId,
      doneness: input.doneness || '',
      extras: input.extras.map((e) => e.id).sort(),
      removed: [...input.removed].sort(),
      isCombo: !!input.isCombo,
      comboDrink: input.comboDrink || '',
      note: (input.note || '').trim(),
    });

    const existing = this.items.find((item) => {
      const itemSig = JSON.stringify({
        productId: item.productId,
        doneness: item.doneness || '',
        extras: item.extras.map((e) => e.id).sort(),
        removed: [...item.removed].sort(),
        isCombo: !!item.isCombo,
        comboDrink: item.comboDrink || '',
        note: (item.note || '').trim(),
      });
      return itemSig === sig;
    });

    if (existing) {
      existing.qty += input.qty;
    } else {
      const uid = `${input.productId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      this.items.push({ ...input, uid });
    }
    this.notify();
  }

  public updateQty(uid: string, delta: number): void {
    const idx = this.items.findIndex((i) => i.uid === uid);
    if (idx === -1) return;
    const nextQty = this.items[idx].qty + delta;
    if (nextQty <= 0) {
      this.items.splice(idx, 1);
    } else {
      this.items[idx].qty = nextQty;
    }
    this.notify();
  }

  public removeItem(uid: string): void {
    this.items = this.items.filter((i) => i.uid !== uid);
    this.notify();
  }

  public clear(): void {
    this.items = [];
    this.notify();
  }
}

export const cart = new CartStore();
