import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { X } from 'lucide-react';
const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
};
export function Modal({ open, onClose, title, children, size = 'md', footer }) {
    if (!open)
        return null;
    return (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6", children: _jsxs("div", { className: `relative w-full ${sizes[size]} max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl`, children: [title && (_jsxs("div", { className: "mb-4 flex items-center justify-between", children: [_jsx("h2", { className: "text-lg font-semibold text-slate-800", children: title }), _jsx("button", { onClick: onClose, className: "rounded-full p-1 text-slate-400 hover:bg-slate-100", children: _jsx(X, { className: "h-5 w-5" }) })] })), children, footer && _jsx("div", { className: "mt-6 flex justify-end gap-2", children: footer })] }) }));
}
