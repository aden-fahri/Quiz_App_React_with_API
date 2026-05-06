import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AppContext } from './context/appContext';
import Home from './pages/Home';
import Quiz from './pages/Quiz';
import Result from './pages/Result';
import AdminDashboard from './pages/Admin/AdminDashboard';
import CategoryManage from './pages/Admin/CategoryManage';
import QuestionManage from './pages/Admin/QuestionManage';
import UserManage from './pages/Admin/UserManage';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

function App() {
  const { token, user } = useContext(AppContext);

  // Helper to check if user is admin
  const isAdmin = token && user && user.role === 'admin';

  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/quiz/:categoryId" element={<Quiz />} />
          <Route path="/result/:resultId" element={<Result />} />
          
          {/* Auth Routes */}
          <Route path="/login" element={token ? <Navigate to="/" /> : <Login />} />
          <Route path="/register" element={token ? <Navigate to="/" /> : <Register />} />

          {/* Admin Routes (Protected - Must be Admin) */}
          <Route 
            path="/admin" 
            element={isAdmin ? <AdminDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/categories" 
            element={isAdmin ? <CategoryManage /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/questions" 
            element={isAdmin ? <QuestionManage /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/users" 
            element={isAdmin ? <UserManage /> : <Navigate to="/login" />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;