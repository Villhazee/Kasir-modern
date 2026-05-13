import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { menuApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { asset } from '../api/client';
import { formatIDR } from '../utils/format';
export default function MenuPage() {
    const { isAdmin } = useAuth();
    const [menus, setMenus] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);
    const [open, setOpen] = useState(false);
    const [openCategory, setOpenCategory] = useState(false);
    const reload = async () => {
        setLoading(true);
        try {
            const [m, c] = await Promise.all([menuApi.list(), menuApi.categories()]);
            setMenus(m);
            setCategories(c);
        }
        catch (err) {
            toast.error(err.message);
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
        const form = new FormData(e.currentTarget);
        if (!form.get('image'))
            form.delete('image');
        try {
            if (editing)
                await menuApi.update(editing.id, form);
            else
                await menuApi.create(form);
            toast.success(editing ? 'Menu diperbarui' : 'Menu ditambahkan');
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
        if (!confirm('Hapus menu ini?'))
            return;
        await menuApi.remove(id);
        toast.success('Menu dihapus');
        reload();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "Manajemen Menu", description: "Kelola daftar menu dan kategori", actions: isAdmin && (_jsxs(_Fragment, { children: [_jsx("button", { className: "btn-secondary", onClick: () => setOpenCategory(true), children: "Kategori" }), _jsxs("button", { className: "btn-primary", onClick: () => {
                                setEditing(null);
                                setOpen(true);
                            }, children: [_jsx(Plus, { className: "h-4 w-4" }), " Tambah Menu"] })] })) }), loading ? (_jsx("div", { className: "text-slate-500", children: "Memuat\u2026" })) : menus.length === 0 ? (_jsx(EmptyState, { title: "Belum ada menu", description: "Tambahkan menu pertama Anda." })) : (_jsx("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4", children: menus.map((m) => (_jsxs("div", { className: "card flex flex-col", children: [_jsx("div", { className: "mb-3 flex h-32 items-center justify-center overflow-hidden rounded-lg bg-slate-100", children: m.imageUrl ? (_jsx("img", { src: asset(m.imageUrl), alt: m.name, className: "h-full w-full object-cover" })) : (_jsx("span", { className: "text-3xl", children: "\uD83C\uDF7D\uFE0F" })) }), _jsxs("div", { className: "flex-1", children: [_jsxs("div", { className: "flex items-start justify-between gap-2", children: [_jsx("h3", { className: "text-sm font-semibold text-slate-800", children: m.name }), m.available ? _jsx("span", { className: "badge-success", children: "Tersedia" }) : _jsx("span", { className: "badge-neutral", children: "Off" })] }), _jsx("div", { className: "text-xs text-slate-500", children: m.category?.name || 'Tanpa kategori' }), _jsx("div", { className: "mt-2 text-base font-semibold text-brand-700", children: formatIDR(m.price) })] }), isAdmin && (_jsxs("div", { className: "mt-3 flex gap-2", children: [_jsxs("button", { onClick: () => {
                                        setEditing(m);
                                        setOpen(true);
                                    }, className: "btn-secondary flex-1 py-1.5 text-xs", children: [_jsx(Pencil, { className: "h-3 w-3" }), " Edit"] }), _jsx("button", { onClick: () => onDelete(m.id), className: "btn-danger py-1.5 text-xs", children: _jsx(Trash2, { className: "h-3 w-3" }) })] }))] }, m.id))) })), _jsx(Modal, { open: open, onClose: () => {
                    setOpen(false);
                    setEditing(null);
                }, title: editing ? 'Edit Menu' : 'Tambah Menu', size: "lg", children: _jsxs("form", { onSubmit: onSubmit, className: "space-y-3", children: [_jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Nama" }), _jsx("input", { name: "name", defaultValue: editing?.name || '', className: "input", required: true })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Kategori" }), _jsxs("select", { name: "categoryId", defaultValue: editing?.categoryId || '', className: "input", children: [_jsx("option", { value: "", children: "- Pilih -" }), categories.map((c) => (_jsx("option", { value: c.id, children: c.name }, c.id)))] })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Harga Jual" }), _jsx("input", { name: "price", type: "number", min: "0", step: "100", defaultValue: editing?.price || '', className: "input", required: true })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "HPP" }), _jsx("input", { name: "cost", type: "number", min: "0", step: "100", defaultValue: editing?.cost || 0, className: "input" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Deskripsi" }), _jsx("textarea", { name: "description", defaultValue: editing?.description || '', className: "input", rows: 2 })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Gambar (opsional)" }), _jsx("input", { name: "image", type: "file", accept: "image/*", className: "input" })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("input", { type: "checkbox", name: "available", value: "true", defaultChecked: editing ? editing.available : true, id: "available" }), _jsx("label", { htmlFor: "available", className: "text-sm text-slate-600", children: "Tersedia untuk dijual" })] }), _jsxs("div", { className: "flex justify-end gap-2 pt-2", children: [_jsx("button", { type: "button", className: "btn-secondary", onClick: () => {
                                        setOpen(false);
                                        setEditing(null);
                                    }, children: "Batal" }), _jsx("button", { type: "submit", className: "btn-primary", children: "Simpan" })] })] }) }), _jsx(CategoryModal, { open: openCategory, onClose: () => setOpenCategory(false), categories: categories, onChange: reload })] }));
}
function CategoryModal({ open, onClose, categories, onChange, }) {
    const [name, setName] = useState('');
    const add = async (e) => {
        e.preventDefault();
        await menuApi.createCategory({ name });
        toast.success('Kategori ditambah');
        setName('');
        onChange();
    };
    const remove = async (id) => {
        if (!confirm('Hapus kategori?'))
            return;
        await menuApi.removeCategory(id);
        toast.success('Kategori dihapus');
        onChange();
    };
    return (_jsxs(Modal, { open: open, onClose: onClose, title: "Kategori Menu", size: "md", children: [_jsxs("form", { onSubmit: add, className: "mb-4 flex gap-2", children: [_jsx("input", { className: "input", placeholder: "Nama kategori baru", value: name, onChange: (e) => setName(e.target.value), required: true }), _jsx("button", { type: "submit", className: "btn-primary", children: "Tambah" })] }), _jsx("ul", { className: "space-y-2", children: categories.map((c) => (_jsxs("li", { className: "flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm", children: [_jsx("span", { children: c.name }), _jsx("button", { onClick: () => remove(c.id), className: "btn-ghost p-1 text-rose-500", children: _jsx(Trash2, { className: "h-4 w-4" }) })] }, c.id))) })] }));
}
