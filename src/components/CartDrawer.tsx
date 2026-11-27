import {
  AlertTriangle,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useCart } from '../context/CartContext.tsx';
import { formatPrice } from '../data/menu.ts';
import {
  BilbaoCheckoutInput,
  CheckoutValidationErrors,
  buildBilbaoWhatsAppMessage,
  buildBilbaoWhatsAppUrl,
  generateTBOrderCode,
  getBilbaoOpeningStatus,
  recalculateCartLinePrice,
  validateBilbaoCheckout,
} from '../utils/whatsapp.ts';

interface CartDrawerProps {
  onModalToggle?: (open: boolean) => void;
}

export default function CartDrawer({ onModalToggle }: CartDrawerProps) {
  const { items, totalCount, totalPrice, isCartOpen, openCart, closeCart, updateQty, removeItem, clearCart } =
    useCart();
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [mode, setMode] = useState<'recoger' | 'domicilio'>('recoger');
  const [address, setAddress] = useState('');
  const [floor, setFloor] = useState('');
  const [payment, setPayment] = useState<'Bizum' | 'Tarjeta' | 'Efectivo'>('Bizum');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const openingStatus = useMemo(() => getBilbaoOpeningStatus(), [isCartOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isCartOpen) {
      if (!dialog.open) dialog.showModal();
      onModalToggle?.(true);
    } else if (dialog.open) {
      dialog.close();
      onModalToggle?.(false);
    }
  }, [isCartOpen, onModalToggle]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = (e: Event) => {
      e.preventDefault();
      closeCart();
    };
    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [closeCart]);

  const inputData: BilbaoCheckoutInput = {
    customerName,
    phone,
    mode,
    address,
    floor,
    payment,
    note,
  };

  const generatedOrder = useMemo(() => {
    if (!orderCode || items.length === 0) return null;
    const { message, total } = buildBilbaoWhatsAppMessage(items, inputData, orderCode);
    const url = buildBilbaoWhatsAppUrl(message);
    return { message, total, url };
  }, [orderCode, items, customerName, phone, mode, address, floor, payment, note]);

  const handlePrepareOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBilbaoCheckout(inputData);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;
    setOrderCode(generateTBOrderCode());
  };

  const handleCopy = async () => {
    if (!generatedOrder) return;
    try {
      await navigator.clipboard.writeText(generatedOrder.message);
      setCopied(true);
      globalThis.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      closeCart();
    }
  };

  return (
    <>
      {/* Floating quick access pill when cart has items */}
      {totalCount > 0 && (
        <button
          type="button"
          onClick={openCart}
          aria-label={`Abrir tu vagón con ${totalCount} artículos`}
          className="fixed bottom-[74px] right-4 z-40 inline-flex items-center gap-2.5 rounded-full border border-black bg-buey-yellow px-4 py-3 text-xs font-bold text-black shadow-[0_12px_28px_rgba(0,0,0,0.65)] transition hover:bg-[#ffc14e] sm:bottom-6 sm:right-6 sm:text-sm"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>Tu vagón ({totalCount})</span>
          <span className="tabular-nums rounded-full bg-black px-2 py-0.5 text-buey-yellow">
            {formatPrice(totalPrice)}
          </span>
        </button>
      )}

      <dialog
        ref={dialogRef}
        onClick={handleBackdropClick}
        aria-labelledby="cart-drawer-title"
        className="buey-modal sheet-mobile"
      >
        <div className="flex max-h-[90dvh] flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0b0b0b] px-5 py-4">
            <div>
              <h2 id="cart-drawer-title" className="font-display text-2xl text-white uppercase">
                Tu vagón · Take a buey
              </h2>
              <p className="text-xs text-buey-gray">
                {totalCount === 0
                  ? 'Todavía no hay burgers en el vagón'
                  : `${totalCount} ${totalCount === 1 ? 'producto' : 'productos'} · ${formatPrice(totalPrice)}`}
              </p>
            </div>
            <button
              type="button"
              onClick={closeCart}
              aria-label="Cerrar tu vagón"
              className="touch-target inline-flex items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div data-lenis-prevent className="overflow-y-auto px-5 py-4 space-y-5">
            {!openingStatus.isOpen && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-buey-yellow/40 bg-buey-yellow/10 p-3 text-xs text-buey-yellow"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold">{openingStatus.label} · {openingStatus.detail}</p>
                  <p className="text-white/80">
                    Puedes dejar tu pedido preparado por WhatsApp para el próximo horario de apertura.
                  </p>
                </div>
              </div>
            )}

            {items.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-black p-8 text-center">
                <p className="font-display text-2xl text-white uppercase">El vagón está vacío</p>
                <p className="mt-2 text-sm text-buey-gray">
                  Elige una parada de Bilbao en la carta para empezar tu pedido.
                </p>
              </div>
            ) : (
              <>
                {/* Cart line items */}
                <ul className="space-y-3">
                  {items.map((line) => {
                    const unitPrice = recalculateCartLinePrice(line.productId);
                    return (
                      <li
                        key={line.uid}
                        className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-black p-3.5"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm text-white">{line.name}</p>
                          {line.glutenFree && (
                            <span className="mt-1 inline-block rounded bg-buey-yellow/15 px-2 py-0.5 text-[11px] font-semibold text-buey-yellow">
                              🌾 Pan sin gluten
                            </span>
                          )}
                          {line.note && (
                            <p className="mt-1 text-xs text-buey-gray truncate">Nota: {line.note}</p>
                          )}
                          <p className="mt-1.5 tabular-nums text-xs font-bold text-buey-yellow">
                            {formatPrice(unitPrice * line.qty)}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <div className="inline-flex items-center rounded-lg border border-white/15 bg-[#0e0e0e]">
                            <button
                              type="button"
                              onClick={() => updateQty(line.uid, -1)}
                              aria-label={`Quitar una unidad de ${line.name}`}
                              className="flex h-9 w-9 items-center justify-center text-white hover:text-buey-yellow"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="tabular-nums min-w-[1.5ch] text-center text-xs font-bold">
                              {line.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(line.uid, 1)}
                              aria-label={`Añadir una unidad de ${line.name}`}
                              className="flex h-9 w-9 items-center justify-center text-white hover:text-buey-yellow"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(line.uid)}
                            aria-label={`Eliminar ${line.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-white/50 hover:bg-white/10 hover:text-buey-red"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="flex items-center justify-between border-y border-white/10 py-3">
                  <span className="text-sm font-semibold text-white/80">Total pedido (IVA incl.)</span>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        clearCart();
                        setOrderCode(null);
                      }}
                      className="text-xs font-medium text-buey-gray underline hover:text-white"
                    >
                      Vaciar
                    </button>
                    <span className="font-display tabular-nums text-3xl text-buey-yellow">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Checkout form */}
                <form id="bilbao-checkout-form" onSubmit={handlePrepareOrder} noValidate className="space-y-4">
                  {/* Delivery mode */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('recoger');
                        setOrderCode(null);
                      }}
                      className={`touch-target rounded-xl border px-3 py-2.5 text-xs font-bold uppercase transition ${
                        mode === 'recoger'
                          ? 'border-buey-yellow bg-buey-yellow text-black'
                          : 'border-white/15 bg-black text-white'
                      }`}
                    >
                      🚏 Paso a recogerlo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('domicilio');
                        setOrderCode(null);
                      }}
                      className={`touch-target rounded-xl border px-3 py-2.5 text-xs font-bold uppercase transition ${
                        mode === 'domicilio'
                          ? 'border-buey-yellow bg-buey-yellow text-black'
                          : 'border-white/15 bg-black text-white'
                      }`}
                    >
                      🛵 Te lo llevamos
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="chk-name" className="block text-xs font-semibold text-white/80">
                        Nombre completo *
                      </label>
                      <input
                        id="chk-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          setOrderCode(null);
                        }}
                        placeholder="Ej. Ane Etxebarria"
                        className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-white placeholder:text-buey-gray focus:border-buey-yellow focus:outline-none"
                      />
                      {errors.customerName && (
                        <p role="alert" className="mt-1 text-xs text-buey-red">
                          {errors.customerName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="chk-phone" className="block text-xs font-semibold text-white/80">
                        Teléfono móvil *
                      </label>
                      <input
                        id="chk-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          setOrderCode(null);
                        }}
                        placeholder="+34 600 000 000"
                        className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-white placeholder:text-buey-gray focus:border-buey-yellow focus:outline-none"
                      />
                      {errors.phone && (
                        <p role="alert" className="mt-1 text-xs text-buey-red">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {mode === 'domicilio' && (
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label htmlFor="chk-addr" className="block text-xs font-semibold text-white/80">
                          Dirección en Bilbao *
                        </label>
                        <input
                          id="chk-addr"
                          type="text"
                          required
                          value={address}
                          onChange={(e) => {
                            setAddress(e.target.value);
                            setOrderCode(null);
                          }}
                          placeholder="Gran Vía Don Diego López de Haro 28"
                          className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-white placeholder:text-buey-gray focus:border-buey-yellow focus:outline-none"
                        />
                        {errors.address && (
                          <p role="alert" className="mt-1 text-xs text-buey-red">
                            {errors.address}
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="chk-floor" className="block text-xs font-semibold text-white/80">
                          Piso / Timbre
                        </label>
                        <input
                          id="chk-floor"
                          type="text"
                          value={floor}
                          onChange={(e) => {
                            setFloor(e.target.value);
                            setOrderCode(null);
                          }}
                          placeholder="3º Izda"
                          className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-white placeholder:text-buey-gray focus:border-buey-yellow focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* Payment */}
                  <div>
                    <span className="block text-xs font-semibold text-white/80">Forma de pago</span>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {(['Bizum', 'Tarjeta', 'Efectivo'] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => {
                            setPayment(method);
                            setOrderCode(null);
                          }}
                          className={`touch-target rounded-xl border py-2 text-xs font-bold transition ${
                            payment === method
                              ? 'border-buey-yellow bg-buey-yellow/15 text-buey-yellow'
                              : 'border-white/15 bg-black text-white/80 hover:border-white/30'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="chk-note" className="block text-xs font-semibold text-white/80">
                      Observaciones (opcional)
                    </label>
                    <input
                      id="chk-note"
                      type="text"
                      value={note}
                      onChange={(e) => {
                        setNote(e.target.value);
                        setOrderCode(null);
                      }}
                      placeholder="Servilletas extra, hora aproximada..."
                      className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-white placeholder:text-buey-gray focus:border-buey-yellow focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="touch-target w-full rounded-xl bg-buey-yellow px-4 py-3.5 text-sm font-bold text-black uppercase transition hover:bg-[#ffc14e]"
                  >
                    Generar pedido para WhatsApp
                  </button>
                </form>

                {/* Generated WhatsApp ready ticket */}
                {generatedOrder && (
                  <div
                    role="region"
                    aria-label="Resumen de pedido WhatsApp generado"
                    className="rounded-2xl border border-buey-yellow/40 bg-[#0d110a] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold tracking-wider text-buey-yellow uppercase">
                        Pedido listo · {orderCode}
                      </p>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1 rounded-md border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white hover:border-buey-yellow"
                      >
                        {copied ? <Check className="h-3.5 w-3.5 text-buey-yellow" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copied ? 'Copiado' : 'Copiar texto'}</span>
                      </button>
                    </div>

                    <pre className="whitespace-pre-wrap rounded-xl bg-black/80 p-3 font-sans text-xs leading-relaxed text-white/90">
                      {generatedOrder.message}
                    </pre>

                    <a
                      href={generatedOrder.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="touch-target flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-black uppercase transition hover:brightness-110"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Abrir WhatsApp (demo)</span>
                    </a>
                    <p className="text-[11px] text-center text-buey-gray">
                      Número de demostración (+34 600 000 000). En producción apuntará al WhatsApp del local.
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
