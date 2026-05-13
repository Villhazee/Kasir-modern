import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CircleDollarSign, AlertTriangle, TrendingDown, TrendingUp } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { reportApi } from '../api/endpoints';
import type { DashboardSummary } from '../types';
import { formatIDR } from '../utils/format';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportApi
      .dashboard()
      .then(setData)
      .catch((err) => toast.error(err?.response?.data?.message || 'Gagal memuat dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6 text-slate-500">Memuat dashboard…</div>;
  if (!data) return <div className="p-6 text-slate-500">Data tidak tersedia</div>;

  const cards = [
    {
      label: 'Penjualan Hari Ini',
      value: formatIDR(data.todaySales),
      icon: CircleDollarSign,
      color: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Pemasukan',
      value: formatIDR(data.todayIncome),
      icon: TrendingUp,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Pengeluaran',
      value: formatIDR(data.todayExpense),
      icon: TrendingDown,
      color: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Laba',
      value: formatIDR(data.todayProfit),
      icon: CircleDollarSign,
      color: data.todayProfit >= 0 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600',
    },
  ];

  const chartData = data.dailyChart.map((d) => ({
    date: d.date.slice(5),
    total: Number(d.total),
    count: d.count,
  }));

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Ringkasan operasional hari ini" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card">
            <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg ${c.color}`}>
              <c.icon className="h-5 w-5" />
            </div>
            <div className="text-xs uppercase tracking-wide text-slate-500">{c.label}</div>
            <div className="mt-1 text-xl font-semibold text-slate-800">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-700">Grafik Penjualan 7 Hari</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip formatter={(v: number) => formatIDR(v)} />
                <Legend />
                <Bar dataKey="total" name="Omzet" fill="#1969f5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h2 className="mb-4 text-base font-semibold text-slate-700">Menu Terlaris</h2>
          {data.topMenus.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada penjualan.</p>
          ) : (
            <ul className="space-y-3">
              {data.topMenus.map((m) => (
                <li key={m.menuId} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <div>
                    <div className="text-sm font-medium text-slate-700">{m.menuName}</div>
                    <div className="text-xs text-slate-500">{m.qty} terjual</div>
                  </div>
                  <div className="text-sm font-semibold text-brand-700">{formatIDR(m.omzet)}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-700">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Stok Bahan Baku Menipis
          </h2>
          {data.lowStock.length === 0 ? (
            <p className="text-sm text-slate-500">Stok aman, tidak ada bahan baku menipis.</p>
          ) : (
            <ul className="space-y-2">
              {data.lowStock.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between rounded-lg border border-amber-100 bg-amber-50 px-3 py-2"
                >
                  <div className="text-sm font-medium text-amber-900">{s.name}</div>
                  <span className="badge-danger">
                    {s.stock} {s.unit} (min {s.minStock})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <h2 className="mb-4 text-base font-semibold text-slate-700">Pembayaran Hari Ini</h2>
          {data.paymentBreakdown.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada pembayaran sukses hari ini.</p>
          ) : (
            <ul className="space-y-2">
              {data.paymentBreakdown.map((p) => (
                <li key={p.methodCode} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <div>
                    <div className="text-sm font-medium text-slate-700">{p.method.name}</div>
                    <div className="text-xs uppercase tracking-wide text-slate-500">{p.method.type}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-slate-800">{formatIDR(p.total)}</div>
                    <div className="text-xs text-slate-500">{p.count} transaksi</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
