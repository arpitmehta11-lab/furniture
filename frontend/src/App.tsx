import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { LayoutDashboard, FileText, Settings, Hammer, Package, Calculator, UserCheck, Zap, Home as HomeIcon, Image, Lock, LogOut, Layout } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import LaborRates from './pages/LaborRates';
import QuoteBuilder from './pages/QuoteBuilder';
import Estimator from './pages/Packages';
import QuickCalculator from './pages/QuickCalculator';
import LaborQuote from './pages/LaborQuote';
import Home from './pages/Home';
import Portfolio from './pages/Portfolio';
import Login from './pages/Login';
import ManageShowcase from './pages/ManageShowcase';
import Projects from './pages/Projects';

function App() {
  const [isAdmin, setIsAdmin] = useState(localStorage.getItem('shreeji_admin') === 'true');

  // Sync state with localStorage changes (for better reliability)
  useEffect(() => {
    const checkAuth = () => {
      setIsAdmin(localStorage.getItem('shreeji_admin') === 'true');
    };
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const handleLogout = () => {
    setIsAdmin(false);
    localStorage.removeItem('shreeji_admin');
    window.location.href = '/'; // Force a clean redirect to home
  };

  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    if (!isAdmin) return <Navigate to="/login" replace />;
    return <>{children}</>;
  };

  return (
    <Router>
      <div className="app-container">
        <aside className="sidebar">
          <div className="sidebar-header">
            <h2>SHREEJI FURNITURE</h2>
          </div>
          
          <nav className="sidebar-nav">
            <div className="nav-section-label">PUBLIC WEBSITE</div>
            <Link to="/" className="nav-item">
              <HomeIcon size={20} />
              <span>Home Page</span>
            </Link>
            <Link to="/portfolio" className="nav-item">
              <Image size={20} />
              <span>Our Showcase</span>
            </Link>
            <Link to="/projects" className="nav-item">
              <Layout size={20} />
              <span>Our Projects</span>
            </Link>
            <Link to="/packages" className="nav-item">
              <Calculator size={20} />
              <span>Get Estimate</span>
            </Link>

            <div className="nav-section-label" style={{ marginTop: '1.5rem' }}>BUSINESS TOOLS</div>
            {!isAdmin ? (
              <Link to="/login" className="nav-item" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <Lock size={20} />
                <span>Admin Login</span>
              </Link>
            ) : (
              <>
                <Link to="/overview" className="nav-item">
                  <LayoutDashboard size={20} />
                  <span>Dashboard</span>
                </Link>
                <Link to="/labor-quote" className="nav-item">
                  <UserCheck size={20} />
                  <span>Labor Quote</span>
                </Link>
                <Link to="/calculator" className="nav-item">
                  <Zap size={20} />
                  <span>Quick Calc</span>
                </Link>
                <Link to="/furniture" className="nav-item">
                  <FileText size={20} />
                  <span>Custom Quote</span>
                </Link>
                <Link to="/labor" className="nav-item">
                  <Settings size={20} />
                  <span>Rate Card</span>
                </Link>
                <Link to="/manage-showcase" className="nav-item">
                  <Image size={20} />
                  <span>Manage Showcase</span>
                </Link>
                
                {/* Logout Button with clearer styling */}
                <div 
                  onClick={handleLogout} 
                  className="nav-item" 
                  style={{ 
                    marginTop: '2rem', 
                    cursor: 'pointer', 
                    color: '#f87171', // Light red for logout
                    border: '1px solid rgba(248, 113, 113, 0.2)',
                    background: 'rgba(248, 113, 113, 0.05)'
                  }}
                >
                  <LogOut size={20} />
                  <span style={{ fontWeight: 600 }}>Logout Admin</span>
                </div>
              </>
            )}
          </nav>
        </aside>
        
        <main className="main-content">
          <header className="top-header">
            <div className="search-bar" style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Shreeji Furniture | {isAdmin ? 'Administrator Panel' : 'Premium Home Interiors'}
            </div>
            {isAdmin && (
              <div className="user-profile" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600 }}>
                <div style={{ width: '32px', height: '32px', background: 'var(--accent-color)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.75rem' }}>SF</div>
                Admin Mode
              </div>
            )}
          </header>
          
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/packages" element={<Estimator />} />
            <Route path="/login" element={<Login setAuth={setIsAdmin} />} />

            <Route path="/overview" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/labor-quote" element={<ProtectedRoute><LaborQuote /></ProtectedRoute>} />
            <Route path="/calculator" element={<ProtectedRoute><QuickCalculator /></ProtectedRoute>} />
            <Route path="/furniture" element={<ProtectedRoute><QuoteBuilder /></ProtectedRoute>} />
            <Route path="/turnkey" element={<ProtectedRoute><QuoteBuilder /></ProtectedRoute>} />
            <Route path="/labor" element={<ProtectedRoute><LaborRates /></ProtectedRoute>} />
            <Route path="/manage-showcase" element={<ProtectedRoute><ManageShowcase /></ProtectedRoute>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
