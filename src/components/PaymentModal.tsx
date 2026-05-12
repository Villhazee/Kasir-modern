import { useMemo, useState } from "react";
import type { CartItem } from "../types";
import { formatIDR } from "../utils";
import { TAX_RATE } from "../data";
import { CheckIcon, CloseIcon } from "./Icon";

interface Props {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onConfirm: (paid: number) => void;
}

const QUICK_AMOUNTS = [10000, 20000, 50000, 100000];

export default function PaymentModal({ open, items, onClose, onConfirm }: Props) {
  const subtotal = items.reduce((s, i) => s + i.product.price * i.qty, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  const [paidStr, setPaidStr] = useState("");
  const paid = useMemo(() => Number(paidStr.replace(/\D/g, "")) || 0, [paidStr]);
  const change = paid - total;
  const enough = paid >= total;

  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-40 grid place-items-center p-4 animate-fade-in">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md card p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-slate-900">Pembayaran</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl text-slate-500 hover:bg-slate-100 grid place-items-center"
            aria-label="Tutup"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 text-white p-5 mb-5 shadow-soft">
          <p className="text-xs uppercase tracking-wider opacity-80">Total Tagihan</p>
          <p className="text-3xl font-extrabold tabular-nums mt-1">
            {formatIDR(total)}
          </p>
          <p className="text-xs opacity-80 mt-2">
            Subtotal {formatIDR(subtotal)} • Pajak {formatIDR(tax)}
          </p>
        </div>

        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          Uang Diterima (Tunai)
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">
            Rp
          </span>
          <input
            inputMode="numeric"
            autoFocus
            value={paidStr ? Number(paidStr).toLocaleString("id-ID") : ""}
            onChange={(e) => setPaidStr(e.target.value.replace(/\D/g, ""))}
            placeholder="0"
            className="input pl-10 text-lg font-bold tabular-nums"
          />
        </div>

        <div className="grid grid-cols-4 gap-2 mt-3">
          {QUICK_AMOUNTS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setPaidStr(String(paid + a))}
              className="btn-ghost text-xs py-2 px-2"
            >
              +{(a / 1000).toFixed(0)}rb
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <button
            type="button"
            onClick={() => setPaidStr(String(Math.ceil(total / 1000) * 1000))}
            className="btn-ghost text-xs py-2"
          >
            Uang Pas
          </button>
          <button
            type="button"
            onClick={() => setPaidStr("")}
            className="btn-ghost text-xs py-2"
          >
            Reset
          </button>
        </div>

        <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">Kembalian</span>
          <span
            className={`text-xl font-extrabold tabular-nums ${
              enough ? "text-emerald-600" : "text-rose-500"
            }`}
          >
            {enough ? formatIDR(change) : "—"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-5">
          <button type="button" onClick={onClose} className="btn-ghost py-3">
            Batal
          </button>
          <button
            type="button"
            onClick={() => onConfirm(paid)}
            disabled={!enough}
            className="btn-primary py-3"
          >
            <CheckIcon size={18} />
            Konfirmasi
          </button>
        </div>
      </div>
    </div>
  );
}
