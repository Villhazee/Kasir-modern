import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { LogIn, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
export default function LoginPage() {
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState('admin');
    const [password, setPassword] = useState('admin123');
    const [loading, setLoading] = useState(false);
    if (user)
        return _jsx(Navigate, { to: "/dashboard", replace: true });
    const onSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(username, password);
            toast.success('Login berhasil');
            navigate('/dashboard');
        }
        catch (err) {
            const msg = err.response?.data?.message;
            toast.error(msg || 'Login gagal');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-slate-100 px-4", children: _jsxs("div", { className: "w-full max-w-md", children: [_jsxs("div", { className: "mb-6 text-center", children: [_jsx("div", { className: "mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-xl font-bold text-white shadow-card", children: "K" }), _jsx("h1", { className: "text-2xl font-semibold text-slate-800", children: "Kasir Modern" }), _jsx("p", { className: "text-sm text-slate-500", children: "Aplikasi POS untuk usaha kuliner" })] }), _jsxs("form", { onSubmit: onSubmit, className: "card space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Username" }), _jsx("input", { className: "input", value: username, onChange: (e) => setUsername(e.target.value), required: true, autoFocus: true })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Password" }), _jsx("input", { type: "password", className: "input", value: password, onChange: (e) => setPassword(e.target.value), required: true })] }), _jsxs("button", { disabled: loading, type: "submit", className: "btn-primary w-full", children: [loading ? _jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : _jsx(LogIn, { className: "h-4 w-4" }), "Masuk"] }), _jsxs("p", { className: "text-center text-xs text-slate-400", children: ["Default: ", _jsx("code", { children: "admin / admin123" }), " atau ", _jsx("code", { children: "kasir / kasir123" })] })] })] }) }));
}
