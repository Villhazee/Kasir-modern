import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Save, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ingredientApi, menuApi } from '../api/endpoints';
export default function RecipesPage() {
    const [menus, setMenus] = useState([]);
    const [ingredients, setIngredients] = useState([]);
    const [activeMenu, setActiveMenu] = useState(null);
    const [recipe, setRecipe] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        Promise.all([menuApi.list(), ingredientApi.list()])
            .then(([m, i]) => {
            setMenus(m);
            setIngredients(i);
            if (m.length)
                setActiveMenu(m[0].id);
        })
            .finally(() => setLoading(false));
    }, []);
    useEffect(() => {
        if (!activeMenu)
            return;
        menuApi.getRecipe(activeMenu).then(setRecipe);
    }, [activeMenu]);
    const addRow = (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const ingredientId = Number(fd.get('ingredientId'));
        const quantity = Number(fd.get('quantity'));
        if (!ingredientId || !quantity)
            return;
        const ing = ingredients.find((i) => i.id === ingredientId);
        const exists = recipe.find((r) => r.ingredientId === ingredientId);
        if (exists) {
            setRecipe(recipe.map((r) => (r.ingredientId === ingredientId ? { ...r, quantity } : r)));
        }
        else {
            setRecipe([
                ...recipe,
                { id: Math.random(), menuId: activeMenu, ingredientId, quantity, ingredient: ing },
            ]);
        }
        e.currentTarget.reset();
    };
    const removeRow = (ingredientId) => {
        setRecipe(recipe.filter((r) => r.ingredientId !== ingredientId));
    };
    const save = async () => {
        if (!activeMenu)
            return;
        await menuApi.setRecipe(activeMenu, recipe.map((r) => ({ ingredientId: r.ingredientId, quantity: Number(r.quantity) })));
        toast.success('Resep tersimpan');
        setRecipe(await menuApi.getRecipe(activeMenu));
    };
    if (loading)
        return _jsx("div", { className: "text-slate-500", children: "Memuat\u2026" });
    const menu = menus.find((m) => m.id === activeMenu);
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "Komposisi Menu / Resep", description: "Tentukan bahan baku yang dipakai setiap menu" }), _jsxs("div", { className: "grid gap-6 lg:grid-cols-3", children: [_jsxs("div", { className: "card", children: [_jsx("h2", { className: "mb-3 text-sm font-semibold text-slate-700", children: "Daftar Menu" }), _jsx("ul", { className: "space-y-1", children: menus.map((m) => (_jsx("li", { children: _jsx("button", { onClick: () => setActiveMenu(m.id), className: `w-full rounded-lg px-3 py-2 text-left text-sm transition ${activeMenu === m.id ? 'bg-brand-50 text-brand-700' : 'hover:bg-slate-50 text-slate-600'}`, children: m.name }) }, m.id))) })] }), _jsxs("div", { className: "card lg:col-span-2", children: [_jsxs("h2", { className: "mb-3 text-sm font-semibold text-slate-700", children: ["Resep untuk: ", _jsx("span", { className: "text-brand-700", children: menu?.name || '-' })] }), _jsxs("form", { onSubmit: addRow, className: "mb-4 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_120px_auto]", children: [_jsxs("select", { name: "ingredientId", className: "input", required: true, children: [_jsx("option", { value: "", children: "Pilih bahan baku" }), ingredients.map((i) => (_jsxs("option", { value: i.id, children: [i.name, " (", i.unit, ")"] }, i.id)))] }), _jsx("input", { name: "quantity", type: "number", step: "0.001", min: "0.001", className: "input", placeholder: "Qty", required: true }), _jsxs("button", { className: "btn-primary", type: "submit", children: [_jsx(Plus, { className: "h-4 w-4" }), " Tambah"] })] }), recipe.length === 0 ? (_jsx("p", { className: "text-sm text-slate-500", children: "Belum ada bahan untuk menu ini." })) : (_jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Bahan" }), _jsx("th", { children: "Satuan" }), _jsx("th", { className: "text-right", children: "Qty" }), _jsx("th", {})] }) }), _jsx("tbody", { children: recipe.map((r) => {
                                            const ing = ingredients.find((i) => i.id === r.ingredientId);
                                            return (_jsxs("tr", { children: [_jsx("td", { children: ing?.name || r.ingredient?.name || `#${r.ingredientId}` }), _jsx("td", { children: ing?.unit }), _jsx("td", { className: "text-right", children: Number(r.quantity) }), _jsx("td", { className: "text-right", children: _jsx("button", { onClick: () => removeRow(r.ingredientId), className: "btn-ghost p-1 text-rose-500", children: _jsx(Trash2, { className: "h-4 w-4" }) }) })] }, r.ingredientId));
                                        }) })] })), _jsx("div", { className: "mt-4 flex justify-end", children: _jsxs("button", { onClick: save, disabled: !activeMenu, className: "btn-primary", children: [_jsx(Save, { className: "h-4 w-4" }), " Simpan Resep"] }) })] })] })] }));
}
