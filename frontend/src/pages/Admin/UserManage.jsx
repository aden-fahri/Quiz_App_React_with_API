import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function UserManage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.data);
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingId(userId);
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      // Update local state
      setUsers(users.map(user => 
        user.id === userId ? { ...user, role: newRole } : user
      ));
    } catch (err) {
      console.error("Failed to update role", err);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <div className="container" style={{ textAlign: 'center', marginTop: '100px' }}><h2 className="text-muted">Memuat data pengguna...</h2></div>;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <button onClick={() => navigate('/admin')} className="btn btn-outline" style={{ padding: '8px 16px', marginBottom: '10px' }}>
            ← Kembali
          </button>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>Manajemen Pengguna</h1>
        </div>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Nama</th>
              <th>Email</th>
              <th>Role Saat Ini</th>
              <th style={{ textAlign: 'right' }}>Ubah Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>
                  <div style={{ fontWeight: '700' }}>{u.name}</div>
                </td>
                <td className="text-muted">{u.email}</td>
                <td>
                  <span className="badge" style={{ 
                    background: u.role === 'admin' ? '#fee2e2' : '#f1f5f9', 
                    color: u.role === 'admin' ? '#b91c1c' : '#64748b' 
                  }}>
                    {u.role.toUpperCase()}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button 
                      onClick={() => handleRoleChange(u.id, 'admin')} 
                      disabled={u.role === 'admin' || updatingId === u.id}
                      className="btn btn-outline"
                      style={{ padding: '5px 12px', fontSize: '12px', borderColor: u.role === 'admin' ? 'transparent' : '' }}
                    >
                      Make Admin
                    </button>
                    <button 
                      onClick={() => handleRoleChange(u.id, 'user')} 
                      disabled={u.role === 'user' || updatingId === u.id}
                      className="btn btn-outline"
                      style={{ padding: '5px 12px', fontSize: '12px', borderColor: u.role === 'user' ? 'transparent' : '' }}
                    >
                      Make User
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UserManage;
