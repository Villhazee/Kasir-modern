# KasirModern

Aplikasi kasir (Point of Sale) sederhana berbasis web dengan tampilan UI modern. Dibangun dengan **React + Vite + TypeScript + Tailwind CSS**.

## Fitur

- Daftar produk dengan kategori (Makanan, Minuman, Snack, Dessert)
- Pencarian produk realtime
- Keranjang belanja: tambah, kurang, hapus, kosongkan
- Validasi stok otomatis
- Kalkulasi subtotal, pajak (PPN 11%), dan total
- Modal pembayaran tunai dengan tombol nominal cepat & uang pas
- Kalkulasi kembalian otomatis
- Struk transaksi dengan nomor transaksi & timestamp
- Cetak struk via `window.print` (CSS print khusus)
- Tampilan responsif (mobile/tablet/desktop)
- Glassmorphism, gradient, animasi halus

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:5173`.

## Build untuk produksi

```bash
npm run build
npm run preview
```

## Struktur

```
src/
├── components/
│   ├── Cart.tsx           # Keranjang belanja
│   ├── Header.tsx         # Top bar
│   ├── Icon.tsx           # SVG icons
│   ├── PaymentModal.tsx   # Modal pembayaran
│   ├── ProductCard.tsx    # Kartu produk
│   └── ReceiptModal.tsx   # Modal struk
├── App.tsx                # Wiring semua komponen
├── data.ts                # Daftar produk dummy
├── types.ts               # Type definitions
├── utils.ts               # Helper format IDR, tanggal, dll
├── index.css              # Tailwind & global styles
└── main.tsx               # Entry point
```

## Catatan

- Data produk masih hardcoded di `src/data.ts`. Untuk pemakaian nyata, hubungkan ke API/database.
- Tarif pajak diatur di konstanta `TAX_RATE` (default 11%).
- Struk dapat dicetak menggunakan dialog print browser (Ctrl/Cmd + P pada modal struk juga bisa).
