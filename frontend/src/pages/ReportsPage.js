import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '../components/PageHeader';
import { reportApi } from '../api/endpoints';
import { formatDate, formatIDR, startOfMonth, today } from '../utils/format';
export default function ReportsPage() {
    const [tab, setTab] = useState('sales');
    const [from, setFrom] = useState(startOfMonth());
    const [to, setTo] = useState(today());
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const load = async () => {
        setLoading(true);
        try {
            if (tab === 'sales')
                setData(await reportApi.sales({ from, to }));
            else if (tab === 'expenses')
                setData(await reportApi.expenses({ from, to }));
            else if (tab === 'stock')
                setData(await reportApi.stock());
            else
                setData(await reportApi.profitLoss({ from, to }));
        }
        catch (err) {
            toast.error(err.message);
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tab]);
    const tabs = [
        { id: 'sales', label: 'Penjualan' },
        { id: 'expenses', label: 'Pengeluaran' },
        { id: 'stock', label: 'Stok' },
        { id: 'profit', label: 'Laba Rugi' },
    ];
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "Laporan", description: "Lihat ringkasan penjualan, pengeluaran, stok, dan laba rugi", actions: tab !== 'stock' && (_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx("input", { type: "date", className: "input w-auto", value: from, onChange: (e) => setFrom(e.target.value) }), _jsx("span", { className: "text-slate-400", children: "\u2013" }), _jsx("input", { type: "date", className: "input w-auto", value: to, onChange: (e) => setTo(e.target.value) }), _jsx("button", { className: "btn-primary", onClick: load, children: "Terapkan" })] })) }), _jsx("div", { className: "flex gap-2 overflow-x-auto pb-2", children: tabs.map((t) => (_jsx("button", { onClick: () => setTab(t.id), className: `whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium ${tab === t.id ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 shadow-card'}`, children: t.label }, t.id))) }), loading ? (_jsx("div", { className: "text-slate-500", children: "Memuat\u2026" })) : tab === 'sales' && data ? (_jsx(SalesReport, { data: data })) : tab === 'expenses' && data ? (_jsx(ExpensesReport, { data: data })) : tab === 'stock' && data ? (_jsx(StockReport, { data: data })) : tab === 'profit' && data ? (_jsx(ProfitReport, { data: data })) : null] }));
}
function SalesReport({ data }) {
    return (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [_jsxs("div", { className: "card", children: [_jsx("div", { className: "text-xs uppercase text-slate-500", children: "Jumlah Transaksi" }), _jsx("div", { className: "text-xl font-semibold", children: data.count })] }), _jsxs("div", { className: "card", children: [_jsx("div", { className: "text-xs uppercase text-slate-500", children: "Total Penjualan" }), _jsx("div", { className: "text-xl font-semibold text-emerald-700", children: formatIDR(data.total) })] })] }), _jsx("div", { className: "card overflow-x-auto p-0", children: _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Kode" }), _jsx("th", { children: "Tanggal" }), _jsx("th", { children: "Metode" }), _jsx("th", { className: "text-right", children: "Total" })] }) }), _jsx("tbody", { children: data.transactions.map((t) => (_jsxs("tr", { children: [_jsx("td", { className: "font-mono text-xs", children: t.code }), _jsx("td", { children: formatDate(t.paidAt) }), _jsx("td", { className: "uppercase text-xs", children: t.paymentMethodCode }), _jsx("td", { className: "text-right font-semibold", children: formatIDR(t.total) })] }, t.id))) })] }) })] }));
}
function ExpensesReport({ data }) {
    return (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [_jsxs("div", { className: "card", children: [_jsx("div", { className: "text-xs uppercase text-slate-500", children: "Jumlah Catatan" }), _jsx("div", { className: "text-xl font-semibold", children: data.count })] }), _jsxs("div", { className: "card", children: [_jsx("div", { className: "text-xs uppercase text-slate-500", children: "Total Pengeluaran" }), _jsx("div", { className: "text-xl font-semibold text-rose-700", children: formatIDR(data.total) })] })] }), _jsx("div", { className: "card overflow-x-auto p-0", children: _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Tanggal" }), _jsx("th", { children: "Judul" }), _jsx("th", { className: "text-right", children: "Jumlah" })] }) }), _jsx("tbody", { children: data.expenses.map((e) => (_jsxs("tr", { children: [_jsx("td", { children: formatDate(e.occurredAt, 'DD MMM YYYY') }), _jsx("td", { children: e.title }), _jsx("td", { className: "text-right font-semibold text-rose-600", children: formatIDR(e.amount) })] }, e.id))) })] }) })] }));
}
function StockReport({ data }) {
    return (_jsx("div", { className: "card overflow-x-auto p-0", children: _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Bahan" }), _jsx("th", { children: "Satuan" }), _jsx("th", { className: "text-right", children: "Stok" }), _jsx("th", { className: "text-right", children: "Minimum" }), _jsx("th", { children: "Status" })] }) }), _jsx("tbody", { children: data.map((s) => (_jsxs("tr", { children: [_jsx("td", { children: s.name }), _jsx("td", { children: s.unit }), _jsx("td", { className: "text-right", children: s.stock }), _jsx("td", { className: "text-right", children: s.minStock }), _jsx("td", { children: s.low ? _jsx("span", { className: "badge-danger", children: "Menipis" }) : _jsx("span", { className: "badge-success", children: "Aman" }) })] }, s.id))) })] }) }));
}
function ProfitReport({ data }) {
    return (_jsxs("div", { className: "grid gap-4 sm:grid-cols-3", children: [_jsxs("div", { className: "card", children: [_jsx("div", { className: "text-xs uppercase text-slate-500", children: "Pemasukan" }), _jsx("div", { className: "text-xl font-semibold text-emerald-700", children: formatIDR(data.income) })] }), _jsxs("div", { className: "card", children: [_jsx("div", { className: "text-xs uppercase text-slate-500", children: "Pengeluaran" }), _jsx("div", { className: "text-xl font-semibold text-rose-700", children: formatIDR(data.expense) })] }), _jsxs("div", { className: "card", children: [_jsx("div", { className: "text-xs uppercase text-slate-500", children: "Laba Bersih" }), _jsx("div", { className: `text-xl font-semibold ${data.profit >= 0 ? 'text-brand-700' : 'text-rose-700'}`, children: formatIDR(data.profit) })] })] }));
}
