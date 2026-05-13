# Kasir Modern

Aplikasi POS (Point of Sale) modern berbasis web untuk usaha kuliner kecil
(warung makan, cafe, kedai). Dibangun dengan **React + Tailwind CSS** di frontend
dan **Node.js + Express + MySQL** di backend.

UI clean, responsive, mendukung dark mode opsional, sidebar modern, dashboard
ringkas, dan flow kasir yang cepat.

---

## Fitur Utama

- **Authentication & Role** — JWT, login admin/kasir, manajemen pengguna.
- **Dashboard** — total penjualan, pemasukan, pengeluaran, laba hari ini, menu
  terlaris, peringatan stok menipis, grafik penjualan 7 hari, breakdown
  pembayaran.
- **Manajemen Menu** — CRUD menu + upload gambar, kategori, status tersedia.
- **Manajemen Bahan Baku** — CRUD bahan baku, satuan, stok, minimum stok,
  notifikasi stok menipis.
- **Resep / Komposisi Menu** — atur bahan baku per menu; stok otomatis berkurang
  saat transaksi.
- **Kasir / Transaksi** — pilih menu, ubah qty, hitung subtotal & total, bayar,
  hitung kembalian, cetak struk, riwayat transaksi.
- **Pengeluaran** — catat pengeluaran beserta kategori, otomatis masuk arus kas.
- **Arus Kas (Cash Flow)** — daftar pemasukan & pengeluaran terurut tanggal,
  saldo berjalan.
- **Laporan** — penjualan, pengeluaran, stok, laba rugi
  (`Laba Bersih = Total Pemasukan - Total Pengeluaran`).
- **Pembayaran Digital** — Cash, QRIS (QR Code auto-generate), E-Wallet (GoPay,
  OVO, DANA, ShopeePay). Struktur siap diintegrasikan dengan **Midtrans /
  Xendit / Duitku** lewat webhook callback.

---

## Struktur Project

```
Kasir-modern/
├── backend/                # Express + Sequelize + MySQL
│   ├── src/
│   │   ├── config/         # env loader + sequelize instance
│   │   ├── models/         # Sequelize models (User, Menu, …)
│   │   ├── controllers/    # endpoint handler
│   │   ├── routes/         # Express routers
│   │   ├── middleware/     # auth, role, error, upload
│   │   ├── services/       # business logic (transaksi, stok, pembayaran, laporan)
│   │   ├── validators/     # Zod schemas
│   │   ├── utils/          # helper (JWT, kode transaksi)
│   │   ├── scripts/        # db:sync, db:reset, db:seed
│   │   └── server.js       # entrypoint
│   ├── sql/schema.sql      # raw MySQL schema (referensi)
│   ├── uploads/            # gambar menu (multer)
│   ├── eslint.config.js
│   ├── package.json
│   └── .env.example
├── frontend/               # React + Vite + TypeScript + Tailwind
│   ├── src/
│   │   ├── api/            # axios client + endpoints
│   │   ├── components/     # komponen reusable
│   │   ├── context/        # AuthContext
│   │   ├── layouts/        # MainLayout (sidebar + topbar)
│   │   ├── pages/          # halaman: Dashboard, Kasir, Menu, …
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # formatter, helpers
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── eslint.config.js
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
├── .gitignore
└── README.md
```

---

## Tech Stack

| Lapisan      | Teknologi                                                  |
|--------------|------------------------------------------------------------|
| Frontend     | React 18, TypeScript, Vite, Tailwind CSS, React Router, Recharts, axios, lucide-react |
| Backend      | Node.js 18+, Express, Sequelize, MySQL/MariaDB             |
| Auth         | JWT (jsonwebtoken + bcryptjs)                              |
| File upload  | multer (gambar menu)                                       |
| Validasi     | Zod                                                        |
| Pembayaran   | qrcode (QRIS), arsitektur webhook untuk Midtrans/Xendit    |
| Lint         | ESLint v9 (flat config)                                    |

---

## Setup & Menjalankan

### 1) Prasyarat

- Node.js **18+** dan npm
- MySQL **5.7/8.0** atau MariaDB **10.3+**

### 2) Database

Buat database MySQL (skema akan dibuat otomatis oleh Sequelize):

```sql
CREATE DATABASE kasir_modern CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

> Alternatif: import skema mentah dari `backend/sql/schema.sql` (opsional —
> aplikasi akan auto-sync via Sequelize jika tabel belum ada).

### 3) Backend

```bash
cd backend
cp .env.example .env
# edit .env sesuai kredensial MySQL Anda
npm install
npm run db:seed   # buat tabel + data contoh (admin, kasir, menu, bahan, dll)
npm run dev       # jalankan API di http://localhost:4000
```

Default akun setelah seed:

| Role  | Username | Password   |
|-------|----------|------------|
| Admin | `admin`  | `admin123` |
| Kasir | `kasir`  | `kasir123` |

Script lain:

- `npm start` — produksi
- `npm run db:sync` — sync schema tanpa menghapus data
- `npm run db:reset` — DROP + CREATE semua tabel (tanpa data)
- `npm run lint` / `npm run lint:fix`

### 4) Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev       # http://localhost:5173
```

Buka `http://localhost:5173`, login pakai akun default.

Script lain:

- `npm run build` — build produksi
- `npm run preview` — preview build
- `npm run lint` / `npm run typecheck`

> Dev server Vite sudah otomatis mem-proxy `/api` dan `/uploads` ke
> `http://localhost:4000`. Untuk environment terpisah set `VITE_API_URL` di
> `frontend/.env`.

---

## File `.env` Backend

```ini
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=kasir_modern
DB_DIALECT=mysql           # mysql | sqlite (sqlite hanya untuk dev cepat)

JWT_SECRET=ganti-dengan-secret-yang-panjang
JWT_EXPIRES_IN=12h

UPLOAD_DIR=./uploads
PUBLIC_BASE_URL=http://localhost:4000

PAYMENT_PROVIDER=mock      # mock | midtrans | xendit | duitku
PAYMENT_SERVER_KEY=
PAYMENT_CLIENT_KEY=
PAYMENT_WEBHOOK_SECRET=local-dev-secret
QRIS_MERCHANT_NAME=Kasir Modern
QRIS_MERCHANT_CITY=Jakarta
```

## File `.env` Frontend

```ini
VITE_API_URL=http://localhost:4000
```

---

## Database Schema (ringkas)

Tabel utama dan relasinya:

- `users` — admin/kasir
- `menu_categories` ← `menus` (FK `categoryId`)
- `ingredients`
- `menu_recipes` (junction) — `menus.id` × `ingredients.id` + `quantity`
- `transactions` ← `transaction_details` (FK `transactionId` → `menus.id`)
- `transactions.userId` → `users.id` (kasir)
- `expense_categories` ← `expenses`
- `expenses.userId` → `users.id`
- `payment_methods` ← `payments` ← `transactions`
- `cashflow` — pemasukan/pengeluaran (referensi `transactionId` atau `expenseId`)

Lihat detail di [`backend/sql/schema.sql`](backend/sql/schema.sql).

---

## API Endpoint (ringkas)

Semua endpoint berada di prefix `/api` dan butuh `Authorization: Bearer <token>`
kecuali `POST /api/auth/login` dan `POST /api/payments/webhook`.

### Auth
- `POST /api/auth/login` — body `{ username, password }` → `{ token, user }`
- `GET /api/auth/me`
- `POST /api/auth/register` (admin only)

### Users (admin)
- `GET /api/users`
- `POST /api/users`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`

### Menu
- `GET /api/menus?categoryId=&available=`
- `GET /api/menus/:id`
- `POST /api/menus` (multipart: `name, price, …, image`)
- `PUT /api/menus/:id`
- `DELETE /api/menus/:id`
- `GET /api/menus/categories`
- `POST /api/menus/categories`
- `PUT /api/menus/categories/:id`
- `DELETE /api/menus/categories/:id`
- `GET /api/menus/:id/recipe`
- `PUT /api/menus/:id/recipe` — body `{ items: [{ ingredientId, quantity }, ...] }`

### Ingredients
- `GET /api/ingredients`
- `GET /api/ingredients/low-stock`
- `POST /api/ingredients`
- `PUT /api/ingredients/:id`
- `PATCH /api/ingredients/:id/stock` — `{ delta, reason? }`
- `DELETE /api/ingredients/:id`

### Transactions
- `GET /api/transactions?from=&to=&status=&limit=`
- `POST /api/transactions` — body:
  ```json
  {
    "items": [{ "menuId": 1, "quantity": 2 }],
    "paymentMethodCode": "cash",
    "paid": 50000,
    "discount": 0,
    "tax": 0,
    "customerName": "Budi",
    "note": "pedas"
  }
  ```
- `GET /api/transactions/:id`
- `POST /api/transactions/:id/mark-paid` — manual konfirmasi pembayaran

### Expenses
- `GET /api/expenses?from=&to=`
- `POST /api/expenses`
- `PUT /api/expenses/:id`
- `DELETE /api/expenses/:id`
- `GET /api/expenses/categories`
- `POST /api/expenses/categories`
- `PUT /api/expenses/categories/:id`
- `DELETE /api/expenses/categories/:id`

### Payments
- `GET /api/payments/methods`
- `POST /api/payments/methods` (admin)
- `PUT /api/payments/methods/:id` (admin)
- `DELETE /api/payments/methods/:id` (admin)
- `GET /api/payments?status=&from=&to=`
- `GET /api/payments/:id`
- `POST /api/payments/:id/confirm` (admin) — konfirmasi manual
- `POST /api/payments/webhook` — header `x-webhook-secret: <secret>`, body
  `{ referenceId, status: "paid"|"failed", rawResponse? }`. Endpoint ini publik,
  diamankan oleh secret.

### Reports
- `GET /api/reports/dashboard`
- `GET /api/reports/sales?from=&to=`
- `GET /api/reports/expenses?from=&to=`
- `GET /api/reports/stock`
- `GET /api/reports/profit-loss?from=&to=`
- `GET /api/reports/cashflow?from=&to=`

---

## Integrasi Payment Gateway (Midtrans / Xendit / Duitku)

Arsitektur sudah disiapkan agar mudah diintegrasikan:

1. Saat transaksi non-cash dibuat, backend membuat record `payments` dengan
   `status=pending` dan `referenceId` unik. Untuk QRIS, sebuah QR Code
   ter-generate dan tersimpan di `qrisImage` (data URL).
2. Saat user membayar lewat aplikasi e-wallet/QRIS, payment gateway akan memanggil
   webhook **Anda**:
   ```
   POST /api/payments/webhook
   Headers:  x-webhook-secret: <PAYMENT_WEBHOOK_SECRET>
   Body:     { "referenceId": "QRIS-...", "status": "paid", "rawResponse": {...} }
   ```
3. Backend akan men-tandai `payment.status = paid`, `transaction.status = paid`,
   dan mencatat pemasukan ke tabel `cashflow` secara otomatis.
4. Tukar logic `paymentService.generateQrisPayload()` dengan panggilan API
   provider (mis. Midtrans `charge`/Xendit `qr_codes`/Duitku `createInvoice`).

Untuk demo, halaman Kasir menyediakan tombol **"Sudah Bayar (Konfirmasi)"** yang
memanggil `/api/payments/:id/confirm` sehingga alur QRIS bisa diuji tanpa
gateway sungguhan.

---

## Lisensi

Repo internal — gunakan dan modifikasi sesuai kebutuhan usaha Anda.
