import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, UtensilsCrossed, Boxes, ChefHat, ShoppingCart, Receipt, Wallet, TrendingUp, FileBarChart2, CreditCard, Users, LogOut, Menu as MenuIcon, X, Moon, Sun, } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';
const nav = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/kasir', label: 'Kasir', icon: ShoppingCart },
    { to: '/transactions', label: 'Transaksi', icon: Receipt },
    { to: '/menus', label: 'Menu', icon: UtensilsCrossed },
    { to: '/ingredients', label: 'Bahan Baku', icon: Boxes },
    { to: '/recipes', label: 'Resep', icon: ChefHat, adminOnly: true },
    { to: '/expenses', label: 'Pengeluaran', icon: Wallet },
    { to: '/cashflow', label: 'Arus Kas', icon: TrendingUp },
    { to: '/reports', label: 'Laporan', icon: FileBarChart2 },
    { to: '/payments', label: 'Pembayaran', icon: CreditCard },
    { to: '/users', label: 'Pengguna', icon: Users, adminOnly: true },
];
export default function MainLayout() {
    const { user, logout, isAdmin } = useAuth();
    const [open, setOpen] = useState(false);
    const [dark, setDark] = useState(false);
    const location = useLocation();
    const items = nav.filter((n) => !n.adminOnly || isAdmin);
    const toggleDark = () => {
        setDark((d) => {
            const next = !d;
            document.documentElement.classList.toggle('dark', next);
            return next;
        });
    };
    return (_jsx("div", { className: clsx('min-h-screen bg-slate-50', dark && 'dark'), children: _jsxs("div", { className: "flex min-h-screen", children: [_jsxs("aside", { className: clsx('fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0', open ? 'translate-x-0' : '-translate-x-full'), children: [_jsxs("div", { className: "flex h-16 items-center justify-between border-b border-slate-100 px-5", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-bold text-white", children: "K" }), _jsxs("div", { children: [_jsx("div", { className: "text-sm font-semibold text-slate-800", children: "Kasir Modern" }), _jsx("div", { className: "text-[10px] uppercase tracking-wide text-slate-400", children: "POS Kuliner" })] })] }), _jsx("button", { className: "rounded p-1 text-slate-500 hover:bg-slate-100 lg:hidden", onClick: () => setOpen(false), children: _jsx(X, { className: "h-5 w-5" }) })] }), _jsx("nav", { className: "space-y-1 px-3 py-4", children: items.map((item) => {
                                const Icon = item.icon;
                                const active = location.pathname.startsWith(item.to);
                                return (_jsxs(NavLink, { to: item.to, onClick: () => setOpen(false), className: clsx('flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition', active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'), children: [_jsx(Icon, { className: "h-4 w-4" }), item.label] }, item.to));
                            }) }), _jsx("div", { className: "border-t border-slate-100 p-4 text-xs text-slate-400", children: "v1.0.0 - Kasir Modern" })] }), _jsxs("div", { className: "flex flex-1 flex-col lg:pl-0", children: [_jsxs("header", { className: "sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur lg:px-8", children: [_jsx("button", { className: "rounded p-2 text-slate-500 hover:bg-slate-100 lg:hidden", onClick: () => setOpen(true), children: _jsx(MenuIcon, { className: "h-5 w-5" }) }), _jsxs("div", { className: "hidden text-sm font-semibold text-slate-700 lg:block", children: ["Halo, ", user?.name, " ", _jsxs("span", { className: "text-slate-400", children: ["(", user?.role, ")"] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { onClick: toggleDark, className: "btn-ghost p-2", title: "Toggle dark mode", children: dark ? _jsx(Sun, { className: "h-4 w-4" }) : _jsx(Moon, { className: "h-4 w-4" }) }), _jsxs("button", { onClick: logout, className: "btn-secondary text-sm", children: [_jsx(LogOut, { className: "h-4 w-4" }), " Keluar"] })] })] }), _jsx("main", { className: "flex-1 px-4 py-6 lg:px-8", children: _jsx(Outlet, {}) })] }), open && (_jsx("div", { className: "fixed inset-0 z-30 bg-slate-900/30 lg:hidden", onClick: () => setOpen(false) }))] }) }));
}
