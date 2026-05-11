import React, { useState } from 'react';
import { Lock, LogIn, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Login = ({ setAuth }: { setAuth: (val: boolean) => void }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple secure password for Shreeji Furniture Admin
    if (password === 'shreeji@admin') {
      setAuth(true);
      localStorage.setItem('shreeji_admin', 'true');
      navigate('/overview');
    } else {
      setError('Incorrect password. Access denied.');
    }
  };

  return (
    <div className="page-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
      <div className="card" style={{ maxWidth: '400px', width: '100%', textAlign: 'center' }}>
        <div className="stat-icon" style={{ backgroundColor: '#fef2f2', color: '#dc2626', margin: '0 auto 1.5rem' }}>
          <Lock size={24} />
        </div>
        <h2>Admin Access</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Please enter the administrator password to access business tools.</p>
        
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          {error && <p style={{ color: '#dc2626', fontSize: '0.875rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}><ShieldAlert size={16}/> {error}</p>}
          
          <button type="submit" className="btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <LogIn size={18} /> Login to Panel
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
