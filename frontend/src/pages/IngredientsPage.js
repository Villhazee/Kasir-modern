import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { ingredientApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { formatNumber, formatIDR } from '../utils/format';
export default function IngredientsPage() {
    const { isAdmin } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);
    const [open, setOpen] = useState(false);
    const reload = async () => {
        setLoading(true);
        try {
            setItems(await ingredientApi.list());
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
            name: String(fd.get('name')),
            unit: String(fd.get('unit')),
            stock: Number(fd.get('stock')),
            minStock: Number(fd.get('minStock')),
            costPerUnit: Number(fd.get('costPerUnit')),
        };
        try {
            if (editing)
                await ingredientApi.update(editing.id, payload);
            else
                await ingredientApi.create(payload);
            toast.success('Tersimpan');
            setOpen(false);
            setEditing(null);
            reload();
        }
        catch (err) {
            const msg = err.response?.data?.message;
            toast.error(msg || 'Gagal menyimpan');
        }
    };
    const onDelete = async (id) => {
        if (!confirm('Hapus bahan baku?'))
            return;
        await ingredientApi.remove(id);
        toast.success('Dihapus');
        reload();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "Manajemen Bahan Baku", description: "Kelola stok bahan baku & batas minimum", actions: isAdmin && (_jsxs("button", { className: "btn-primary", onClick: () => {
                        setEditing(null);
                        setOpen(true);
                    }, children: [_jsx(Plus, { className: "h-4 w-4" }), " Tambah Bahan"] })) }), loading ? (_jsx("div", { className: "text-slate-500", children: "Memuat\u2026" })) : items.length === 0 ? (_jsx(EmptyState, { title: "Belum ada bahan baku" })) : (_jsx("div", { className: "card overflow-x-auto p-0", children: _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Nama" }), _jsx("th", { children: "Satuan" }), _jsx("th", { className: "text-right", children: "Stok" }), _jsx("th", { className: "text-right", children: "Min" }), _jsx("th", { className: "text-right", children: "Harga/Unit" }), _jsx("th", { children: "Status" }), isAdmin && _jsx("th", { className: "text-right", children: "Aksi" })] }) }), _jsx("tbody", { children: items.map((i) => {
                                const low = Number(i.stock) <= Number(i.minStock);
                                return (_jsxs("tr", { children: [_jsx("td", { className: "font-medium text-slate-700", children: i.name }), _jsx("td", { children: i.unit }), _jsx("td", { className: "text-right", children: formatNumber(i.stock, 3) }), _jsx("td", { className: "text-right", children: formatNumber(i.minStock, 3) }), _jsx("td", { className: "text-right", children: formatIDR(i.costPerUnit) }), _jsx("td", { children: low ? (_jsxs("span", { className: "badge-danger", children: [_jsx(AlertTriangle, { className: "h-3 w-3" }), " Menipis"] })) : (_jsx("span", { className: "badge-success", children: "Aman" })) }), isAdmin && (_jsxs("td", { className: "text-right", children: [_jsx("button", { onClick: () => {
                                                        setEditing(i);
                                                        setOpen(true);
                                                    }, className: "btn-ghost p-1", children: _jsx(Pencil, { className: "h-4 w-4" }) }), _jsx("button", { onClick: () => onDelete(i.id), className: "btn-ghost p-1 text-rose-500", children: _jsx(Trash2, { className: "h-4 w-4" }) })] }))] }, i.id));
                            }) })] }) })), _jsx(Modal, { open: open, onClose: () => {
                    setOpen(false);
                    setEditing(null);
                }, title: editing ? 'Edit Bahan Baku' : 'Tambah Bahan Baku', children: _jsxs("form", { onSubmit: onSubmit, className: "space-y-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Nama" }), _jsx("input", { name: "name", className: "input", required: true, defaultValue: editing?.name || '' })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Satuan" }), _jsx("input", { name: "unit", className: "input", required: true, defaultValue: editing?.unit || 'pcs' })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Harga / Unit" }), _jsx("input", { name: "costPerUnit", type: "number", min: "0", step: "1", className: "input", defaultValue: Number(editing?.costPerUnit || 0) })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Stok" }), _jsx("input", { name: "stock", type: "number", min: "0", step: "0.001", className: "input", required: true, defaultValue: Number(editing?.stock || 0) })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Minimum Stok" }), _jsx("input", { name: "minStock", type: "number", min: "0", step: "0.001", className: "input", required: true, defaultValue: Number(editing?.minStock || 0) })] })] }), _jsxs("div", { className: "flex justify-end gap-2 pt-2", children: [_jsx("button", { type: "button", className: "btn-secondary", onClick: () => {
                                        setOpen(false);
                                        setEditing(null);
                                    }, children: "Batal" }), _jsx("button", { type: "submit", className: "btn-primary", children: "Simpan" })] })] }) })] }));
}
