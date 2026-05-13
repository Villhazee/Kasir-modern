import axios from 'axios';
const baseURL = import.meta.env.VITE_API_URL || '';
export const api = axios.create({
    baseURL: baseURL ? `${baseURL}/api` : '/api',
    timeout: 15000,
});
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('km_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
api.interceptors.response.use((r) => r, (err) => {
    if (err?.response?.status === 401) {
        localStorage.removeItem('km_token');
        localStorage.removeItem('km_user');
        if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login';
        }
    }
    return Promise.reject(err);
});
export function asset(path) {
    if (!path)
        return '';
    if (path.startsWith('http'))
        return path;
    const base = baseURL || '';
    return `${base}${path.startsWith('/') ? '' : '/'}${path}`;
}
