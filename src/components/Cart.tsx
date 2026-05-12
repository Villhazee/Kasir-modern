import type { CartItem } from "../types";
import { formatIDR } from "../utils";
import { TAX_RATE } from "../data";
import { CartIcon, MinusIcon, PlusIcon, ReceiptIcon, TrashIcon } from "./Icon";

interface Props {
  items: CartItem[];
  onInc: (id: string) => void;
  onDec: (id: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onCheckout: () => void;
}

export default function Cart({
  items,
  onInc,
  onDec,
  onRemove,
  onClear,
  onCheckout,
}: Props) {
  const subtotal = items.reduce((s, i) => s + i.product.price * i.qty, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;
  const itemCount = items.reduce((s, i) => s + i.qty, 0);

  return (
    <aside className="card flex flex-col h-full overflow-hidden">
      <div className="px-5 pt-5 pb-3 border-b border-slate-200/70 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-brand-600 text-white grid place-items-center shadow-soft">
            <CartIcon size={18} />
          </div>
          <div>
            <h2 className="font-bold text-slate-800">Keranjang</h2>
            <p className="text-xs text-slate-500 -mt-0.5">
              {itemCount} item dalam pesanan
            </p>
          </div>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-rose-600 hover:text-rose-700 font-semibold inline-flex items-center gap-1"
          >
            <TrashIcon size={14} /> Kosongkan
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto scroll-thin px-5 py-3 space-y-2">
        {items.length === 0 ? (
          <div className="h-full grid place-items-center text-center py-12">
            <div className="space-y-2">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-brand-50 text-brand-500 grid place-items-center">
                <CartIcon size={28} />
              </div>
              <p className="font-semibold text-slate-700">Keranjang kosong</p>
              <p className="text-xs text-slate-500 max-w-[220px]">
                Pilih produk di sebelah kiri untuk menambahkan ke keranjang.
              </p>
            </div>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.product.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/80 border border-slate-100 animate-slide-up"
            >
              <div className="w-11 h-11 rounded-lg bg-brand-50 grid place-items-center text-2xl shrink-0">
                {item.product.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-slate-800 truncate">
                  {item.product.name}
                </p>
                <p className="text-xs text-slate-500">
                  {formatIDR(item.product.price)} × {item.qty}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onDec(item.product.id)}
                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 grid place-items-center transition"
                  aria-label="Kurangi"
                >
                  <MinusIcon size={14} />
                </button>
                <span className="w-6 text-center font-bold text-sm tabular-nums">
                  {item.qty}
                </span>
                <button
                  type="button"
                  onClick={() => onInc(item.product.id)}
                  disabled={item.qty >= item.product.stock}
                  className="w-7 h-7 rounded-lg bg-brand-600 hover:bg-brand-700 text-white grid place-items-center transition disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Tambah"
                >
                  <PlusIcon size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item.product.id)}
                  className="ml-1 w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 grid place-items-center transition"
                  aria-label="Hapus"
                >
                  <TrashIcon size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-slate-200/70 px-5 py-4 space-y-2.5 bg-white/60">
        <Row label="Subtotal" value={formatIDR(subtotal)} />
        <Row label={`Pajak (${Math.round(TAX_RATE * 100)}%)`} value={formatIDR(tax)} />
        <div className="border-t border-dashed border-slate-300 my-1" />
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">Total</span>
          <span className="text-2xl font-extrabold text-brand-700 tabular-nums">
            {formatIDR(total)}
          </span>
        </div>
        <button
          type="button"
          onClick={onCheckout}
          disabled={items.length === 0}
          className="btn-primary w-full mt-2 text-base py-3"
        >
          <ReceiptIcon size={18} />
          Bayar Sekarang
        </button>
      </div>
    </aside>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-600">{label}</span>
      <span className="font-semibold text-slate-800 tabular-nums">{value}</span>
    </div>
  );
}
