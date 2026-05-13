import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import MenuPage from './pages/MenuPage';
import IngredientsPage from './pages/IngredientsPage';
import RecipesPage from './pages/RecipesPage';
import KasirPage from './pages/KasirPage';
import TransactionsPage from './pages/TransactionsPage';
import ExpensesPage from './pages/ExpensesPage';
import CashflowPage from './pages/CashflowPage';
import ReportsPage from './pages/ReportsPage';
import PaymentsPage from './pages/PaymentsPage';
import UsersPage from './pages/UsersPage';
function RequireAuth({ children, adminOnly = false }) {
    const { user, loading, isAdmin } = useAuth();
    if (loading)
        return _jsx("div", { className: "p-6 text-sm text-slate-500", children: "Memuat\u2026" });
    if (!user)
        return _jsx(Navigate, { to: "/login", replace: true });
    if (adminOnly && !isAdmin)
        return _jsx(Navigate, { to: "/dashboard", replace: true });
    return _jsx(_Fragment, { children: children });
}
export default function App() {
    return (_jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(LoginPage, {}) }), _jsxs(Route, { path: "/", element: _jsx(RequireAuth, { children: _jsx(MainLayout, {}) }), children: [_jsx(Route, { index: true, element: _jsx(Navigate, { to: "/dashboard", replace: true }) }), _jsx(Route, { path: "dashboard", element: _jsx(DashboardPage, {}) }), _jsx(Route, { path: "kasir", element: _jsx(KasirPage, {}) }), _jsx(Route, { path: "transactions", element: _jsx(TransactionsPage, {}) }), _jsx(Route, { path: "menus", element: _jsx(MenuPage, {}) }), _jsx(Route, { path: "ingredients", element: _jsx(IngredientsPage, {}) }), _jsx(Route, { path: "recipes", element: _jsx(RequireAuth, { adminOnly: true, children: _jsx(RecipesPage, {}) }) }), _jsx(Route, { path: "expenses", element: _jsx(ExpensesPage, {}) }), _jsx(Route, { path: "cashflow", element: _jsx(CashflowPage, {}) }), _jsx(Route, { path: "reports", element: _jsx(ReportsPage, {}) }), _jsx(Route, { path: "payments", element: _jsx(PaymentsPage, {}) }), _jsx(Route, { path: "users", element: _jsx(RequireAuth, { adminOnly: true, children: _jsx(UsersPage, {}) }) })] }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/dashboard", replace: true }) })] }));
}
