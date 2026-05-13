import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { reportApi } from '../api/endpoints';
import { formatDate, formatIDR, startOfMonth, today } from '../utils/format';
export default function CashflowPage() {
    const [from, setFrom] = useState(startOfMonth());
    const [to, setTo] = useState(today());
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const load = () => {
        setLoading(true);
        reportApi
            .cashflow({ from, to })
            .then(setData)
            .catch((err) => toast.error(err.message))
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        load();
    }, []);
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "Arus Kas", description: "Pemasukan dan pengeluaran terurut berdasarkan tanggal", actions: _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx("input", { type: "date", className: "input w-auto", value: from, onChange: (e) => setFrom(e.target.value) }), _jsx("span", { className: "text-slate-400", children: "\u2013" }), _jsx("input", { type: "date", className: "input w-auto", value: to, onChange: (e) => setTo(e.target.value) }), _jsx("button", { className: "btn-primary", onClick: load, children: "Terapkan" })] }) }), data && (_jsxs("div", { className: "grid gap-4 sm:grid-cols-3", children: [_jsxs("div", { className: "card", children: [_jsxs("div", { className: "flex items-center gap-2 text-emerald-600", children: [_jsx(ArrowUpCircle, { className: "h-5 w-5" }), " Uang Masuk"] }), _jsx("div", { className: "mt-2 text-xl font-semibold", children: formatIDR(data.totalIn) })] }), _jsxs("div", { className: "card", children: [_jsxs("div", { className: "flex items-center gap-2 text-rose-600", children: [_jsx(ArrowDownCircle, { className: "h-5 w-5" }), " Uang Keluar"] }), _jsx("div", { className: "mt-2 text-xl font-semibold", children: formatIDR(data.totalOut) })] }), _jsxs("div", { className: "card", children: [_jsx("div", { className: "text-slate-500", children: "Saldo" }), _jsx("div", { className: `mt-2 text-xl font-semibold ${data.balance >= 0 ? 'text-emerald-700' : 'text-rose-700'}`, children: formatIDR(data.balance) })] })] })), loading ? (_jsx("div", { className: "text-slate-500", children: "Memuat\u2026" })) : (_jsx("div", { className: "card overflow-x-auto p-0", children: _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Tanggal" }), _jsx("th", { children: "Tipe" }), _jsx("th", { children: "Sumber" }), _jsx("th", { children: "Keterangan" }), _jsx("th", { className: "text-right", children: "Jumlah" }), _jsx("th", { className: "text-right", children: "Saldo Berjalan" })] }) }), _jsxs("tbody", { children: [data?.items.map((c) => (_jsxs("tr", { children: [_jsx("td", { children: formatDate(c.occurredAt) }), _jsx("td", { children: c.type === 'in' ? (_jsx("span", { className: "badge-success", children: "Masuk" })) : (_jsx("span", { className: "badge-danger", children: "Keluar" })) }), _jsx("td", { className: "uppercase text-xs", children: c.source }), _jsx("td", { className: "text-xs text-slate-500", children: c.description }), _jsxs("td", { className: `text-right font-semibold ${c.type === 'in' ? 'text-emerald-700' : 'text-rose-700'}`, children: [c.type === 'in' ? '+' : '-', " ", formatIDR(c.amount)] }), _jsx("td", { className: "text-right", children: formatIDR(c.balance) })] }, c.id))), data && data.items.length === 0 && (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "py-8 text-center text-sm text-slate-500", children: "Belum ada arus kas di rentang tanggal ini." }) }))] })] }) }))] }));
}
