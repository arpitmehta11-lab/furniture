import React, { useState, useEffect } from 'react';
import { FileText, Users, IndianRupee, Clock, RefreshCw, Trash2, Search } from 'lucide-react';

interface Quotation {
  id: number;
  client_name: string;
  project_name: string;
  total_amount: number;
  status: string;
  created_at: string;
}

const Dashboard = () => {
  const [quotes, setQuotes] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchQuotes = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/quotations');
      const data = await res.json();
      setQuotes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setQuotes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this quotation?')) return;
    
    try {
      const res = await fetch(`/api/quotations/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setQuotes(quotes.filter(q => q.id !== id));
      } else {
        alert('Failed to delete quotation');
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert('Error deleting quotation');
    }
  };

  useEffect(() => {
    fetchQuotes();
  }, []);

  const filteredQuotes = quotes.filter(quote => 
    quote.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (quote.project_name && quote.project_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const stats = [
    { label: 'Total Quotes', value: quotes.length, icon: <FileText className="text-primary" />, bg: '#fdfbf7' },
    { label: 'Active Projects', value: quotes.filter(q => q.status === 'draft').length, icon: <Clock style={{color: '#c5a059'}} />, bg: '#fdfbf7' },
    { label: 'Total Revenue', value: `₹${quotes.reduce((acc, q) => acc + (Number(q.total_amount) || 0), 0).toLocaleString()}`, icon: <IndianRupee style={{color: '#10b981'}} />, bg: '#ecfdf5' },
    { label: 'Unique Clients', value: [...new Set(quotes.map(q => q.client_name))].length, icon: <Users style={{color: '#8b5cf6'}} />, bg: '#f5f3ff' },
  ];

  return (
    <div className="page-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Business Dashboard</h1>
        <button onClick={fetchQuotes} className="btn-icon text-primary" title="Refresh Data">
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>
      
      <div className="stats-grid">
        {stats.map((stat, i) => (
          <div key={i} className="card stat-card" style={{ borderLeft: i < 2 ? '4px solid var(--accent-color)' : '4px solid #10b981' }}>
            <div className="stat-icon" style={{ backgroundColor: stat.bg }}>
              {stat.icon}
            </div>
            <div className="stat-info">
              <p className="stat-label">{stat.label}</p>
              <p className="stat-value">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>Recent Quotations</h2>
          <div style={{ position: 'relative', width: '300px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              className="form-input" 
              placeholder="Search by client or project..." 
              style={{ paddingLeft: '40px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="card" style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Client Name</th>
                <th>Project Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date Generated</th>
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>Loading data...</td></tr>
              ) : filteredQuotes.length > 0 ? (
                filteredQuotes.map(quote => (
                  <tr key={quote.id}>
                    <td style={{ fontWeight: 600 }}>{quote.client_name}</td>
                    <td>{quote.project_name}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-color)' }}>₹{(Number(quote.total_amount) || 0).toLocaleString()}</td>
                    <td>
                      <span className={`status-badge status-${quote.status}`}>
                        {quote.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{new Date(quote.created_at).toLocaleDateString('en-IN')}</td>
                    <td style={{ textAlign: 'center' }}>
                      <button 
                        onClick={() => handleDelete(quote.id)} 
                        className="btn-icon text-danger" 
                        title="Delete Quote"
                        style={{ margin: '0 auto' }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#94a3b8', padding: '4rem' }}>
                    {searchTerm ? "No quotations match your search." : "No quotations found. Use the Packages or Labor tabs to create your first quote."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
