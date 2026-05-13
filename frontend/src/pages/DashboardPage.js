import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, } from 'recharts';
import { CircleDollarSign, AlertTriangle, TrendingDown, TrendingUp } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { reportApi } from '../api/endpoints';
import { formatIDR } from '../utils/format';
import toast from 'react-hot-toast';
export default function DashboardPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        reportApi
            .dashboard()
            .then(setData)
            .catch((err) => toast.error(err?.response?.data?.message || 'Gagal memuat dashboard'))
            .finally(() => setLoading(false));
    }, []);
    if (loading)
        return _jsx("div", { className: "p-6 text-slate-500", children: "Memuat dashboard\u2026" });
    if (!data)
        return _jsx("div", { className: "p-6 text-slate-500", children: "Data tidak tersedia" });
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
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "Dashboard", description: "Ringkasan operasional hari ini" }), _jsx("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4", children: cards.map((c) => (_jsxs("div", { className: "card", children: [_jsx("div", { className: `mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg ${c.color}`, children: _jsx(c.icon, { className: "h-5 w-5" }) }), _jsx("div", { className: "text-xs uppercase tracking-wide text-slate-500", children: c.label }), _jsx("div", { className: "mt-1 text-xl font-semibold text-slate-800", children: c.value })] }, c.label))) }), _jsxs("div", { className: "grid gap-6 lg:grid-cols-3", children: [_jsxs("div", { className: "card lg:col-span-2", children: [_jsx("div", { className: "mb-4 flex items-center justify-between", children: _jsx("h2", { className: "text-base font-semibold text-slate-700", children: "Grafik Penjualan 7 Hari" }) }), _jsx("div", { className: "h-72", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(BarChart, { data: chartData, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#e2e8f0" }), _jsx(XAxis, { dataKey: "date", stroke: "#64748b", fontSize: 12 }), _jsx(YAxis, { stroke: "#64748b", fontSize: 12 }), _jsx(Tooltip, { formatter: (v) => formatIDR(v) }), _jsx(Legend, {}), _jsx(Bar, { dataKey: "total", name: "Omzet", fill: "#1969f5", radius: [6, 6, 0, 0] })] }) }) })] }), _jsxs("div", { className: "card", children: [_jsx("h2", { className: "mb-4 text-base font-semibold text-slate-700", children: "Menu Terlaris" }), data.topMenus.length === 0 ? (_jsx("p", { className: "text-sm text-slate-500", children: "Belum ada penjualan." })) : (_jsx("ul", { className: "space-y-3", children: data.topMenus.map((m) => (_jsxs("li", { className: "flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2", children: [_jsxs("div", { children: [_jsx("div", { className: "text-sm font-medium text-slate-700", children: m.menuName }), _jsxs("div", { className: "text-xs text-slate-500", children: [m.qty, " terjual"] })] }), _jsx("div", { className: "text-sm font-semibold text-brand-700", children: formatIDR(m.omzet) })] }, m.menuId))) }))] })] }), _jsxs("div", { className: "grid gap-6 lg:grid-cols-2", children: [_jsxs("div", { className: "card", children: [_jsxs("h2", { className: "mb-4 flex items-center gap-2 text-base font-semibold text-slate-700", children: [_jsx(AlertTriangle, { className: "h-4 w-4 text-amber-500" }), "Stok Bahan Baku Menipis"] }), data.lowStock.length === 0 ? (_jsx("p", { className: "text-sm text-slate-500", children: "Stok aman, tidak ada bahan baku menipis." })) : (_jsx("ul", { className: "space-y-2", children: data.lowStock.map((s) => (_jsxs("li", { className: "flex items-center justify-between rounded-lg border border-amber-100 bg-amber-50 px-3 py-2", children: [_jsx("div", { className: "text-sm font-medium text-amber-900", children: s.name }), _jsxs("span", { className: "badge-danger", children: [s.stock, " ", s.unit, " (min ", s.minStock, ")"] })] }, s.id))) }))] }), _jsxs("div", { className: "card", children: [_jsx("h2", { className: "mb-4 text-base font-semibold text-slate-700", children: "Pembayaran Hari Ini" }), data.paymentBreakdown.length === 0 ? (_jsx("p", { className: "text-sm text-slate-500", children: "Belum ada pembayaran sukses hari ini." })) : (_jsx("ul", { className: "space-y-2", children: data.paymentBreakdown.map((p) => (_jsxs("li", { className: "flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2", children: [_jsxs("div", { children: [_jsx("div", { className: "text-sm font-medium text-slate-700", children: p.method.name }), _jsx("div", { className: "text-xs uppercase tracking-wide text-slate-500", children: p.method.type })] }), _jsxs("div", { className: "text-right", children: [_jsx("div", { className: "text-sm font-semibold text-slate-800", children: formatIDR(p.total) }), _jsxs("div", { className: "text-xs text-slate-500", children: [p.count, " transaksi"] })] })] }, p.methodCode))) }))] })] })] }));
}
