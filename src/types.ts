export type Category =
  | "Semua"
  | "Makanan"
  | "Minuman"
  | "Snack"
  | "Dessert";

export interface Product {
  id: string;
  name: string;
  price: number;
  category: Exclude<Category, "Semua">;
  emoji: string;
  stock: number;
}

export interface CartItem {
  product: Product;
  qty: number;
}

export interface Receipt {
  id: string;
  date: Date;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paid: number;
  change: number;
  cashier: string;
}
