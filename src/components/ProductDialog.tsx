import { Minus, Plus, WheatOff, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext.tsx';
import { MenuItem, formatPrice } from '../data/menu.ts';

interface ProductDialogProps {
  item: MenuItem | null;
  onClose: () => void;
  onModalToggle?: (open: boolean) => void;
}

export default function ProductDialog({ item, onClose, onModalToggle }: ProductDialogProps) {
  const { addItem } = useCart();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [qty, setQty] = useState(1);
  const [glutenFree, setGlutenFree] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (item) {
      setQty(1);
      setGlutenFree(false);
      setNote('');
      if (!dialog.open) {
        dialog.showModal();
      }
      onModalToggle?.(true);
    } else if (dialog.open) {
      dialog.close();
      onModalToggle?.(false);
    }
  }, [item, onModalToggle]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  const handleAdd = () => {
    if (!item) return;
    addItem({
      productId: item.id,
      name: item.name,
      qty,
      glutenFree: Boolean(item.supportsGlutenFree && glutenFree),
      note,
    });
    onClose();
  };

  const lineTotal = item ? item.price * qty : 0;

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      aria-labelledby="product-dialog-title"
      className="buey-modal sheet-mobile"
    >
      {item && (
        <div className="flex max-h-[88dvh] flex-col">
          {/* Header bar */}
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-buey-red" aria-hidden="true" />
              <span className="text-xs font-bold tracking-wider text-buey-yellow uppercase">
                {item.stopNumber ? `Parada 0${item.stopNumber} · ${item.stationName}` : item.categoryLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ficha de producto"
              className="touch-target inline-flex items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable content */}
          <div data-lenis-prevent className="overflow-y-auto px-5 py-4 space-y-4">
            <div className="overflow-hidden rounded-xl bg-black">
              <img
                src={item.image}
                alt={item.name}
                width={item.width}
                height={item.height}
                className="studio-fade mx-auto max-h-60 w-full object-contain"
              />
            </div>

            <div>
              <div className="flex items-start justify-between gap-3">
                <h2
                  id="product-dialog-title"
                  className="font-display text-3xl leading-none text-white uppercase"
                >
                  {item.name}
                </h2>
                <span className="font-display tabular-nums text-2xl text-buey-yellow">
                  {formatPrice(item.price)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{item.ingredients}</p>
            </div>

            {/* Gluten-free toggle */}
            {item.supportsGlutenFree && (
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/15 bg-black/70 p-3.5">
                <div className="flex items-center gap-2.5">
                  <WheatOff className="h-4 w-4 text-buey-yellow shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-white">Pan sin gluten</p>
                    <p className="text-xs text-buey-gray">Opción disponible para esta burger</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={glutenFree}
                  onChange={(e) => setGlutenFree(e.target.checked)}
                  className="h-5 w-5 accent-[#F9B233]"
                />
              </label>
            )}

            {/* TODO: confirmar con Take a buey punto de la carne o extras de pago */}

            <div>
              <label htmlFor="product-note-input" className="block text-xs font-semibold text-white/80 uppercase">
                Nota de cocina (opcional)
              </label>
              <input
                id="product-note-input"
                type="text"
                maxLength={100}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej. Sin pepinillo, muy hecha..."
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-buey-gray focus:border-buey-yellow focus:outline-none"
              />
            </div>
          </div>

          {/* Sticky footer action */}
          <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#0b0b0b] px-5 py-4">
            <div className="inline-flex items-center rounded-xl border border-white/15 bg-black">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Restar una unidad"
                className="touch-target flex items-center justify-center px-3 text-white hover:text-buey-yellow"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="tabular-nums min-w-[2ch] text-center text-sm font-bold text-white">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
                aria-label="Sumar una unidad"
                className="touch-target flex items-center justify-center px-3 text-white hover:text-buey-yellow"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="touch-target flex-1 rounded-xl bg-buey-yellow px-4 py-3 text-sm font-bold text-black uppercase transition hover:bg-[#ffc14e] active:scale-[0.99]"
            >
              Añadir al vagón · <span className="tabular-nums">{formatPrice(lineTotal)}</span>
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
