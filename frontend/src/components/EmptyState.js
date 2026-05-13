import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function EmptyState({ title = 'Belum ada data', description, action, }) {
    return (_jsxs("div", { className: "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-10 text-center", children: [_jsx("div", { className: "text-base font-medium text-slate-700", children: title }), description && _jsx("p", { className: "max-w-md text-sm text-slate-500", children: description }), action] }));
}
