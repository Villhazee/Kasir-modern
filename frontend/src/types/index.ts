export type Role = 'admin' | 'kasir';

export interface User {
  id: number;
  username: string;
  name: string;
  role: Role;
  active?: boolean;
  createdAt?: string;
}

export interface MenuCategory {
  id: number;
  name: string;
  description?: string | null;
}

export interface Menu {
  id: number;
  name: string;
  description?: string | null;
  price: string | number;
  cost: string | number;
  imageUrl?: string | null;
  categoryId?: number | null;
  category?: MenuCategory | null;
  available: boolean;
}

export interface Ingredient {
  id: number;
  name: string;
  unit: string;
  stock: string | number;
  minStock: string | number;
  costPerUnit: string | number;
}

export interface MenuRecipe {
  id: number;
  menuId: number;
  ingredientId: number;
  quantity: string | number;
  ingredient?: Ingredient;
}

export type TransactionStatus = 'pending' | 'paid' | 'failed' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface TransactionDetail {
  id: number;
  menuId: number;
  menuName: string;
  price: string | number;
  quantity: number;
  subtotal: string | number;
  note?: string | null;
}

export interface PaymentMethod {
  id: number;
  code: string;
  name: string;
  type: 'cash' | 'ewallet' | 'qris' | 'card';
  provider?: string | null;
  active: boolean;
}

export interface Payment {
  id: number;
  transactionId: number;
  paymentMethodId?: number | null;
  methodCode: string;
  amount: string | number;
  status: PaymentStatus;
  referenceId?: string | null;
  qrisPayload?: string | null;
  qrisImage?: string | null;
  paidAt?: string | null;
  method?: PaymentMethod | null;
}

export interface TransactionData {
  id: number;
  code: string;
  userId?: number | null;
  subtotal: string | number;
  discount: string | number;
  tax: string | number;
  total: string | number;
  paid: string | number;
  change: string | number;
  status: TransactionStatus;
  paymentStatus: PaymentStatus;
  paymentMethodCode?: string | null;
  customerName?: string | null;
  note?: string | null;
  paidAt?: string | null;
  createdAt: string;
  items?: TransactionDetail[];
  payments?: Payment[];
  cashier?: { id: number; username: string; name: string } | null;
}

export interface ExpenseCategory {
  id: number;
  name: string;
  description?: string | null;
}

export interface Expense {
  id: number;
  categoryId?: number | null;
  userId?: number | null;
  title: string;
  amount: string | number;
  note?: string | null;
  occurredAt: string;
  category?: ExpenseCategory | null;
}

export interface CashflowEntry {
  id: number;
  type: 'in' | 'out';
  source: 'transaction' | 'expense' | 'manual';
  amount: number;
  description?: string | null;
  occurredAt: string;
  balance: number;
}

export interface CashflowReport {
  from: string;
  to: string;
  totalIn: number;
  totalOut: number;
  balance: number;
  items: CashflowEntry[];
}

export interface DashboardSummary {
  todaySales: number;
  todayIncome: number;
  todayExpense: number;
  todayProfit: number;
  dailyChart: { date: string; total: string; count: number }[];
  topMenus: { menuId: number; menuName: string; qty: string; omzet: string }[];
  lowStock: { id: number; name: string; unit: string; stock: number; minStock: number }[];
  paymentBreakdown: {
    methodCode: string;
    total: string;
    count: number;
    method: { name: string; type: string };
  }[];
}
