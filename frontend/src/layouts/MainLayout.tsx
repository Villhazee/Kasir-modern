import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Boxes,
  ChefHat,
  ShoppingCart,
  Receipt,
  Wallet,
  TrendingUp,
  FileBarChart2,
  CreditCard,
  Users,
  LogOut,
  Menu as MenuIcon,
  X,
  Moon,
  Sun,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; adminOnly?: boolean };

const nav: NavItem[] = [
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

  return (
    <div className={clsx('min-h-screen bg-slate-50', dark && 'dark')}>
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={clsx(
            'fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0',
            open ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-bold text-white">
                K
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-800">Kasir Modern</div>
                <div className="text-[10px] uppercase tracking-wide text-slate-400">POS Kuliner</div>
              </div>
            </div>
            <button
              className="rounded p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="space-y-1 px-3 py-4">
            {items.map((item) => {
              const Icon = item.icon;
              const active = location.pathname.startsWith(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={clsx(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
                    active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
          <div className="border-t border-slate-100 p-4 text-xs text-slate-400">
            v1.0.0 - Kasir Modern
          </div>
        </aside>

        {/* Main */}
        <div className="flex flex-1 flex-col lg:pl-0">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur lg:px-8">
            <button
              className="rounded p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
              onClick={() => setOpen(true)}
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <div className="hidden text-sm font-semibold text-slate-700 lg:block">
              Halo, {user?.name} <span className="text-slate-400">({user?.role})</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={toggleDark} className="btn-ghost p-2" title="Toggle dark mode">
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <button onClick={logout} className="btn-secondary text-sm">
                <LogOut className="h-4 w-4" /> Keluar
              </button>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 lg:px-8">
            <Outlet />
          </main>
        </div>

        {/* Overlay */}
        {open && (
          <div
            className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
