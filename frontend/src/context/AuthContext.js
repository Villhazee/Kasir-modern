import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/endpoints';
const AuthContext = createContext(undefined);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const token = localStorage.getItem('km_token');
        const stored = localStorage.getItem('km_user');
        if (token && stored) {
            try {
                setUser(JSON.parse(stored));
            }
            catch {
                localStorage.removeItem('km_user');
            }
        }
        setLoading(false);
    }, []);
    const login = useCallback(async (username, password) => {
        const data = await authApi.login(username, password);
        localStorage.setItem('km_token', data.token);
        localStorage.setItem('km_user', JSON.stringify(data.user));
        setUser(data.user);
        return data.user;
    }, []);
    const logout = useCallback(() => {
        localStorage.removeItem('km_token');
        localStorage.removeItem('km_user');
        setUser(null);
        window.location.href = '/login';
    }, []);
    const value = useMemo(() => ({
        user,
        loading,
        login,
        logout,
        isAdmin: user?.role === 'admin',
    }), [user, loading, login, logout]);
    return _jsx(AuthContext.Provider, { value: value, children: children });
}
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx)
        throw new Error('useAuth harus dipakai di dalam AuthProvider');
    return ctx;
}
