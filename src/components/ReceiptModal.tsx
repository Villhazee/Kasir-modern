import type { Receipt } from "../types";
import { formatDate, formatIDR } from "../utils";
import { CheckIcon, CloseIcon, PrintIcon } from "./Icon";

interface Props {
  receipt: Receipt | null;
  onClose: () => void;
}

export default function ReceiptModal({ receipt, onClose }: Props) {
  if (!receipt) return null;

  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 animate-fade-in">
      <div
        className="no-print absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-sm card p-0 overflow-hidden animate-slide-up">
        <div className="no-print bg-emerald-500 text-white px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-white/20 grid place-items-center">
              <CheckIcon size={16} />
            </div>
            <span className="font-bold">Pembayaran Berhasil</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-white/20 grid place-items-center"
            aria-label="Tutup"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <div className="receipt-print bg-white p-6 font-mono text-[13px] text-slate-800">
          <div className="text-center mb-3">
            <p className="font-extrabold text-base tracking-wide">KASIR MODERN</p>
            <p className="text-[11px] text-slate-500">
              Jl. Contoh No. 123, Jakarta
            </p>
            <p className="text-[11px] text-slate-500">Telp: 0812-3456-7890</p>
          </div>

          <div className="border-t border-dashed border-slate-300 pt-2 mb-2 text-[11px] space-y-0.5">
            <div className="flex justify-between">
              <span>No</span>
              <span>{receipt.id}</span>
            </div>
            <div className="flex justify-between">
              <span>Tanggal</span>
              <span>{formatDate(receipt.date)}</span>
            </div>
            <div className="flex justify-between">
              <span>Kasir</span>
              <span>{receipt.cashier}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-300 pt-2 mb-2 space-y-1">
            {receipt.items.map((it) => (
              <div key={it.product.id}>
                <div className="font-semibold">{it.product.name}</div>
                <div className="flex justify-between text-[12px]">
                  <span>
                    {it.qty} × {formatIDR(it.product.price)}
                  </span>
                  <span className="tabular-nums">
                    {formatIDR(it.product.price * it.qty)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-slate-300 pt-2 space-y-0.5">
            <Line label="Subtotal" value={formatIDR(receipt.subtotal)} />
            <Line label="Pajak" value={formatIDR(receipt.tax)} />
            <div className="flex justify-between font-extrabold text-base pt-1">
              <span>TOTAL</span>
              <span className="tabular-nums">{formatIDR(receipt.total)}</span>
            </div>
            <Line label="Tunai" value={formatIDR(receipt.paid)} />
            <Line label="Kembali" value={formatIDR(receipt.change)} />
          </div>

          <div className="border-t border-dashed border-slate-300 mt-3 pt-2 text-center text-[11px] text-slate-500">
            <p>Terima kasih telah berbelanja!</p>
            <p>~ Selamat datang kembali ~</p>
          </div>
        </div>

        <div className="no-print grid grid-cols-2 gap-2 p-4 border-t border-slate-200 bg-white/60">
          <button type="button" onClick={onClose} className="btn-ghost">
            Tutup
          </button>
          <button type="button" onClick={handlePrint} className="btn-primary">
            <PrintIcon size={16} />
            Cetak
          </button>
        </div>
      </div>
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
