import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, Printer } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { Receipt } from '../components/Receipt';
import { transactionApi } from '../api/endpoints';
import type { TransactionData } from '../types';
import { formatDate, formatIDR } from '../utils/format';

export default function TransactionsPage() {
  const [items, setItems] = useState<TransactionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<TransactionData | null>(null);

  const reload = () => {
    setLoading(true);
    transactionApi
      .list({ limit: 200 })
      .then(setItems)
      .catch((err) => toast.error((err as Error).message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    reload();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="Riwayat Transaksi" description="Daftar transaksi penjualan" />
      {loading ? (
        <div className="text-slate-500">Memuat…</div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Tanggal</th>
                <th>Kasir</th>
                <th>Metode</th>
                <th className="text-right">Total</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((t) => (
                <tr key={t.id}>
                  <td className="font-mono text-xs">{t.code}</td>
                  <td>{formatDate(t.createdAt)}</td>
                  <td>{t.cashier?.name || '-'}</td>
                  <td className="uppercase text-xs">{t.paymentMethodCode}</td>
                  <td className="text-right font-semibold">{formatIDR(t.total)}</td>
                  <td>
                    {t.paymentStatus === 'paid' ? (
                      <span className="badge-success">Lunas</span>
                    ) : t.paymentStatus === 'pending' ? (
                      <span className="badge-warn">Pending</span>
                    ) : (
                      <span className="badge-danger">Gagal</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn-ghost p-1"
                      onClick={() => transactionApi.detail(t.id).then(setDetail)}
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title="Detail Transaksi"
        size="md"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setDetail(null)}>
              Tutup
            </button>
            <button className="btn-primary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Cetak
            </button>
          </>
        }
      >
        {detail && <Receipt trx={detail} />}
      </Modal>
    </div>
  );
}
