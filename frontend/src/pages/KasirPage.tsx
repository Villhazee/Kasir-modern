import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Minus, Plus, Search, ShoppingCart, Trash2, Printer } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { menuApi, paymentApi, transactionApi } from '../api/endpoints';
import type { Menu, MenuCategory, PaymentMethod, TransactionData } from '../types';
import { asset } from '../api/client';
import { formatIDR } from '../utils/format';
import { Receipt } from '../components/Receipt';

interface CartItem {
  menu: Menu;
  qty: number;
  note?: string;
}

export default function KasirPage() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState<number | 'all'>('all');
  const [loading, setLoading] = useState(true);

  const [openPayment, setOpenPayment] = useState(false);
  const [method, setMethod] = useState<string>('cash');
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [customer, setCustomer] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [openReceipt, setOpenReceipt] = useState(false);
  const [completedTrx, setCompletedTrx] = useState<TransactionData | null>(null);

  const [openQris, setOpenQris] = useState(false);
  const [pendingTrx, setPendingTrx] = useState<TransactionData | null>(null);

  useEffect(() => {
    Promise.all([menuApi.list({ available: true }), menuApi.categories(), paymentApi.methods()])
      .then(([m, c, p]) => {
        setMenus(m);
        setCategories(c);
        setPaymentMethods(p.filter((x) => x.active));
      })
      .catch((err) => toast.error((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return menus.filter((m) => {
      if (activeCat !== 'all' && m.categoryId !== activeCat) return false;
      if (search && !m.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [menus, activeCat, search]);

  const subtotal = cart.reduce((s, i) => s + Number(i.menu.price) * i.qty, 0);
  const total = subtotal;
  const change = Math.max(0, paidAmount - total);

  const addToCart = (menu: Menu) => {
    setCart((c) => {
      const idx = c.findIndex((i) => i.menu.id === menu.id);
      if (idx >= 0) return c.map((i, k) => (k === idx ? { ...i, qty: i.qty + 1 } : i));
      return [...c, { menu, qty: 1 }];
    });
  };

  const setQty = (id: number, qty: number) => {
    if (qty <= 0) setCart((c) => c.filter((i) => i.menu.id !== id));
    else setCart((c) => c.map((i) => (i.menu.id === id ? { ...i, qty } : i)));
  };

  const clearCart = () => setCart([]);

  const openCheckout = () => {
    if (cart.length === 0) return toast.error('Keranjang kosong');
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
      } else {
        setPendingTrx(trx);
        setOpenPayment(false);
        setOpenQris(true);
      }
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(msg || 'Gagal membuat transaksi');
    } finally {
      setSubmitting(false);
    }
  };

  const checkPayment = async () => {
    if (!pendingTrx) return;
    try {
      const fresh = await transactionApi.detail(pendingTrx.id);
      if (fresh.paymentStatus === 'paid') {
        toast.success('Pembayaran berhasil');
        setCompletedTrx(fresh);
        setOpenQris(false);
        setOpenReceipt(true);
        clearCart();
        setPendingTrx(null);
      } else {
        toast('Pembayaran masih pending', { icon: '⏳' });
      }
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const forceConfirm = async () => {
    if (!pendingTrx?.payments?.[0]) return;
    try {
      await paymentApi.confirm(pendingTrx.payments[0].id);
      toast.success('Pembayaran dikonfirmasi');
      const fresh = await transactionApi.detail(pendingTrx.id);
      setCompletedTrx(fresh);
      setOpenQris(false);
      setOpenReceipt(true);
      clearCart();
      setPendingTrx(null);
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(msg || 'Gagal konfirmasi');
    }
  };

  if (loading) return <div className="text-slate-500">Memuat menu…</div>;

  return (
    <div className="space-y-6">
      <PageHeader title="Kasir" description="Pilih menu lalu checkout untuk membuat transaksi" />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="card mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                placeholder="Cari menu…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pl-9"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => setActiveCat('all')}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  activeCat === 'all' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                Semua
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCat(c.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    activeCat === c.id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {filtered.map((m) => (
              <button
                key={m.id}
                onClick={() => addToCart(m)}
                className="card text-left transition hover:ring-2 hover:ring-brand-200"
              >
                <div className="mb-2 flex h-24 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                  {m.imageUrl ? (
                    <img src={asset(m.imageUrl)} alt={m.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-2xl">🍽️</span>
                  )}
                </div>
                <div className="text-sm font-semibold text-slate-800">{m.name}</div>
                <div className="text-xs text-slate-500">{m.category?.name || '-'}</div>
                <div className="mt-1 text-base font-bold text-brand-700">{formatIDR(m.price)}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="card flex h-fit flex-col self-start lg:sticky lg:top-20">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <ShoppingCart className="h-4 w-4" /> Keranjang
            </h2>
            {cart.length > 0 && (
              <button onClick={clearCart} className="text-xs text-rose-500 hover:underline">
                Kosongkan
              </button>
            )}
          </div>
          {cart.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
              Belum ada item.
            </p>
          ) : (
            <ul className="max-h-[400px] space-y-2 overflow-y-auto pr-1">
              {cart.map((i) => (
                <li key={i.menu.id} className="rounded-lg bg-slate-50 p-3">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-slate-700">{i.menu.name}</div>
                    <button onClick={() => setQty(i.menu.id, 0)} className="text-rose-400 hover:text-rose-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setQty(i.menu.id, i.qty - 1)}
                        className="rounded border border-slate-200 bg-white p-1 text-slate-500 hover:bg-slate-100"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{i.qty}</span>
                      <button
                        onClick={() => setQty(i.menu.id, i.qty + 1)}
                        className="rounded border border-slate-200 bg-white p-1 text-slate-500 hover:bg-slate-100"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="text-sm font-semibold text-slate-700">
                      {formatIDR(Number(i.menu.price) * i.qty)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="my-4 border-t border-slate-100" />
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal</span>
              <span>{formatIDR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold text-slate-800">
              <span>Total</span>
              <span>{formatIDR(total)}</span>
            </div>
          </div>
          <button onClick={openCheckout} disabled={cart.length === 0} className="btn-primary mt-4 w-full">
            Checkout
          </button>
        </div>
      </div>

      {/* Payment modal */}
      <Modal open={openPayment} onClose={() => setOpenPayment(false)} title="Pembayaran" size="md">
        <div className="space-y-3">
          <div>
            <label className="label">Nama Pelanggan (opsional)</label>
            <input className="input" value={customer} onChange={(e) => setCustomer(e.target.value)} />
          </div>
          <div>
            <label className="label">Metode Pembayaran</label>
            <div className="grid grid-cols-2 gap-2">
              {paymentMethods.map((p) => (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => setMethod(p.code)}
                  className={`rounded-lg border px-3 py-2 text-left text-sm ${
                    method === p.code ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200'
                  }`}
                >
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-xs uppercase text-slate-500">{p.type}</div>
                </button>
              ))}
            </div>
          </div>
          {method === 'cash' && (
            <div>
              <label className="label">Uang Diterima</label>
              <input
                type="number"
                min={0}
                step={1000}
                className="input"
                value={paidAmount}
                onChange={(e) => setPaidAmount(Number(e.target.value))}
              />
              <div className="mt-2 grid grid-cols-4 gap-2">
                {[total, 50000, 100000, 200000].map((v, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPaidAmount(v)}
                    className="rounded-md bg-slate-100 px-2 py-1 text-xs hover:bg-slate-200"
                  >
                    {formatIDR(v)}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="rounded-lg bg-slate-50 p-3 text-sm">
            <div className="flex justify-between">
              <span>Total</span>
              <strong>{formatIDR(total)}</strong>
            </div>
            {method === 'cash' && (
              <div className="flex justify-between text-emerald-700">
                <span>Kembalian</span>
                <strong>{formatIDR(change)}</strong>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn-secondary" onClick={() => setOpenPayment(false)}>
              Batal
            </button>
            <button
              className="btn-primary"
              onClick={submit}
              disabled={submitting || (method === 'cash' && paidAmount < total)}
            >
              {submitting ? 'Memproses…' : 'Bayar'}
            </button>
          </div>
        </div>
      </Modal>

      {/* QRIS modal */}
      <Modal open={openQris} onClose={() => setOpenQris(false)} title="Pembayaran Digital" size="md">
        {pendingTrx && (
          <div className="space-y-3 text-center">
            <p className="text-sm text-slate-600">
              Transaksi <strong>{pendingTrx.code}</strong> menunggu pembayaran.
            </p>
            {pendingTrx.payments?.[0]?.qrisImage ? (
              <img
                src={pendingTrx.payments[0].qrisImage}
                alt="QRIS"
                className="mx-auto h-64 w-64 rounded-lg border border-slate-200"
              />
            ) : (
              <div className="rounded-lg bg-slate-100 p-6 text-sm text-slate-500">
                Menunggu konfirmasi pembayaran via {pendingTrx.paymentMethodCode?.toUpperCase()}.
              </div>
            )}
            <div className="text-lg font-semibold text-brand-700">{formatIDR(pendingTrx.total)}</div>
            <p className="text-xs text-slate-500">
              Ref: {pendingTrx.payments?.[0]?.referenceId}
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <button className="btn-secondary" onClick={checkPayment}>
                Cek Status
              </button>
              <button className="btn-primary" onClick={forceConfirm}>
                Sudah Bayar (Konfirmasi)
              </button>
            </div>
            <p className="text-[10px] text-slate-400">
              Tombol konfirmasi mensimulasikan callback payment gateway untuk keperluan demo.
            </p>
          </div>
        )}
      </Modal>

      {/* Receipt modal */}
      <Modal
        open={openReceipt}
        onClose={() => setOpenReceipt(false)}
        title="Transaksi Berhasil"
        size="md"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setOpenReceipt(false)}>
              Tutup
            </button>
            <button className="btn-primary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Cetak Struk
            </button>
          </>
        }
      >
        {completedTrx && <Receipt trx={completedTrx} />}
      </Modal>
    </div>
  );
}
