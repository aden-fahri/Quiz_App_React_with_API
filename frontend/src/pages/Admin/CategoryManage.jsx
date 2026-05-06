import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminCategories, createCategory, updateCategory, deleteCategory } from '../../services/api';

function CategoryManage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCategory, setCurrentCategory] = useState({ name: '', description: '', color: '#ff2e93', icon: '📖' });
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    try {
      const res = await getAdminCategories();
      setCategories(res.data);
    } catch (err) { console.error(err); }
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (isEditing) {
        await updateCategory(currentCategory.id, currentCategory);
        // Notification removed
      } else {
        await createCategory(currentCategory);
        // Notification removed
      }
      setShowModal(false);
      setIsEditing(false);
      setCurrentCategory({ name: '', description: '', color: '#ff2e93', icon: '📖' });
      fetchCategories();
    } catch (error) {
      const msg = error.response?.data?.message || 'Gagal menyimpan kategori.';
      console.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (cat) => {
    setCurrentCategory(cat);
    setIsEditing(true);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Hapus kategori ini?')) {
      try {
        await deleteCategory(id);
      } catch (err) { console.error('Gagal menghapus'); }
    }
  };

  return (
    <div className="container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <button onClick={() => navigate('/admin')} className="btn btn-outline" style={{ padding: '8px 16px', marginBottom: '10px' }}>
            ← Kembali
          </button>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>Manajemen Kategori</h1>
        </div>
        <button onClick={() => { setIsEditing(false); setCurrentCategory({ name: '', description: '', color: '#ff2e93', icon: '📖' }); setShowModal(true); }} className="btn btn-primary">
          + Tambah Kategori
        </button>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <table className="admin-table">
          <thead>
            <tr>

              <th>Nama Kategori</th>
              <th>Dibuat Oleh</th>
              <th>Deskripsi</th>
              <th style={{ textAlign: 'right' }}>Aksi</th>

            </tr>
          </thead>
          <tbody>
            {categories.map(cat => (
              <tr key={cat.id}>

                <td>
                  <div style={{ fontWeight: '700' }}>{cat.name}</div>
                  <div style={{ fontSize: '12px', color: cat.color }}>{cat.color}</div>
                </td>
                <td>
                  <span className="badge" style={{ background: '#e0e7ff', color: '#4338ca' }}>
                    {cat.user ? cat.user.name : 'Unknown'}
                  </span>
                </td>

                <td className="text-muted" style={{ fontSize: '14px' }}>{cat.description}</td>
                <td style={{ textAlign: 'right' }}>
                  <button onClick={() => handleEdit(cat)} style={{ marginRight: '10px', background: 'none', border: 'none', color: 'var(--secondary)', fontWeight: '700', cursor: 'pointer' }}>Edit</button>
                  <button onClick={() => handleDelete(cat.id)} style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: '700', cursor: 'pointer' }}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 style={{ marginBottom: '24px', fontSize: '22px', fontWeight: '800' }}>{isEditing ? 'Edit Kategori' : 'Kategori Baru'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">NAMA KATEGORI</label>
                <input className="form-input" value={currentCategory.name} onChange={e => setCurrentCategory({ ...currentCategory, name: e.target.value })} required />
              </div>

              <div className="form-group">
                <label className="form-label">DESKRIPSI</label>
                <textarea className="form-input" rows="3" value={currentCategory.description} onChange={e => setCurrentCategory({ ...currentCategory, description: e.target.value })}></textarea>
              </div>
              <div className="form-group">
                <label className="form-label">WARNA TEMA</label>
                <input type="color" className="form-input" style={{ height: '50px', padding: '5px' }} value={currentCategory.color} onChange={e => setCurrentCategory({ ...currentCategory, color: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '30px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ flex: 1 }}>Batal</button>
                <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ flex: 1 }}>
                  {isSubmitting ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default CategoryManage;
