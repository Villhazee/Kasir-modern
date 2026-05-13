import type { TransactionData } from '../types';
import { formatDate, formatIDR } from '../utils/format';

export function Receipt({ trx }: { trx: TransactionData }) {
  return (
    <div id="receipt" className="mx-auto max-w-sm rounded-lg border border-slate-200 p-4 text-sm">
      <div className="text-center">
        <h3 className="text-base font-bold text-slate-800">Kasir Modern</h3>
        <p className="text-xs text-slate-500">Struk Pembayaran</p>
      </div>
      <div className="my-2 border-t border-dashed border-slate-300" />
      <div className="grid grid-cols-2 gap-y-1 text-xs">
        <div>No</div>
        <div className="text-right font-mono">{trx.code}</div>
        <div>Tanggal</div>
        <div className="text-right">{formatDate(trx.paidAt || trx.createdAt)}</div>
        {trx.customerName && (
          <>
            <div>Pelanggan</div>
            <div className="text-right">{trx.customerName}</div>
          </>
        )}
        {trx.cashier && (
          <>
            <div>Kasir</div>
            <div className="text-right">{trx.cashier.name}</div>
          </>
        )}
      </div>
      <div className="my-2 border-t border-dashed border-slate-300" />
      <ul className="space-y-1">
        {trx.items?.map((it) => (
          <li key={it.id} className="text-xs">
            <div className="flex justify-between">
              <span>{it.menuName}</span>
              <span>{formatIDR(it.subtotal)}</span>
            </div>
            <div className="text-[10px] text-slate-500">
              {it.quantity} x {formatIDR(it.price)}
            </div>
          </li>
        ))}
      </ul>
      <div className="my-2 border-t border-dashed border-slate-300" />
      <div className="space-y-1 text-xs">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatIDR(trx.subtotal)}</span>
        </div>
        {Number(trx.discount) > 0 && (
          <div className="flex justify-between">
            <span>Diskon</span>
            <span>-{formatIDR(trx.discount)}</span>
          </div>
        )}
        {Number(trx.tax) > 0 && (
          <div className="flex justify-between">
            <span>Pajak</span>
            <span>{formatIDR(trx.tax)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm font-semibold">
          <span>Total</span>
          <span>{formatIDR(trx.total)}</span>
        </div>
        <div className="flex justify-between">
          <span>Bayar ({trx.paymentMethodCode})</span>
          <span>{formatIDR(trx.paid || trx.total)}</span>
        </div>
        {Number(trx.change) > 0 && (
          <div className="flex justify-between">
            <span>Kembali</span>
            <span>{formatIDR(trx.change)}</span>
          </div>
        )}
      </div>
      <div className="my-2 border-t border-dashed border-slate-300" />
      <p className="text-center text-xs text-slate-500">Terima kasih atas kunjungan Anda!</p>
    </div>
  );
}
