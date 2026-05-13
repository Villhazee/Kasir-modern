import { FormEvent, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { expenseApi } from '../api/endpoints';
import type { Expense, ExpenseCategory } from '../types';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatIDR, today } from '../utils/format';

export default function ExpensesPage() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState<Expense[]>([]);
  const [cats, setCats] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [open, setOpen] = useState(false);
  const [openCat, setOpenCat] = useState(false);

  const reload = async () => {
    setLoading(true);
    try {
      const [e, c] = await Promise.all([expenseApi.list(), expenseApi.categories()]);
      setItems(e);
      setCats(c);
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
      title: String(fd.get('title')),
      amount: Number(fd.get('amount')),
      categoryId: fd.get('categoryId') ? Number(fd.get('categoryId')) : null,
      note: String(fd.get('note') || ''),
      occurredAt: String(fd.get('occurredAt')),
    };
    try {
      if (editing) await expenseApi.update(editing.id, payload);
      else await expenseApi.create(payload);
      toast.success('Tersimpan');
      setOpen(false);
      setEditing(null);
      reload();
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(msg || 'Gagal');
    }
  };

  const onDelete = async (id: number) => {
    if (!confirm('Hapus pengeluaran?')) return;
    await expenseApi.remove(id);
    toast.success('Dihapus');
    reload();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pencatatan Pengeluaran"
        description="Catat pengeluaran harian untuk operasional"
        actions={
          <>
            {isAdmin && (
              <button className="btn-secondary" onClick={() => setOpenCat(true)}>
                Kategori
              </button>
            )}
            <button
              className="btn-primary"
              onClick={() => {
                setEditing(null);
                setOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Tambah
            </button>
          </>
        }
      />
      {loading ? (
        <div className="text-slate-500">Memuat…</div>
      ) : items.length === 0 ? (
        <EmptyState title="Belum ada pengeluaran" />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Judul</th>
                <th>Kategori</th>
                <th>Catatan</th>
                <th className="text-right">Jumlah</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((e) => (
                <tr key={e.id}>
                  <td>{formatDate(e.occurredAt, 'DD MMM YYYY')}</td>
                  <td className="font-medium">{e.title}</td>
                  <td>{e.category?.name || '-'}</td>
                  <td className="text-xs text-slate-500">{e.note || '-'}</td>
                  <td className="text-right font-semibold text-rose-600">{formatIDR(e.amount)}</td>
                  <td className="text-right">
                    <button
                      onClick={() => {
                        setEditing(e);
                        setOpen(true);
                      }}
                      className="btn-ghost p-1"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    {isAdmin && (
                      <button onClick={() => onDelete(e.id)} className="btn-ghost p-1 text-rose-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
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
        title={editing ? 'Edit Pengeluaran' : 'Tambah Pengeluaran'}
      >
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="label">Judul</label>
            <input name="title" required defaultValue={editing?.title || ''} className="input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Nominal</label>
              <input
                name="amount"
                type="number"
                min={0}
                step={100}
                required
                defaultValue={Number(editing?.amount || 0)}
                className="input"
              />
            </div>
            <div>
              <label className="label">Kategori</label>
              <select name="categoryId" className="input" defaultValue={editing?.categoryId || ''}>
                <option value="">- Pilih -</option>
                {cats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Tanggal</label>
              <input
                type="date"
                name="occurredAt"
                required
                defaultValue={editing?.occurredAt?.slice(0, 10) || today()}
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label">Catatan</label>
            <textarea name="note" rows={2} defaultValue={editing?.note || ''} className="input" />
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

      <ExpenseCategoryModal
        open={openCat}
        onClose={() => setOpenCat(false)}
        categories={cats}
        onChange={reload}
      />
    </div>
  );
}

function ExpenseCategoryModal({
  open,
  onClose,
  categories,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  categories: ExpenseCategory[];
  onChange: () => void;
}) {
  const [name, setName] = useState('');
  return (
    <Modal open={open} onClose={onClose} title="Kategori Pengeluaran">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await expenseApi.createCategory({ name });
          toast.success('Kategori ditambah');
          setName('');
          onChange();
        }}
        className="mb-4 flex gap-2"
      >
        <input className="input" placeholder="Nama kategori" value={name} onChange={(e) => setName(e.target.value)} required />
        <button className="btn-primary" type="submit">
          Tambah
        </button>
      </form>
      <ul className="space-y-2">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
            <span>{c.name}</span>
            <button
              onClick={async () => {
                if (!confirm('Hapus?')) return;
                await expenseApi.removeCategory(c.id);
                onChange();
              }}
              className="btn-ghost p-1 text-rose-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
