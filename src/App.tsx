import { useMemo, useState } from "react";
import Header from "./components/Header";
import ProductCard from "./components/ProductCard";
import Cart from "./components/Cart";
import PaymentModal from "./components/PaymentModal";
import ReceiptModal from "./components/ReceiptModal";
import { PRODUCTS, TAX_RATE } from "./data";
import type { CartItem, Category, Product, Receipt } from "./types";
import { generateId } from "./utils";
import { SearchIcon } from "./components/Icon";

const CATEGORIES: Category[] = ["Semua", "Makanan", "Minuman", "Snack", "Dessert"];

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [category, setCategory] = useState<Category>("Semua");
  const [query, setQuery] = useState("");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const filtered = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const matchCat = category === "Semua" || p.category === category;
      const matchQuery =
        !query.trim() ||
        p.name.toLowerCase().includes(query.toLowerCase().trim());
      return matchCat && matchQuery;
    });
  }, [category, query]);

  const cartQtyMap = useMemo(() => {
    const m: Record<string, number> = {};
    for (const item of cart) m[item.product.id] = item.qty;
    return m;
  }, [cart]);

  const addToCart = (p: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === p.id);
      if (existing) {
        if (existing.qty >= p.stock) return prev;
        return prev.map((i) =>
          i.product.id === p.id ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      return [...prev, { product: p, qty: 1 }];
    });
  };

  const inc = (id: string) =>
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === id && i.qty < i.product.stock
          ? { ...i, qty: i.qty + 1 }
          : i,
      ),
    );

  const dec = (id: string) =>
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === id ? { ...i, qty: i.qty - 1 } : i,
        )
        .filter((i) => i.qty > 0),
    );

  const remove = (id: string) =>
    setCart((prev) => prev.filter((i) => i.product.id !== id));

  const clear = () => setCart([]);

  const handleConfirmPayment = (paid: number) => {
    const subtotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;
    const r: Receipt = {
      id: generateId(),
      date: new Date(),
      items: cart,
      subtotal,
      tax,
      total,
      paid,
      change: paid - total,
      cashier: "Admin",
    };
    setReceipt(r);
    setPaymentOpen(false);
    setCart([]);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="no-print flex-1 max-w-[1400px] w-full mx-auto px-4 lg:px-8 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-5 h-full">
          {/* Left: products */}
          <section className="card p-5 flex flex-col min-h-[70vh]">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
              <div className="flex-1 relative">
                <SearchIcon
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari produk..."
                  className="input pl-10"
                />
              </div>
              <div className="text-sm text-slate-500 sm:text-right">
                <span className="font-bold text-slate-800">{filtered.length}</span>{" "}
                produk
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto scroll-thin pb-2 -mx-1 px-1 mb-3">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`chip whitespace-nowrap ${
                    category === c ? "chip-active" : "chip-idle"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto scroll-thin -mx-1 px-1">
              {filtered.length === 0 ? (
                <div className="h-full grid place-items-center py-16 text-center">
                  <div>
                    <div className="mx-auto w-14 h-14 rounded-2xl bg-slate-100 grid place-items-center text-slate-400">
                      <SearchIcon size={22} />
                    </div>
                    <p className="mt-3 font-semibold text-slate-700">
                      Produk tidak ditemukan
                    </p>
                    <p className="text-sm text-slate-500">
                      Coba ubah kata kunci atau pilih kategori lain.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                  {filtered.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      onAdd={addToCart}
                      inCartQty={cartQtyMap[p.id] ?? 0}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Right: cart */}
          <div className="lg:sticky lg:top-[80px] lg:self-start lg:h-[calc(100vh-100px)]">
            <Cart
              items={cart}
              onInc={inc}
              onDec={dec}
              onRemove={remove}
              onClear={clear}
              onCheckout={() => setPaymentOpen(true)}
            />
          </div>
        </div>
      </main>

      <PaymentModal
        key={paymentOpen ? "open" : "closed"}
        open={paymentOpen}
        items={cart}
        onClose={() => setPaymentOpen(false)}
        onConfirm={handleConfirmPayment}
      />
      <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />

      <footer className="no-print py-4 text-center text-xs text-slate-500">
        Built with React + Vite + Tailwind CSS · KasirModern
      </footer>
    </div>
  );
}
