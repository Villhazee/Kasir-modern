import { FormEvent, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { userApi } from '../api/endpoints';
import type { User } from '../types';

export default function UsersPage() {
  const [items, setItems] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);

  const reload = async () => {
    setLoading(true);
    try {
      setItems(await userApi.list());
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
    const password = String(fd.get('password') || '');
    const payload: { name: string; role: 'admin' | 'kasir'; username?: string; password?: string; active?: boolean } = {
      name: String(fd.get('name')),
      role: fd.get('role') as 'admin' | 'kasir',
      active: fd.get('active') === 'true',
    };
    try {
      if (editing) {
        if (password) payload.password = password;
        await userApi.update(editing.id, payload);
      } else {
        payload.username = String(fd.get('username'));
        payload.password = password;
        await userApi.create(payload as Partial<User> & { password: string });
      }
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
    if (!confirm('Hapus user?')) return;
    await userApi.remove(id);
    toast.success('Dihapus');
    reload();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Pengguna"
        description="Kelola user admin & kasir"
        actions={
          <button
            className="btn-primary"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Tambah Pengguna
          </button>
        }
      />
      {loading ? (
        <div className="text-slate-500">Memuat…</div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Nama</th>
                <th>Role</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((u) => (
                <tr key={u.id}>
                  <td className="font-mono text-xs">{u.username}</td>
                  <td>{u.name}</td>
                  <td>
                    <span className={u.role === 'admin' ? 'badge-info' : 'badge-neutral'}>{u.role}</span>
                  </td>
                  <td>
                    {u.active ? (
                      <span className="badge-success">Aktif</span>
                    ) : (
                      <span className="badge-danger">Nonaktif</span>
                    )}
                  </td>
                  <td className="text-right">
                    <button
                      onClick={() => {
                        setEditing(u);
                        setOpen(true);
                      }}
                      className="btn-ghost p-1"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => onDelete(u.id)} className="btn-ghost p-1 text-rose-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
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
        title={editing ? 'Edit Pengguna' : 'Tambah Pengguna'}
      >
        <form onSubmit={onSubmit} className="space-y-3">
          {!editing && (
            <div>
              <label className="label">Username</label>
              <input name="username" className="input" required />
            </div>
          )}
          <div>
            <label className="label">Nama</label>
            <input name="name" className="input" required defaultValue={editing?.name || ''} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Role</label>
              <select name="role" className="input" defaultValue={editing?.role || 'kasir'}>
                <option value="admin">Admin</option>
                <option value="kasir">Kasir</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select name="active" className="input" defaultValue={String(editing?.active ?? true)}>
                <option value="true">Aktif</option>
                <option value="false">Nonaktif</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">
              Password {editing && <span className="text-slate-400">(kosongkan jika tidak diubah)</span>}
            </label>
            <input name="password" type="password" className="input" {...(editing ? {} : { required: true })} />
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
