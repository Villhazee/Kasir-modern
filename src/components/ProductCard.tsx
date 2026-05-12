import type { Product } from "../types";
import { formatIDR } from "../utils";
import { PlusIcon } from "./Icon";

interface Props {
  product: Product;
  onAdd: (p: Product) => void;
  inCartQty: number;
}

export default function ProductCard({ product, onAdd, inCartQty }: Props) {
  const outOfStock = product.stock - inCartQty <= 0;

  return (
    <button
      type="button"
      onClick={() => !outOfStock && onAdd(product)}
      disabled={outOfStock}
      className="group relative card p-4 text-left animate-slide-up hover:-translate-y-0.5 hover:shadow-soft transition disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <div className="relative aspect-square w-full rounded-xl bg-gradient-to-br from-brand-50 to-white border border-slate-100 grid place-items-center text-5xl mb-3 overflow-hidden">
        <span className="transition group-hover:scale-110">{product.emoji}</span>
        {inCartQty > 0 && (
          <span className="absolute top-2 right-2 min-w-6 h-6 px-1.5 grid place-items-center rounded-full bg-brand-600 text-white text-xs font-bold shadow-soft animate-pop">
            {inCartQty}
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-0 grid place-items-center bg-white/70 text-rose-600 text-xs font-bold uppercase tracking-wide">
            Habis
          </span>
        )}
      </div>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-800 truncate text-sm">
            {product.name}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Stok: {product.stock - inCartQty}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="font-bold text-brand-700">{formatIDR(product.price)}</span>
        <span className="grid place-items-center w-8 h-8 rounded-lg bg-brand-50 text-brand-700 group-hover:bg-brand-600 group-hover:text-white transition">
          <PlusIcon size={16} />
        </span>
      </div>
    </button>
  );
}
