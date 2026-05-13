import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { userApi } from '../api/endpoints';
export default function UsersPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const reload = async () => {
        setLoading(true);
        try {
            setItems(await userApi.list());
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
        const password = String(fd.get('password') || '');
        const payload = {
            name: String(fd.get('name')),
            role: fd.get('role'),
            active: fd.get('active') === 'true',
        };
        try {
            if (editing) {
                if (password)
                    payload.password = password;
                await userApi.update(editing.id, payload);
            }
            else {
                payload.username = String(fd.get('username'));
                payload.password = password;
                await userApi.create(payload);
            }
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
        if (!confirm('Hapus user?'))
            return;
        await userApi.remove(id);
        toast.success('Dihapus');
        reload();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "Manajemen Pengguna", description: "Kelola user admin & kasir", actions: _jsxs("button", { className: "btn-primary", onClick: () => {
                        setEditing(null);
                        setOpen(true);
                    }, children: [_jsx(Plus, { className: "h-4 w-4" }), " Tambah Pengguna"] }) }), loading ? (_jsx("div", { className: "text-slate-500", children: "Memuat\u2026" })) : (_jsx("div", { className: "card overflow-x-auto p-0", children: _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Username" }), _jsx("th", { children: "Nama" }), _jsx("th", { children: "Role" }), _jsx("th", { children: "Status" }), _jsx("th", { className: "text-right", children: "Aksi" })] }) }), _jsx("tbody", { children: items.map((u) => (_jsxs("tr", { children: [_jsx("td", { className: "font-mono text-xs", children: u.username }), _jsx("td", { children: u.name }), _jsx("td", { children: _jsx("span", { className: u.role === 'admin' ? 'badge-info' : 'badge-neutral', children: u.role }) }), _jsx("td", { children: u.active ? (_jsx("span", { className: "badge-success", children: "Aktif" })) : (_jsx("span", { className: "badge-danger", children: "Nonaktif" })) }), _jsxs("td", { className: "text-right", children: [_jsx("button", { onClick: () => {
                                                    setEditing(u);
                                                    setOpen(true);
                                                }, className: "btn-ghost p-1", children: _jsx(Pencil, { className: "h-4 w-4" }) }), _jsx("button", { onClick: () => onDelete(u.id), className: "btn-ghost p-1 text-rose-500", children: _jsx(Trash2, { className: "h-4 w-4" }) })] })] }, u.id))) })] }) })), _jsx(Modal, { open: open, onClose: () => {
                    setOpen(false);
                    setEditing(null);
                }, title: editing ? 'Edit Pengguna' : 'Tambah Pengguna', children: _jsxs("form", { onSubmit: onSubmit, className: "space-y-3", children: [!editing && (_jsxs("div", { children: [_jsx("label", { className: "label", children: "Username" }), _jsx("input", { name: "username", className: "input", required: true })] })), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Nama" }), _jsx("input", { name: "name", className: "input", required: true, defaultValue: editing?.name || '' })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Role" }), _jsxs("select", { name: "role", className: "input", defaultValue: editing?.role || 'kasir', children: [_jsx("option", { value: "admin", children: "Admin" }), _jsx("option", { value: "kasir", children: "Kasir" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Status" }), _jsxs("select", { name: "active", className: "input", defaultValue: String(editing?.active ?? true), children: [_jsx("option", { value: "true", children: "Aktif" }), _jsx("option", { value: "false", children: "Nonaktif" })] })] })] }), _jsxs("div", { children: [_jsxs("label", { className: "label", children: ["Password ", editing && _jsx("span", { className: "text-slate-400", children: "(kosongkan jika tidak diubah)" })] }), _jsx("input", { name: "password", type: "password", className: "input", ...(editing ? {} : { required: true }) })] }), _jsxs("div", { className: "flex justify-end gap-2 pt-2", children: [_jsx("button", { type: "button", className: "btn-secondary", onClick: () => {
                                        setOpen(false);
                                        setEditing(null);
                                    }, children: "Batal" }), _jsx("button", { type: "submit", className: "btn-primary", children: "Simpan" })] })] }) })] }));
}
