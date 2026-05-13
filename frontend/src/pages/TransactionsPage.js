import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, Printer } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { Receipt } from '../components/Receipt';
import { transactionApi } from '../api/endpoints';
import { formatDate, formatIDR } from '../utils/format';
export default function TransactionsPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [detail, setDetail] = useState(null);
    const reload = () => {
        setLoading(true);
        transactionApi
            .list({ limit: 200 })
            .then(setItems)
            .catch((err) => toast.error(err.message))
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        reload();
    }, []);
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "Riwayat Transaksi", description: "Daftar transaksi penjualan" }), loading ? (_jsx("div", { className: "text-slate-500", children: "Memuat\u2026" })) : (_jsx("div", { className: "card overflow-x-auto p-0", children: _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Kode" }), _jsx("th", { children: "Tanggal" }), _jsx("th", { children: "Kasir" }), _jsx("th", { children: "Metode" }), _jsx("th", { className: "text-right", children: "Total" }), _jsx("th", { children: "Status" }), _jsx("th", {})] }) }), _jsx("tbody", { children: items.map((t) => (_jsxs("tr", { children: [_jsx("td", { className: "font-mono text-xs", children: t.code }), _jsx("td", { children: formatDate(t.createdAt) }), _jsx("td", { children: t.cashier?.name || '-' }), _jsx("td", { className: "uppercase text-xs", children: t.paymentMethodCode }), _jsx("td", { className: "text-right font-semibold", children: formatIDR(t.total) }), _jsx("td", { children: t.paymentStatus === 'paid' ? (_jsx("span", { className: "badge-success", children: "Lunas" })) : t.paymentStatus === 'pending' ? (_jsx("span", { className: "badge-warn", children: "Pending" })) : (_jsx("span", { className: "badge-danger", children: "Gagal" })) }), _jsx("td", { children: _jsx("button", { className: "btn-ghost p-1", onClick: () => transactionApi.detail(t.id).then(setDetail), children: _jsx(Eye, { className: "h-4 w-4" }) }) })] }, t.id))) })] }) })), _jsx(Modal, { open: !!detail, onClose: () => setDetail(null), title: "Detail Transaksi", size: "md", footer: _jsxs(_Fragment, { children: [_jsx("button", { className: "btn-secondary", onClick: () => setDetail(null), children: "Tutup" }), _jsxs("button", { className: "btn-primary", onClick: () => window.print(), children: [_jsx(Printer, { className: "h-4 w-4" }), " Cetak"] })] }), children: detail && _jsx(Receipt, { trx: detail }) })] }));
}
