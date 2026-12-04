import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Report from './pages/Report';

// Protected Route Component
const ProtectedRoute = ({ children, isAuthenticated }) => {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const isAuthenticated = !!user;

  const location = useLocation();

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const handleAuth = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  return (
    <div className="relative min-h-screen bg-slate-50 flex flex-col items-center overflow-x-hidden">
      {/* Subtle Animated Background Elements for Light Theme */}
      <div className="absolute top-0 -left-4 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-60 animate-blob pointer-events-none"></div>
      <div className="absolute top-0 -right-4 w-96 h-96 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-60 animate-blob animation-delay-2000 pointer-events-none"></div>
      <div className="absolute -bottom-8 left-20 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-60 animate-blob animation-delay-4000 pointer-events-none"></div>

      <div className="w-full max-w-7xl mx-auto px-6 py-8 relative z-10 flex-1 flex flex-col">
        {/* Navigation Bar */}
        <nav className="flex items-center justify-between mb-16 glass-panel rounded-2xl px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/30">
              ID
            </div>
            <Link to="/" className="text-2xl font-extrabold tracking-tight text-slate-800">IDENTIFY</Link>
          </div>
          <div className="flex gap-6 items-center">
            <Link to="/upload" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors py-2">Analyze</Link>
            <Link to="/dashboard" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors py-2">Dashboard</Link>
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="text-sm font-bold px-5 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-red-200 hover:bg-red-50 hover:text-red-600 text-slate-600 transition-all cursor-pointer"
              >
                Logout
              </button>
            ) : (
              <Link to="/login" className="text-sm font-bold px-5 py-2.5 rounded-xl text-white bg-slate-900 hover:bg-slate-800 transition-all shadow-md">Login</Link>
            )}
          </div>
        </nav>

        {/* Routes */}
        <main className="flex-1 flex flex-col w-full h-full">
          <Routes>
            <Route path="/" element={<Home isAuthenticated={isAuthenticated} />} />
            <Route path="/login" element={<Auth defaultMode="login" setAuth={handleAuth} />} />
            <Route path="/register" element={<Auth defaultMode="register" setAuth={handleAuth} />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute isAuthenticated={isAuthenticated}>
                  <Dashboard user={user} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/upload"
              element={
                <ProtectedRoute isAuthenticated={isAuthenticated}>
                  <Upload />
                </ProtectedRoute>
              }
            />
            <Route
              path="/report"
              element={
                <ProtectedRoute isAuthenticated={isAuthenticated}>
                  <Report user={user} />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
