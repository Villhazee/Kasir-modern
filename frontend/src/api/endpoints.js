import { api } from './client';
// Auth
export const authApi = {
    login: (username, password) => api.post('/auth/login', { username, password }).then((r) => r.data),
    me: () => api.get('/auth/me').then((r) => r.data.user),
};
// Users
export const userApi = {
    list: () => api.get('/users').then((r) => r.data),
    create: (data) => api.post('/users', data).then((r) => r.data),
    update: (id, data) => api.put(`/users/${id}`, data).then((r) => r.data),
    remove: (id) => api.delete(`/users/${id}`).then(() => true),
};
// Menus
export const menuApi = {
    list: (params) => api.get('/menus', { params }).then((r) => r.data),
    detail: (id) => api.get(`/menus/${id}`).then((r) => r.data),
    create: (data) => api
        .post('/menus', data, {
        headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
    })
        .then((r) => r.data),
    update: (id, data) => api
        .put(`/menus/${id}`, data, {
        headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
    })
        .then((r) => r.data),
    remove: (id) => api.delete(`/menus/${id}`).then(() => true),
    categories: () => api.get('/menus/categories').then((r) => r.data),
    createCategory: (data) => api.post('/menus/categories', data).then((r) => r.data),
    updateCategory: (id, data) => api.put(`/menus/categories/${id}`, data).then((r) => r.data),
    removeCategory: (id) => api.delete(`/menus/categories/${id}`).then(() => true),
    getRecipe: (id) => api.get(`/menus/${id}/recipe`).then((r) => r.data),
    setRecipe: (id, items) => api.put(`/menus/${id}/recipe`, { items }).then((r) => r.data),
};
// Ingredients
export const ingredientApi = {
    list: () => api.get('/ingredients').then((r) => r.data),
    lowStock: () => api.get('/ingredients/low-stock').then((r) => r.data),
    create: (data) => api.post('/ingredients', data).then((r) => r.data),
    update: (id, data) => api.put(`/ingredients/${id}`, data).then((r) => r.data),
    adjustStock: (id, delta, reason) => api.patch(`/ingredients/${id}/stock`, { delta, reason }).then((r) => r.data),
    remove: (id) => api.delete(`/ingredients/${id}`).then(() => true),
};
// Transactions
export const transactionApi = {
    list: (params) => api.get('/transactions', { params }).then((r) => r.data),
    detail: (id) => api.get(`/transactions/${id}`).then((r) => r.data),
    create: (data) => api
        .post('/transactions', data)
        .then((r) => r.data),
    markPaid: (id) => api.post(`/transactions/${id}/mark-paid`).then((r) => r.data),
};
// Expenses
export const expenseApi = {
    list: (params) => api.get('/expenses', { params }).then((r) => r.data),
    create: (data) => api.post('/expenses', data).then((r) => r.data),
    update: (id, data) => api.put(`/expenses/${id}`, data).then((r) => r.data),
    remove: (id) => api.delete(`/expenses/${id}`).then(() => true),
    categories: () => api.get('/expenses/categories').then((r) => r.data),
    createCategory: (data) => api.post('/expenses/categories', data).then((r) => r.data),
    updateCategory: (id, data) => api.put(`/expenses/categories/${id}`, data).then((r) => r.data),
    removeCategory: (id) => api.delete(`/expenses/categories/${id}`).then(() => true),
};
// Reports
export const reportApi = {
    dashboard: () => api.get('/reports/dashboard').then((r) => r.data),
    sales: (params) => api.get('/reports/sales', { params }).then((r) => r.data),
    expenses: (params) => api.get('/reports/expenses', { params }).then((r) => r.data),
    stock: () => api.get('/reports/stock').then((r) => r.data),
    profitLoss: (params) => api.get('/reports/profit-loss', { params }).then((r) => r.data),
    cashflow: (params) => api.get('/reports/cashflow', { params }).then((r) => r.data),
};
// Payments
export const paymentApi = {
    methods: () => api.get('/payments/methods').then((r) => r.data),
    createMethod: (data) => api.post('/payments/methods', data).then((r) => r.data),
    updateMethod: (id, data) => api.put(`/payments/methods/${id}`, data).then((r) => r.data),
    removeMethod: (id) => api.delete(`/payments/methods/${id}`).then(() => true),
    list: (params) => api.get('/payments', { params }).then((r) => r.data),
    detail: (id) => api.get(`/payments/${id}`).then((r) => r.data),
    confirm: (id) => api.post(`/payments/${id}/confirm`).then((r) => r.data),
};
