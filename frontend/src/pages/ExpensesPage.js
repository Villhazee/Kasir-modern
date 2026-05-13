import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { expenseApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatIDR, today } from '../utils/format';
export default function ExpensesPage() {
    const { isAdmin } = useAuth();
    const [items, setItems] = useState([]);
    const [cats, setCats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);
    const [open, setOpen] = useState(false);
    const [openCat, setOpenCat] = useState(false);
    const reload = async () => {
        setLoading(true);
        try {
            const [e, c] = await Promise.all([expenseApi.list(), expenseApi.categories()]);
            setItems(e);
            setCats(c);
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        reload();
    }, []);
    const onSubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const payload = {
            title: String(fd.get('title')),
            amount: Number(fd.get('amount')),
            categoryId: fd.get('categoryId') ? Number(fd.get('categoryId')) : null,
            note: String(fd.get('note') || ''),
            occurredAt: String(fd.get('occurredAt')),
        };
        try {
            if (editing)
                await expenseApi.update(editing.id, payload);
            else
                await expenseApi.create(payload);
            toast.success('Tersimpan');
            setOpen(false);
            setEditing(null);
            reload();
        }
        catch (err) {
            const msg = err.response?.data?.message;
            toast.error(msg || 'Gagal');
        }
    };
    const onDelete = async (id) => {
        if (!confirm('Hapus pengeluaran?'))
            return;
        await expenseApi.remove(id);
        toast.success('Dihapus');
        reload();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "Pencatatan Pengeluaran", description: "Catat pengeluaran harian untuk operasional", actions: _jsxs(_Fragment, { children: [isAdmin && (_jsx("button", { className: "btn-secondary", onClick: () => setOpenCat(true), children: "Kategori" })), _jsxs("button", { className: "btn-primary", onClick: () => {
                                setEditing(null);
                                setOpen(true);
                            }, children: [_jsx(Plus, { className: "h-4 w-4" }), " Tambah"] })] }) }), loading ? (_jsx("div", { className: "text-slate-500", children: "Memuat\u2026" })) : items.length === 0 ? (_jsx(EmptyState, { title: "Belum ada pengeluaran" })) : (_jsx("div", { className: "card overflow-x-auto p-0", children: _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Tanggal" }), _jsx("th", { children: "Judul" }), _jsx("th", { children: "Kategori" }), _jsx("th", { children: "Catatan" }), _jsx("th", { className: "text-right", children: "Jumlah" }), _jsx("th", { className: "text-right", children: "Aksi" })] }) }), _jsx("tbody", { children: items.map((e) => (_jsxs("tr", { children: [_jsx("td", { children: formatDate(e.occurredAt, 'DD MMM YYYY') }), _jsx("td", { className: "font-medium", children: e.title }), _jsx("td", { children: e.category?.name || '-' }), _jsx("td", { className: "text-xs text-slate-500", children: e.note || '-' }), _jsx("td", { className: "text-right font-semibold text-rose-600", children: formatIDR(e.amount) }), _jsxs("td", { className: "text-right", children: [_jsx("button", { onClick: () => {
                                                    setEditing(e);
                                                    setOpen(true);
                                                }, className: "btn-ghost p-1", children: _jsx(Pencil, { className: "h-4 w-4" }) }), isAdmin && (_jsx("button", { onClick: () => onDelete(e.id), className: "btn-ghost p-1 text-rose-500", children: _jsx(Trash2, { className: "h-4 w-4" }) }))] })] }, e.id))) })] }) })), _jsx(Modal, { open: open, onClose: () => {
                    setOpen(false);
                    setEditing(null);
                }, title: editing ? 'Edit Pengeluaran' : 'Tambah Pengeluaran', children: _jsxs("form", { onSubmit: onSubmit, className: "space-y-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Judul" }), _jsx("input", { name: "title", required: true, defaultValue: editing?.title || '', className: "input" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Nominal" }), _jsx("input", { name: "amount", type: "number", min: 0, step: 100, required: true, defaultValue: Number(editing?.amount || 0), className: "input" })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Kategori" }), _jsxs("select", { name: "categoryId", className: "input", defaultValue: editing?.categoryId || '', children: [_jsx("option", { value: "", children: "- Pilih -" }), cats.map((c) => (_jsx("option", { value: c.id, children: c.name }, c.id)))] })] }), _jsxs("div", { className: "col-span-2", children: [_jsx("label", { className: "label", children: "Tanggal" }), _jsx("input", { type: "date", name: "occurredAt", required: true, defaultValue: editing?.occurredAt?.slice(0, 10) || today(), className: "input" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Catatan" }), _jsx("textarea", { name: "note", rows: 2, defaultValue: editing?.note || '', className: "input" })] }), _jsxs("div", { className: "flex justify-end gap-2 pt-2", children: [_jsx("button", { type: "button", className: "btn-secondary", onClick: () => {
                                        setOpen(false);
                                        setEditing(null);
                                    }, children: "Batal" }), _jsx("button", { type: "submit", className: "btn-primary", children: "Simpan" })] })] }) }), _jsx(ExpenseCategoryModal, { open: openCat, onClose: () => setOpenCat(false), categories: cats, onChange: reload })] }));
}
function ExpenseCategoryModal({ open, onClose, categories, onChange, }) {
    const [name, setName] = useState('');
    return (_jsxs(Modal, { open: open, onClose: onClose, title: "Kategori Pengeluaran", children: [_jsxs("form", { onSubmit: async (e) => {
                    e.preventDefault();
                    await expenseApi.createCategory({ name });
                    toast.success('Kategori ditambah');
                    setName('');
                    onChange();
                }, className: "mb-4 flex gap-2", children: [_jsx("input", { className: "input", placeholder: "Nama kategori", value: name, onChange: (e) => setName(e.target.value), required: true }), _jsx("button", { className: "btn-primary", type: "submit", children: "Tambah" })] }), _jsx("ul", { className: "space-y-2", children: categories.map((c) => (_jsxs("li", { className: "flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm", children: [_jsx("span", { children: c.name }), _jsx("button", { onClick: async () => {
                                if (!confirm('Hapus?'))
                                    return;
                                await expenseApi.removeCategory(c.id);
                                onChange();
                            }, className: "btn-ghost p-1 text-rose-500", children: _jsx(Trash2, { className: "h-4 w-4" }) })] }, c.id))) })] }));
}
