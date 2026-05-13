import { FormEvent, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { ingredientApi } from '../api/endpoints';
import type { Ingredient } from '../types';
import { useAuth } from '../context/AuthContext';
import { formatNumber, formatIDR } from '../utils/format';

export default function IngredientsPage() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Ingredient | null>(null);
  const [open, setOpen] = useState(false);

  const reload = async () => {
    setLoading(true);
    try {
      setItems(await ingredientApi.list());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get('name')),
      unit: String(fd.get('unit')),
      stock: Number(fd.get('stock')),
      minStock: Number(fd.get('minStock')),
      costPerUnit: Number(fd.get('costPerUnit')),
    };
    try {
      if (editing) await ingredientApi.update(editing.id, payload);
      else await ingredientApi.create(payload);
      toast.success('Tersimpan');
      setOpen(false);
      setEditing(null);
      reload();
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(msg || 'Gagal menyimpan');
    }
  };

  const onDelete = async (id: number) => {
    if (!confirm('Hapus bahan baku?')) return;
    await ingredientApi.remove(id);
    toast.success('Dihapus');
    reload();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Bahan Baku"
        description="Kelola stok bahan baku & batas minimum"
        actions={
          isAdmin && (
            <button
              className="btn-primary"
              onClick={() => {
                setEditing(null);
                setOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Tambah Bahan
            </button>
          )
        }
      />

      {loading ? (
        <div className="text-slate-500">Memuat…</div>
      ) : items.length === 0 ? (
        <EmptyState title="Belum ada bahan baku" />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Satuan</th>
                <th className="text-right">Stok</th>
                <th className="text-right">Min</th>
                <th className="text-right">Harga/Unit</th>
                <th>Status</th>
                {isAdmin && <th className="text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((i) => {
                const low = Number(i.stock) <= Number(i.minStock);
                return (
                  <tr key={i.id}>
                    <td className="font-medium text-slate-700">{i.name}</td>
                    <td>{i.unit}</td>
                    <td className="text-right">{formatNumber(i.stock, 3)}</td>
                    <td className="text-right">{formatNumber(i.minStock, 3)}</td>
                    <td className="text-right">{formatIDR(i.costPerUnit)}</td>
                    <td>
                      {low ? (
                        <span className="badge-danger">
                          <AlertTriangle className="h-3 w-3" /> Menipis
                        </span>
                      ) : (
                        <span className="badge-success">Aman</span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="text-right">
                        <button
                          onClick={() => {
                            setEditing(i);
                            setOpen(true);
                          }}
                          className="btn-ghost p-1"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => onDelete(i.id)} className="btn-ghost p-1 text-rose-500">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setEditing(null);
        }}
        title={editing ? 'Edit Bahan Baku' : 'Tambah Bahan Baku'}
      >
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="label">Nama</label>
            <input name="name" className="input" required defaultValue={editing?.name || ''} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Satuan</label>
              <input name="unit" className="input" required defaultValue={editing?.unit || 'pcs'} />
            </div>
            <div>
              <label className="label">Harga / Unit</label>
              <input
                name="costPerUnit"
                type="number"
                min="0"
                step="1"
                className="input"
                defaultValue={Number(editing?.costPerUnit || 0)}
              />
            </div>
            <div>
              <label className="label">Stok</label>
              <input
                name="stock"
                type="number"
                min="0"
                step="0.001"
                className="input"
                required
                defaultValue={Number(editing?.stock || 0)}
              />
            </div>
            <div>
              <label className="label">Minimum Stok</label>
              <input
                name="minStock"
                type="number"
                min="0"
                step="0.001"
                className="input"
                required
                defaultValue={Number(editing?.minStock || 0)}
              />
            </div>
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
    </div>
  );
}
