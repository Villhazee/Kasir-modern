import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { reportApi } from '../api/endpoints';
import type { CashflowReport } from '../types';
import { formatDate, formatIDR, startOfMonth, today } from '../utils/format';

export default function CashflowPage() {
  const [from, setFrom] = useState(startOfMonth());
  const [to, setTo] = useState(today());
  const [data, setData] = useState<CashflowReport | null>(null);
  const [loading, setLoading] = useState(false);

  const load = () => {
    setLoading(true);
    reportApi
      .cashflow({ from, to })
      .then(setData)
      .catch((err) => toast.error((err as Error).message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Arus Kas"
        description="Pemasukan dan pengeluaran terurut berdasarkan tanggal"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" className="input w-auto" value={from} onChange={(e) => setFrom(e.target.value)} />
            <span className="text-slate-400">–</span>
            <input type="date" className="input w-auto" value={to} onChange={(e) => setTo(e.target.value)} />
            <button className="btn-primary" onClick={load}>
              Terapkan
            </button>
          </div>
        }
      />

      {data && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card">
            <div className="flex items-center gap-2 text-emerald-600">
              <ArrowUpCircle className="h-5 w-5" /> Uang Masuk
            </div>
            <div className="mt-2 text-xl font-semibold">{formatIDR(data.totalIn)}</div>
          </div>
          <div className="card">
            <div className="flex items-center gap-2 text-rose-600">
              <ArrowDownCircle className="h-5 w-5" /> Uang Keluar
            </div>
            <div className="mt-2 text-xl font-semibold">{formatIDR(data.totalOut)}</div>
          </div>
          <div className="card">
            <div className="text-slate-500">Saldo</div>
            <div className={`mt-2 text-xl font-semibold ${data.balance >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {formatIDR(data.balance)}
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-slate-500">Memuat…</div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Tipe</th>
                <th>Sumber</th>
                <th>Keterangan</th>
                <th className="text-right">Jumlah</th>
                <th className="text-right">Saldo Berjalan</th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((c) => (
                <tr key={c.id}>
                  <td>{formatDate(c.occurredAt)}</td>
                  <td>
                    {c.type === 'in' ? (
                      <span className="badge-success">Masuk</span>
                    ) : (
                      <span className="badge-danger">Keluar</span>
                    )}
                  </td>
                  <td className="uppercase text-xs">{c.source}</td>
                  <td className="text-xs text-slate-500">{c.description}</td>
                  <td
                    className={`text-right font-semibold ${
                      c.type === 'in' ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {c.type === 'in' ? '+' : '-'} {formatIDR(c.amount)}
                  </td>
                  <td className="text-right">{formatIDR(c.balance)}</td>
                </tr>
              ))}
              {data && data.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                    Belum ada arus kas di rentang tanggal ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
