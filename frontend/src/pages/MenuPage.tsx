import { FormEvent, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { menuApi } from '../api/endpoints';
import type { Menu, MenuCategory } from '../types';
import { useAuth } from '../context/AuthContext';
import { asset } from '../api/client';
import { formatIDR } from '../utils/format';

export default function MenuPage() {
  const { isAdmin } = useAuth();
  const [menus, setMenus] = useState<Menu[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Menu | null>(null);
  const [open, setOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState(false);

  const reload = async () => {
    setLoading(true);
    try {
      const [m, c] = await Promise.all([menuApi.list(), menuApi.categories()]);
      setMenus(m);
      setCategories(c);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (!form.get('image')) form.delete('image');
    try {
      if (editing) await menuApi.update(editing.id, form);
      else await menuApi.create(form);
      toast.success(editing ? 'Menu diperbarui' : 'Menu ditambahkan');
      setOpen(false);
      setEditing(null);
      reload();
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(msg || 'Gagal menyimpan');
    }
  };

  const onDelete = async (id: number) => {
    if (!confirm('Hapus menu ini?')) return;
    await menuApi.remove(id);
    toast.success('Menu dihapus');
    reload();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Menu"
        description="Kelola daftar menu dan kategori"
        actions={
          isAdmin && (
            <>
              <button className="btn-secondary" onClick={() => setOpenCategory(true)}>
                Kategori
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  setEditing(null);
                  setOpen(true);
                }}
              >
                <Plus className="h-4 w-4" /> Tambah Menu
              </button>
            </>
          )
        }
      />

      {loading ? (
        <div className="text-slate-500">Memuat…</div>
      ) : menus.length === 0 ? (
        <EmptyState title="Belum ada menu" description="Tambahkan menu pertama Anda." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {menus.map((m) => (
            <div key={m.id} className="card flex flex-col">
              <div className="mb-3 flex h-32 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                {m.imageUrl ? (
                  <img src={asset(m.imageUrl)} alt={m.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-3xl">🍽️</span>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-800">{m.name}</h3>
                  {m.available ? <span className="badge-success">Tersedia</span> : <span className="badge-neutral">Off</span>}
                </div>
                <div className="text-xs text-slate-500">{m.category?.name || 'Tanpa kategori'}</div>
                <div className="mt-2 text-base font-semibold text-brand-700">{formatIDR(m.price)}</div>
              </div>
              {isAdmin && (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => {
                      setEditing(m);
                      setOpen(true);
                    }}
                    className="btn-secondary flex-1 py-1.5 text-xs"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button onClick={() => onDelete(m.id)} className="btn-danger py-1.5 text-xs">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setEditing(null);
        }}
        title={editing ? 'Edit Menu' : 'Tambah Menu'}
        size="lg"
      >
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Nama</label>
              <input name="name" defaultValue={editing?.name || ''} className="input" required />
            </div>
            <div>
              <label className="label">Kategori</label>
              <select name="categoryId" defaultValue={editing?.categoryId || ''} className="input">
                <option value="">- Pilih -</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Harga Jual</label>
              <input
                name="price"
                type="number"
                min="0"
                step="100"
                defaultValue={editing?.price || ''}
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">HPP</label>
              <input
                name="cost"
                type="number"
                min="0"
                step="100"
                defaultValue={editing?.cost || 0}
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label">Deskripsi</label>
            <textarea name="description" defaultValue={editing?.description || ''} className="input" rows={2} />
          </div>
          <div>
            <label className="label">Gambar (opsional)</label>
            <input name="image" type="file" accept="image/*" className="input" />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="available"
              value="true"
              defaultChecked={editing ? editing.available : true}
              id="available"
            />
            <label htmlFor="available" className="text-sm text-slate-600">
              Tersedia untuk dijual
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setOpen(false);
                setEditing(null);
              }}
            >
              Batal
            </button>
            <button type="submit" className="btn-primary">
              Simpan
            </button>
          </div>
        </form>
      </Modal>

      <CategoryModal
        open={openCategory}
        onClose={() => setOpenCategory(false)}
        categories={categories}
        onChange={reload}
      />
    </div>
  );
}

function CategoryModal({
  open,
  onClose,
  categories,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  categories: MenuCategory[];
  onChange: () => void;
}) {
  const [name, setName] = useState('');
  const add = async (e: FormEvent) => {
    e.preventDefault();
    await menuApi.createCategory({ name });
    toast.success('Kategori ditambah');
    setName('');
    onChange();
  };
  const remove = async (id: number) => {
    if (!confirm('Hapus kategori?')) return;
    await menuApi.removeCategory(id);
    toast.success('Kategori dihapus');
    onChange();
  };
  return (
    <Modal open={open} onClose={onClose} title="Kategori Menu" size="md">
      <form onSubmit={add} className="mb-4 flex gap-2">
        <input
          className="input"
          placeholder="Nama kategori baru"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <button type="submit" className="btn-primary">
          Tambah
        </button>
      </form>
      <ul className="space-y-2">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
            <span>{c.name}</span>
            <button onClick={() => remove(c.id)} className="btn-ghost p-1 text-rose-500">
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
