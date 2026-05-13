import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { paymentApi } from '../api/endpoints';
import { formatDate, formatIDR } from '../utils/format';
import { useAuth } from '../context/AuthContext';
export default function PaymentsPage() {
    const { isAdmin } = useAuth();
    const [items, setItems] = useState([]);
    const [methods, setMethods] = useState([]);
    const [filter, setFilter] = useState('');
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
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        reload();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filter]);
    const confirm = async (id) => {
        await paymentApi.confirm(id);
        toast.success('Pembayaran dikonfirmasi');
        reload();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "Pembayaran Digital", description: "Daftar pembayaran (cash, e-wallet, QRIS) dan status", actions: _jsxs("select", { className: "input w-auto", value: filter, onChange: (e) => setFilter(e.target.value), children: [_jsx("option", { value: "", children: "Semua status" }), _jsx("option", { value: "paid", children: "Paid" }), _jsx("option", { value: "pending", children: "Pending" }), _jsx("option", { value: "failed", children: "Failed" })] }) }), _jsxs("div", { className: "card", children: [_jsx("h3", { className: "mb-3 text-sm font-semibold text-slate-700", children: "Metode Pembayaran Tersedia" }), _jsx("div", { className: "flex flex-wrap gap-2", children: methods.map((m) => (_jsxs("span", { className: `badge ${m.active ? 'badge-success' : 'badge-neutral'}`, children: [m.name, " ", _jsx("span", { className: "text-[10px] uppercase opacity-70", children: m.type })] }, m.id))) })] }), loading ? (_jsx("div", { className: "text-slate-500", children: "Memuat\u2026" })) : (_jsx("div", { className: "card overflow-x-auto p-0", children: _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Tanggal" }), _jsx("th", { children: "Reference" }), _jsx("th", { children: "Metode" }), _jsx("th", { className: "text-right", children: "Jumlah" }), _jsx("th", { children: "Status" }), isAdmin && _jsx("th", {})] }) }), _jsx("tbody", { children: items.map((p) => (_jsxs("tr", { children: [_jsx("td", { children: formatDate(p.paidAt || p.createdAt) }), _jsx("td", { className: "font-mono text-xs", children: p.referenceId }), _jsx("td", { children: p.method?.name || p.methodCode }), _jsx("td", { className: "text-right font-semibold", children: formatIDR(p.amount) }), _jsx("td", { children: p.status === 'paid' ? (_jsx("span", { className: "badge-success", children: "Paid" })) : p.status === 'pending' ? (_jsx("span", { className: "badge-warn", children: "Pending" })) : (_jsx("span", { className: "badge-danger", children: "Failed" })) }), isAdmin && (_jsx("td", { className: "text-right", children: p.status !== 'paid' && (_jsxs("button", { onClick: () => confirm(p.id), className: "btn-secondary py-1 text-xs", children: [_jsx(CheckCircle2, { className: "h-3 w-3" }), " Konfirmasi"] })) }))] }, p.id))) })] }) }))] }));
}
