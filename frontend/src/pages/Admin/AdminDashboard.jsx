import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
  const navigate = useNavigate();

  const menus = [
    {
      title: 'Kategori Quiz',
      desc: 'Kelola kategori, ikon, dan deskripsi kuis.',
      path: '/admin/categories',
      color: '#ff2e93'
    },
    {
      title: 'Bank Soal',
      desc: 'Tambah, edit, atau hapus soal dan pilihan jawaban.',
      path: '/admin/questions',
      color: '#8a2be2'
    },
    {
      title: 'Manajemen Pengguna',
      desc: 'Kelola peran pengguna dan akses admin.',
      path: '/admin/users',
      color: '#3b82f6'
    }
  ];


  return (
    <div className="container">
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        marginBottom: '40px' 
      }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '8px' }}>
            Admin Dashboard
          </h1>
          <p className="text-muted" style={{ fontSize: '16px' }}>
            Kelola konten aplikasi kuis Anda di sini.
          </p>
        </div>

        <button 
          onClick={() => navigate('/')} 
          className="btn btn-outline"
        >
          ← Lihat Web
        </button>
      </div>

      {/* Menu Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
        gap: '30px' 
      }}>
        {menus.map((menu) => (
          <div 
            key={menu.path}
            className="card" 
            style={{ 
              padding: '40px', 
              cursor: 'pointer',
              transition: 'all 0.2s'
            }} 
            onClick={() => navigate(menu.path)}
          >
            <h2 style={{ 
              fontSize: '24px', 
              fontWeight: '700', 
              marginBottom: '12px' 
            }}>

              {menu.title}
            </h2>

            <p style={{ 
              fontSize: '16px', 
              lineHeight: '1.6', 
              color: '#64748b',
              marginBottom: '30px' 
            }}>
              {menu.desc}
            </p>

            <div style={{ 
              fontWeight: '700', 
              color: menu.color, 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px' 
            }}>
              Kelola Sekarang →
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminDashboard;