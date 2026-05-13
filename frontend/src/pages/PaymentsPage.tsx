import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { paymentApi } from '../api/endpoints';
import type { Payment, PaymentMethod } from '../types';
import { formatDate, formatIDR } from '../utils/format';
import { useAuth } from '../context/AuthContext';

export default function PaymentsPage() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState<Payment[]>([]);
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [filter, setFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    setLoading(true);
    try {
      const [p, m] = await Promise.all([
        paymentApi.list(filter ? { status: filter } : undefined),
        paymentApi.methods(),
      ]);
      setItems(p);
      setMethods(m);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const confirm = async (id: number) => {
    await paymentApi.confirm(id);
    toast.success('Pembayaran dikonfirmasi');
    reload();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pembayaran Digital"
        description="Daftar pembayaran (cash, e-wallet, QRIS) dan status"
        actions={
          <select className="input w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">Semua status</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        }
      />

      <div className="card">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">Metode Pembayaran Tersedia</h3>
        <div className="flex flex-wrap gap-2">
          {methods.map((m) => (
            <span key={m.id} className={`badge ${m.active ? 'badge-success' : 'badge-neutral'}`}>
              {m.name} <span className="text-[10px] uppercase opacity-70">{m.type}</span>
            </span>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-slate-500">Memuat…</div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Reference</th>
                <th>Metode</th>
                <th className="text-right">Jumlah</th>
                <th>Status</th>
                {isAdmin && <th></th>}
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id}>
                  <td>{formatDate(p.paidAt || (p as any).createdAt)}</td>
                  <td className="font-mono text-xs">{p.referenceId}</td>
                  <td>{p.method?.name || p.methodCode}</td>
                  <td className="text-right font-semibold">{formatIDR(p.amount)}</td>
                  <td>
                    {p.status === 'paid' ? (
                      <span className="badge-success">Paid</span>
                    ) : p.status === 'pending' ? (
                      <span className="badge-warn">Pending</span>
                    ) : (
                      <span className="badge-danger">Failed</span>
                    )}
                  </td>
                  {isAdmin && (
                    <td className="text-right">
                      {p.status !== 'paid' && (
                        <button onClick={() => confirm(p.id)} className="btn-secondary py-1 text-xs">
                          <CheckCircle2 className="h-3 w-3" /> Konfirmasi
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
