import { api } from './client';
import type {
  CashflowReport,
  DashboardSummary,
  Expense,
  ExpenseCategory,
  Ingredient,
  Menu,
  MenuCategory,
  MenuRecipe,
  Payment,
  PaymentMethod,
  TransactionData,
  User,
} from '../types';

// Auth
export const authApi = {
  login: (username: string, password: string) =>
    api.post<{ token: string; user: User }>('/auth/login', { username, password }).then((r) => r.data),
  me: () => api.get<{ user: User }>('/auth/me').then((r) => r.data.user),
};

// Users
export const userApi = {
  list: () => api.get<User[]>('/users').then((r) => r.data),
  create: (data: Partial<User> & { password: string }) => api.post<User>('/users', data).then((r) => r.data),
  update: (id: number, data: Partial<User> & { password?: string }) =>
    api.put<User>(`/users/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/users/${id}`).then(() => true),
};

// Menus
export const menuApi = {
  list: (params?: Record<string, string | boolean>) =>
    api.get<Menu[]>('/menus', { params }).then((r) => r.data),
  detail: (id: number) => api.get<Menu>(`/menus/${id}`).then((r) => r.data),
  create: (data: FormData | Partial<Menu>) =>
    api
      .post<Menu>('/menus', data, {
        headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
      })
      .then((r) => r.data),
  update: (id: number, data: FormData | Partial<Menu>) =>
    api
      .put<Menu>(`/menus/${id}`, data, {
        headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
      })
      .then((r) => r.data),
  remove: (id: number) => api.delete(`/menus/${id}`).then(() => true),
  categories: () => api.get<MenuCategory[]>('/menus/categories').then((r) => r.data),
  createCategory: (data: Partial<MenuCategory>) =>
    api.post<MenuCategory>('/menus/categories', data).then((r) => r.data),
  updateCategory: (id: number, data: Partial<MenuCategory>) =>
    api.put<MenuCategory>(`/menus/categories/${id}`, data).then((r) => r.data),
  removeCategory: (id: number) => api.delete(`/menus/categories/${id}`).then(() => true),
  getRecipe: (id: number) => api.get<MenuRecipe[]>(`/menus/${id}/recipe`).then((r) => r.data),
  setRecipe: (id: number, items: { ingredientId: number; quantity: number }[]) =>
    api.put<MenuRecipe[]>(`/menus/${id}/recipe`, { items }).then((r) => r.data),
};

// Ingredients
export const ingredientApi = {
  list: () => api.get<Ingredient[]>('/ingredients').then((r) => r.data),
  lowStock: () => api.get<Ingredient[]>('/ingredients/low-stock').then((r) => r.data),
  create: (data: Partial<Ingredient>) => api.post<Ingredient>('/ingredients', data).then((r) => r.data),
  update: (id: number, data: Partial<Ingredient>) =>
    api.put<Ingredient>(`/ingredients/${id}`, data).then((r) => r.data),
  adjustStock: (id: number, delta: number, reason?: string) =>
    api.patch<Ingredient>(`/ingredients/${id}/stock`, { delta, reason }).then((r) => r.data),
  remove: (id: number) => api.delete(`/ingredients/${id}`).then(() => true),
};

// Transactions
export const transactionApi = {
  list: (params?: Record<string, string | number>) =>
    api.get<TransactionData[]>('/transactions', { params }).then((r) => r.data),
  detail: (id: number) => api.get<TransactionData>(`/transactions/${id}`).then((r) => r.data),
  create: (data: {
    items: { menuId: number; quantity: number; note?: string | null }[];
    paymentMethodCode: string;
    paid?: number;
    discount?: number;
    tax?: number;
    customerName?: string | null;
    note?: string | null;
  }) =>
    api
      .post<{ transaction: TransactionData; paymentId: number }>('/transactions', data)
      .then((r) => r.data),
  markPaid: (id: number) => api.post(`/transactions/${id}/mark-paid`).then((r) => r.data),
};

// Expenses
export const expenseApi = {
  list: (params?: Record<string, string>) =>
    api.get<Expense[]>('/expenses', { params }).then((r) => r.data),
  create: (data: Partial<Expense>) => api.post<Expense>('/expenses', data).then((r) => r.data),
  update: (id: number, data: Partial<Expense>) =>
    api.put<Expense>(`/expenses/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/expenses/${id}`).then(() => true),
  categories: () => api.get<ExpenseCategory[]>('/expenses/categories').then((r) => r.data),
  createCategory: (data: Partial<ExpenseCategory>) =>
    api.post<ExpenseCategory>('/expenses/categories', data).then((r) => r.data),
  updateCategory: (id: number, data: Partial<ExpenseCategory>) =>
    api.put<ExpenseCategory>(`/expenses/categories/${id}`, data).then((r) => r.data),
  removeCategory: (id: number) => api.delete(`/expenses/categories/${id}`).then(() => true),
};

// Reports
export const reportApi = {
  dashboard: () => api.get<DashboardSummary>('/reports/dashboard').then((r) => r.data),
  sales: (params?: Record<string, string>) => api.get('/reports/sales', { params }).then((r) => r.data),
  expenses: (params?: Record<string, string>) => api.get('/reports/expenses', { params }).then((r) => r.data),
  stock: () => api.get('/reports/stock').then((r) => r.data),
  profitLoss: (params?: Record<string, string>) =>
    api.get('/reports/profit-loss', { params }).then((r) => r.data),
  cashflow: (params?: Record<string, string>) =>
    api.get<CashflowReport>('/reports/cashflow', { params }).then((r) => r.data),
};

// Payments
export const paymentApi = {
  methods: () => api.get<PaymentMethod[]>('/payments/methods').then((r) => r.data),
  createMethod: (data: Partial<PaymentMethod>) =>
    api.post<PaymentMethod>('/payments/methods', data).then((r) => r.data),
  updateMethod: (id: number, data: Partial<PaymentMethod>) =>
    api.put<PaymentMethod>(`/payments/methods/${id}`, data).then((r) => r.data),
  removeMethod: (id: number) => api.delete(`/payments/methods/${id}`).then(() => true),
  list: (params?: Record<string, string>) =>
    api.get<Payment[]>('/payments', { params }).then((r) => r.data),
  detail: (id: number) => api.get<Payment>(`/payments/${id}`).then((r) => r.data),
  confirm: (id: number) => api.post<Payment>(`/payments/${id}/confirm`).then((r) => r.data),
};
