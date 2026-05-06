import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AppContext } from '../context/appContext';

function Home() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user, token, setToken } = useContext(AppContext);

  useEffect(() => {
    api.get('/categories')
      .then(res => {
        setCategories(res.data.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch (error) {
      console.error("Logout failed", error);
    } finally {
      setToken(null);
      navigate('/login');
    }
  };


  const startQuiz = (id) => {
    navigate(`/quiz/${id}`);
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '100px' }}>
        <h2 className="text-muted">Memuat kategori...</h2>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Navbar / Auth Header */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '20px 0', gap: '15px', alignItems: 'center' }}>
        {user ? (
          <>
            <span style={{ fontWeight: '600' }}>Hello, {user.name}</span>
            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '8px 15px' }}>Logout</button>
          </>
        ) : (
          <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ padding: '8px 20px' }}>Login</button>
        )}
      </div>

      {/* Hero Section */}
      <div className="hero-section" style={{ textAlign: 'center', padding: '40px 0' }}>
        <h1 className="text-gradient" style={{ fontSize: '42px', fontWeight: '800', marginBottom: '10px' }}>
          Quiz App
        </h1>
        <p className="text-muted" style={{ fontSize: '18px', marginBottom: '40px' }}>
          Pilih kategori yang ingin kamu kerjakan
        </p>
      </div>

      {/* Category Grid */}
      <div className="category-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {categories.map(cat => (
          <div key={cat.id} className="card category-card" style={{ padding: '30px' }}>
            <h3 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '10px' }}>{cat.name}</h3>
            <p className="text-muted" style={{ marginBottom: '25px', lineHeight: '1.6' }}>{cat.description}</p>
            
            <button 
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => startQuiz(cat.id)}
            >
              Mulai Quiz
            </button>
          </div>
        ))}
      </div>

      {/* Admin Link */}
      <div style={{ marginTop: '60px', textAlign: 'center', paddingBottom: '40px' }}>
        <button 
          onClick={() => navigate('/admin')}
          className="btn btn-outline"
          style={{ fontSize: '14px', padding: '8px 20px' }}
        >
          ⚙️ Admin Panel
        </button>
      </div>
    </div>
  );
}


export default Home;