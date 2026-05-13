import { FormEvent, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Save, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ingredientApi, menuApi } from '../api/endpoints';
import type { Ingredient, Menu, MenuRecipe } from '../types';

export default function RecipesPage() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const [recipe, setRecipe] = useState<MenuRecipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([menuApi.list(), ingredientApi.list()])
      .then(([m, i]) => {
        setMenus(m);
        setIngredients(i);
        if (m.length) setActiveMenu(m[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!activeMenu) return;
    menuApi.getRecipe(activeMenu).then(setRecipe);
  }, [activeMenu]);

  const addRow = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const ingredientId = Number(fd.get('ingredientId'));
    const quantity = Number(fd.get('quantity'));
    if (!ingredientId || !quantity) return;
    const ing = ingredients.find((i) => i.id === ingredientId);
    const exists = recipe.find((r) => r.ingredientId === ingredientId);
    if (exists) {
      setRecipe(recipe.map((r) => (r.ingredientId === ingredientId ? { ...r, quantity } : r)));
    } else {
      setRecipe([
        ...recipe,
        { id: Math.random(), menuId: activeMenu!, ingredientId, quantity, ingredient: ing },
      ]);
    }
    e.currentTarget.reset();
  };

  const removeRow = (ingredientId: number) => {
    setRecipe(recipe.filter((r) => r.ingredientId !== ingredientId));
  };

  const save = async () => {
    if (!activeMenu) return;
    await menuApi.setRecipe(
      activeMenu,
      recipe.map((r) => ({ ingredientId: r.ingredientId, quantity: Number(r.quantity) })),
    );
    toast.success('Resep tersimpan');
    setRecipe(await menuApi.getRecipe(activeMenu));
  };

  if (loading) return <div className="text-slate-500">Memuat…</div>;
  const menu = menus.find((m) => m.id === activeMenu);

  return (
    <div className="space-y-6">
      <PageHeader title="Komposisi Menu / Resep" description="Tentukan bahan baku yang dipakai setiap menu" />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Daftar Menu</h2>
          <ul className="space-y-1">
            {menus.map((m) => (
              <li key={m.id}>
                <button
                  onClick={() => setActiveMenu(m.id)}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                    activeMenu === m.id ? 'bg-brand-50 text-brand-700' : 'hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  {m.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">
            Resep untuk: <span className="text-brand-700">{menu?.name || '-'}</span>
          </h2>
          <form onSubmit={addRow} className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_120px_auto]">
            <select name="ingredientId" className="input" required>
              <option value="">Pilih bahan baku</option>
              {ingredients.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} ({i.unit})
                </option>
              ))}
            </select>
            <input
              name="quantity"
              type="number"
              step="0.001"
              min="0.001"
              className="input"
              placeholder="Qty"
              required
            />
            <button className="btn-primary" type="submit">
              <Plus className="h-4 w-4" /> Tambah
            </button>
          </form>

          {recipe.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada bahan untuk menu ini.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Bahan</th>
                  <th>Satuan</th>
                  <th className="text-right">Qty</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recipe.map((r) => {
                  const ing = ingredients.find((i) => i.id === r.ingredientId);
                  return (
                    <tr key={r.ingredientId}>
                      <td>{ing?.name || r.ingredient?.name || `#${r.ingredientId}`}</td>
                      <td>{ing?.unit}</td>
                      <td className="text-right">{Number(r.quantity)}</td>
                      <td className="text-right">
                        <button onClick={() => removeRow(r.ingredientId)} className="btn-ghost p-1 text-rose-500">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          <div className="mt-4 flex justify-end">
            <button onClick={save} disabled={!activeMenu} className="btn-primary">
              <Save className="h-4 w-4" /> Simpan Resep
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
