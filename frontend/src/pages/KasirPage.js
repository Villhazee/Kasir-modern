import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Minus, Plus, Search, ShoppingCart, Trash2, Printer } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { menuApi, paymentApi, transactionApi } from '../api/endpoints';
import { asset } from '../api/client';
import { formatIDR } from '../utils/format';
import { Receipt } from '../components/Receipt';
export default function KasirPage() {
    const [menus, setMenus] = useState([]);
    const [categories, setCategories] = useState([]);
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [cart, setCart] = useState([]);
    const [search, setSearch] = useState('');
    const [activeCat, setActiveCat] = useState('all');
    const [loading, setLoading] = useState(true);
    const [openPayment, setOpenPayment] = useState(false);
    const [method, setMethod] = useState('cash');
    const [paidAmount, setPaidAmount] = useState(0);
    const [customer, setCustomer] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [openReceipt, setOpenReceipt] = useState(false);
    const [completedTrx, setCompletedTrx] = useState(null);
    const [openQris, setOpenQris] = useState(false);
    const [pendingTrx, setPendingTrx] = useState(null);
    useEffect(() => {
        Promise.all([menuApi.list({ available: true }), menuApi.categories(), paymentApi.methods()])
            .then(([m, c, p]) => {
            setMenus(m);
            setCategories(c);
            setPaymentMethods(p.filter((x) => x.active));
        })
            .catch((err) => toast.error(err.message))
            .finally(() => setLoading(false));
    }, []);
    const filtered = useMemo(() => {
        return menus.filter((m) => {
            if (activeCat !== 'all' && m.categoryId !== activeCat)
                return false;
            if (search && !m.name.toLowerCase().includes(search.toLowerCase()))
                return false;
            return true;
        });
    }, [menus, activeCat, search]);
    const subtotal = cart.reduce((s, i) => s + Number(i.menu.price) * i.qty, 0);
    const total = subtotal;
    const change = Math.max(0, paidAmount - total);
    const addToCart = (menu) => {
        setCart((c) => {
            const idx = c.findIndex((i) => i.menu.id === menu.id);
            if (idx >= 0)
                return c.map((i, k) => (k === idx ? { ...i, qty: i.qty + 1 } : i));
            return [...c, { menu, qty: 1 }];
        });
    };
    const setQty = (id, qty) => {
        if (qty <= 0)
            setCart((c) => c.filter((i) => i.menu.id !== id));
        else
            setCart((c) => c.map((i) => (i.menu.id === id ? { ...i, qty } : i)));
    };
    const clearCart = () => setCart([]);
    const openCheckout = () => {
        if (cart.length === 0)
            return toast.error('Keranjang kosong');
        setMethod(paymentMethods[0]?.code || 'cash');
        setPaidAmount(total);
        setCustomer('');
        setOpenPayment(true);
    };
    const submit = async () => {
        setSubmitting(true);
        try {
            const res = await transactionApi.create({
                items: cart.map((i) => ({ menuId: i.menu.id, quantity: i.qty, note: i.note || null })),
                paymentMethodCode: method,
                paid: method === 'cash' ? Number(paidAmount) : total,
                customerName: customer || null,
            });
            const trx = res.transaction;
            const pm = paymentMethods.find((p) => p.code === method);
            if (pm?.type === 'cash' || trx.paymentStatus === 'paid') {
                setCompletedTrx(trx);
                setOpenPayment(false);
                setOpenReceipt(true);
                clearCart();
            }
            else {
                setPendingTrx(trx);
                setOpenPayment(false);
                setOpenQris(true);
            }
        }
        catch (err) {
            const msg = err.response?.data?.message;
            toast.error(msg || 'Gagal membuat transaksi');
        }
        finally {
            setSubmitting(false);
        }
    };
    const checkPayment = async () => {
        if (!pendingTrx)
            return;
        try {
            const fresh = await transactionApi.detail(pendingTrx.id);
            if (fresh.paymentStatus === 'paid') {
                toast.success('Pembayaran berhasil');
                setCompletedTrx(fresh);
                setOpenQris(false);
                setOpenReceipt(true);
                clearCart();
                setPendingTrx(null);
            }
            else {
                toast('Pembayaran masih pending', { icon: '⏳' });
            }
        }
        catch (err) {
            toast.error(err.message);
        }
    };
    const forceConfirm = async () => {
        if (!pendingTrx?.payments?.[0])
            return;
        try {
            await paymentApi.confirm(pendingTrx.payments[0].id);
            toast.success('Pembayaran dikonfirmasi');
            const fresh = await transactionApi.detail(pendingTrx.id);
            setCompletedTrx(fresh);
            setOpenQris(false);
            setOpenReceipt(true);
            clearCart();
            setPendingTrx(null);
        }
        catch (err) {
            const msg = err.response?.data?.message;
            toast.error(msg || 'Gagal konfirmasi');
        }
    };
    if (loading)
        return _jsx("div", { className: "text-slate-500", children: "Memuat menu\u2026" });
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "Kasir", description: "Pilih menu lalu checkout untuk membuat transaksi" }), _jsxs("div", { className: "grid gap-6 lg:grid-cols-[1fr_380px]", children: [_jsxs("div", { children: [_jsxs("div", { className: "card mb-4", children: [_jsxs("div", { className: "relative", children: [_jsx(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-slate-400" }), _jsx("input", { placeholder: "Cari menu\u2026", value: search, onChange: (e) => setSearch(e.target.value), className: "input pl-9" })] }), _jsxs("div", { className: "mt-3 flex flex-wrap gap-2", children: [_jsx("button", { onClick: () => setActiveCat('all'), className: `rounded-full px-3 py-1 text-xs font-medium ${activeCat === 'all' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`, children: "Semua" }), categories.map((c) => (_jsx("button", { onClick: () => setActiveCat(c.id), className: `rounded-full px-3 py-1 text-xs font-medium ${activeCat === c.id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`, children: c.name }, c.id)))] })] }), _jsx("div", { className: "grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4", children: filtered.map((m) => (_jsxs("button", { onClick: () => addToCart(m), className: "card text-left transition hover:ring-2 hover:ring-brand-200", children: [_jsx("div", { className: "mb-2 flex h-24 items-center justify-center overflow-hidden rounded-lg bg-slate-100", children: m.imageUrl ? (_jsx("img", { src: asset(m.imageUrl), alt: m.name, className: "h-full w-full object-cover" })) : (_jsx("span", { className: "text-2xl", children: "\uD83C\uDF7D\uFE0F" })) }), _jsx("div", { className: "text-sm font-semibold text-slate-800", children: m.name }), _jsx("div", { className: "text-xs text-slate-500", children: m.category?.name || '-' }), _jsx("div", { className: "mt-1 text-base font-bold text-brand-700", children: formatIDR(m.price) })] }, m.id))) })] }), _jsxs("div", { className: "card flex h-fit flex-col self-start lg:sticky lg:top-20", children: [_jsxs("div", { className: "mb-3 flex items-center justify-between", children: [_jsxs("h2", { className: "flex items-center gap-2 text-sm font-semibold text-slate-700", children: [_jsx(ShoppingCart, { className: "h-4 w-4" }), " Keranjang"] }), cart.length > 0 && (_jsx("button", { onClick: clearCart, className: "text-xs text-rose-500 hover:underline", children: "Kosongkan" }))] }), cart.length === 0 ? (_jsx("p", { className: "rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500", children: "Belum ada item." })) : (_jsx("ul", { className: "max-h-[400px] space-y-2 overflow-y-auto pr-1", children: cart.map((i) => (_jsxs("li", { className: "rounded-lg bg-slate-50 p-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("div", { className: "text-sm font-medium text-slate-700", children: i.menu.name }), _jsx("button", { onClick: () => setQty(i.menu.id, 0), className: "text-rose-400 hover:text-rose-600", children: _jsx(Trash2, { className: "h-4 w-4" }) })] }), _jsxs("div", { className: "mt-1 flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { onClick: () => setQty(i.menu.id, i.qty - 1), className: "rounded border border-slate-200 bg-white p-1 text-slate-500 hover:bg-slate-100", children: _jsx(Minus, { className: "h-3 w-3" }) }), _jsx("span", { className: "w-6 text-center text-sm font-semibold", children: i.qty }), _jsx("button", { onClick: () => setQty(i.menu.id, i.qty + 1), className: "rounded border border-slate-200 bg-white p-1 text-slate-500 hover:bg-slate-100", children: _jsx(Plus, { className: "h-3 w-3" }) })] }), _jsx("div", { className: "text-sm font-semibold text-slate-700", children: formatIDR(Number(i.menu.price) * i.qty) })] })] }, i.menu.id))) })), _jsx("div", { className: "my-4 border-t border-slate-100" }), _jsxs("div", { className: "space-y-1 text-sm", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-slate-500", children: "Subtotal" }), _jsx("span", { children: formatIDR(subtotal) })] }), _jsxs("div", { className: "flex justify-between text-base font-semibold text-slate-800", children: [_jsx("span", { children: "Total" }), _jsx("span", { children: formatIDR(total) })] })] }), _jsx("button", { onClick: openCheckout, disabled: cart.length === 0, className: "btn-primary mt-4 w-full", children: "Checkout" })] })] }), _jsx(Modal, { open: openPayment, onClose: () => setOpenPayment(false), title: "Pembayaran", size: "md", children: _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Nama Pelanggan (opsional)" }), _jsx("input", { className: "input", value: customer, onChange: (e) => setCustomer(e.target.value) })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Metode Pembayaran" }), _jsx("div", { className: "grid grid-cols-2 gap-2", children: paymentMethods.map((p) => (_jsxs("button", { type: "button", onClick: () => setMethod(p.code), className: `rounded-lg border px-3 py-2 text-left text-sm ${method === p.code ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200'}`, children: [_jsx("div", { className: "font-semibold", children: p.name }), _jsx("div", { className: "text-xs uppercase text-slate-500", children: p.type })] }, p.code))) })] }), method === 'cash' && (_jsxs("div", { children: [_jsx("label", { className: "label", children: "Uang Diterima" }), _jsx("input", { type: "number", min: 0, step: 1000, className: "input", value: paidAmount, onChange: (e) => setPaidAmount(Number(e.target.value)) }), _jsx("div", { className: "mt-2 grid grid-cols-4 gap-2", children: [total, 50000, 100000, 200000].map((v, i) => (_jsx("button", { type: "button", onClick: () => setPaidAmount(v), className: "rounded-md bg-slate-100 px-2 py-1 text-xs hover:bg-slate-200", children: formatIDR(v) }, i))) })] })), _jsxs("div", { className: "rounded-lg bg-slate-50 p-3 text-sm", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Total" }), _jsx("strong", { children: formatIDR(total) })] }), method === 'cash' && (_jsxs("div", { className: "flex justify-between text-emerald-700", children: [_jsx("span", { children: "Kembalian" }), _jsx("strong", { children: formatIDR(change) })] }))] }), _jsxs("div", { className: "flex justify-end gap-2 pt-2", children: [_jsx("button", { className: "btn-secondary", onClick: () => setOpenPayment(false), children: "Batal" }), _jsx("button", { className: "btn-primary", onClick: submit, disabled: submitting || (method === 'cash' && paidAmount < total), children: submitting ? 'Memproses…' : 'Bayar' })] })] }) }), _jsx(Modal, { open: openQris, onClose: () => setOpenQris(false), title: "Pembayaran Digital", size: "md", children: pendingTrx && (_jsxs("div", { className: "space-y-3 text-center", children: [_jsxs("p", { className: "text-sm text-slate-600", children: ["Transaksi ", _jsx("strong", { children: pendingTrx.code }), " menunggu pembayaran."] }), pendingTrx.payments?.[0]?.qrisImage ? (_jsx("img", { src: pendingTrx.payments[0].qrisImage, alt: "QRIS", className: "mx-auto h-64 w-64 rounded-lg border border-slate-200" })) : (_jsxs("div", { className: "rounded-lg bg-slate-100 p-6 text-sm text-slate-500", children: ["Menunggu konfirmasi pembayaran via ", pendingTrx.paymentMethodCode?.toUpperCase(), "."] })), _jsx("div", { className: "text-lg font-semibold text-brand-700", children: formatIDR(pendingTrx.total) }), _jsxs("p", { className: "text-xs text-slate-500", children: ["Ref: ", pendingTrx.payments?.[0]?.referenceId] }), _jsxs("div", { className: "flex justify-center gap-2 pt-2", children: [_jsx("button", { className: "btn-secondary", onClick: checkPayment, children: "Cek Status" }), _jsx("button", { className: "btn-primary", onClick: forceConfirm, children: "Sudah Bayar (Konfirmasi)" })] }), _jsx("p", { className: "text-[10px] text-slate-400", children: "Tombol konfirmasi mensimulasikan callback payment gateway untuk keperluan demo." })] })) }), _jsx(Modal, { open: openReceipt, onClose: () => setOpenReceipt(false), title: "Transaksi Berhasil", size: "md", footer: _jsxs(_Fragment, { children: [_jsx("button", { className: "btn-secondary", onClick: () => setOpenReceipt(false), children: "Tutup" }), _jsxs("button", { className: "btn-primary", onClick: () => window.print(), children: [_jsx(Printer, { className: "h-4 w-4" }), " Cetak Struk"] })] }), children: completedTrx && _jsx(Receipt, { trx: completedTrx }) })] }));
}
