import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '../components/PageHeader';
import { reportApi } from '../api/endpoints';
import { formatDate, formatIDR, startOfMonth, today } from '../utils/format';

type Tab = 'sales' | 'expenses' | 'stock' | 'profit';

export default function ReportsPage() {
  const [tab, setTab] = useState<Tab>('sales');
  const [from, setFrom] = useState(startOfMonth());
  const [to, setTo] = useState(today());
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      if (tab === 'sales') setData(await reportApi.sales({ from, to }));
      else if (tab === 'expenses') setData(await reportApi.expenses({ from, to }));
      else if (tab === 'stock') setData(await reportApi.stock());
      else setData(await reportApi.profitLoss({ from, to }));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'sales', label: 'Penjualan' },
    { id: 'expenses', label: 'Pengeluaran' },
    { id: 'stock', label: 'Stok' },
    { id: 'profit', label: 'Laba Rugi' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan"
        description="Lihat ringkasan penjualan, pengeluaran, stok, dan laba rugi"
        actions={
          tab !== 'stock' && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                className="input w-auto"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
              <span className="text-slate-400">–</span>
              <input
                type="date"
                className="input w-auto"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
              <button className="btn-primary" onClick={load}>
                Terapkan
              </button>
            </div>
          )
        }
      />

      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium ${
              tab === t.id ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 shadow-card'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-slate-500">Memuat…</div>
      ) : tab === 'sales' && data ? (
        <SalesReport data={data as { count: number; total: number; transactions: any[] }} />
      ) : tab === 'expenses' && data ? (
        <ExpensesReport data={data as { count: number; total: number; expenses: any[] }} />
      ) : tab === 'stock' && data ? (
        <StockReport data={data as any[]} />
      ) : tab === 'profit' && data ? (
        <ProfitReport data={data as { income: number; expense: number; profit: number }} />
      ) : null}
    </div>
  );
}

function SalesReport({ data }: { data: { count: number; total: number; transactions: any[] } }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card">
          <div className="text-xs uppercase text-slate-500">Jumlah Transaksi</div>
          <div className="text-xl font-semibold">{data.count}</div>
        </div>
        <div className="card">
          <div className="text-xs uppercase text-slate-500">Total Penjualan</div>
          <div className="text-xl font-semibold text-emerald-700">{formatIDR(data.total)}</div>
        </div>
      </div>
      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Tanggal</th>
              <th>Metode</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.transactions.map((t) => (
              <tr key={t.id}>
                <td className="font-mono text-xs">{t.code}</td>
                <td>{formatDate(t.paidAt)}</td>
                <td className="uppercase text-xs">{t.paymentMethodCode}</td>
                <td className="text-right font-semibold">{formatIDR(t.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ExpensesReport({ data }: { data: { count: number; total: number; expenses: any[] } }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card">
          <div className="text-xs uppercase text-slate-500">Jumlah Catatan</div>
          <div className="text-xl font-semibold">{data.count}</div>
        </div>
        <div className="card">
          <div className="text-xs uppercase text-slate-500">Total Pengeluaran</div>
          <div className="text-xl font-semibold text-rose-700">{formatIDR(data.total)}</div>
        </div>
      </div>
      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Judul</th>
              <th className="text-right">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            {data.expenses.map((e) => (
              <tr key={e.id}>
                <td>{formatDate(e.occurredAt, 'DD MMM YYYY')}</td>
                <td>{e.title}</td>
                <td className="text-right font-semibold text-rose-600">{formatIDR(e.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StockReport({ data }: { data: any[] }) {
  return (
    <div className="card overflow-x-auto p-0">
      <table className="table">
        <thead>
          <tr>
            <th>Bahan</th>
            <th>Satuan</th>
            <th className="text-right">Stok</th>
            <th className="text-right">Minimum</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {data.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.unit}</td>
              <td className="text-right">{s.stock}</td>
              <td className="text-right">{s.minStock}</td>
              <td>{s.low ? <span className="badge-danger">Menipis</span> : <span className="badge-success">Aman</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProfitReport({ data }: { data: { income: number; expense: number; profit: number } }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="card">
        <div className="text-xs uppercase text-slate-500">Pemasukan</div>
        <div className="text-xl font-semibold text-emerald-700">{formatIDR(data.income)}</div>
      </div>
      <div className="card">
        <div className="text-xs uppercase text-slate-500">Pengeluaran</div>
        <div className="text-xl font-semibold text-rose-700">{formatIDR(data.expense)}</div>
      </div>
      <div className="card">
        <div className="text-xs uppercase text-slate-500">Laba Bersih</div>
        <div className={`text-xl font-semibold ${data.profit >= 0 ? 'text-brand-700' : 'text-rose-700'}`}>
          {formatIDR(data.profit)}
        </div>
      </div>
    </div>
  );
}
