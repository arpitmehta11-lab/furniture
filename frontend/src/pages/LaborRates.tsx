import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Save, X } from 'lucide-react';

interface LaborRate {
  id: number;
  name: string;
  unit: string;
  rate: number;
  category: string;
}

const LaborRates = () => {
  const [rates, setRates] = useState<LaborRate[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<LaborRate>>({});

  useEffect(() => {
    fetchRates();
  }, []);

  const fetchRates = async () => {
    try {
      const response = await fetch('/api/labor-rates');
      const data = await response.json();
      setRates(data);
    } catch (error) {
      console.error('Error fetching rates:', error);
    }
  };

  const startEdit = (rate: LaborRate) => {
    setEditingId(rate.id);
    setEditForm(rate);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async (id: number) => {
    try {
      await fetch(`/api/labor-rates/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      setEditingId(null);
      fetchRates();
    } catch (error) {
      console.error('Error saving rate:', error);
    }
  };

  return (
    <div className="page-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Labor Rates</h1>
        <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={18} /> Add New Rate
        </button>
      </div>

      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Unit</th>
              <th>Rate (₹)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rates.map((rate) => (
              <tr key={rate.id}>
                <td>
                  {editingId === rate.id ? (
                    <input 
                      className="form-input"
                      value={editForm.name} 
                      onChange={e => setEditForm({...editForm, name: e.target.value})} 
                    />
                  ) : rate.name}
                </td>
                <td>
                  {editingId === rate.id ? (
                    <input 
                      className="form-input"
                      value={editForm.category} 
                      onChange={e => setEditForm({...editForm, category: e.target.value})} 
                    />
                  ) : rate.category}
                </td>
                <td>
                  {editingId === rate.id ? (
                    <input 
                      className="form-input"
                      value={editForm.unit} 
                      onChange={e => setEditForm({...editForm, unit: e.target.value})} 
                    />
                  ) : rate.unit}
                </td>
                <td>
                  {editingId === rate.id ? (
                    <input 
                      type="number"
                      className="form-input"
                      value={editForm.rate} 
                      onChange={e => setEditForm({...editForm, rate: Number(e.target.value)})} 
                    />
                  ) : `₹${rate.rate}`}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {editingId === rate.id ? (
                      <>
                        <button onClick={() => saveEdit(rate.id)} className="btn-icon text-success"><Save size={18} /></button>
                        <button onClick={cancelEdit} className="btn-icon text-danger"><X size={18} /></button>
                      </>
                    ) : (
                      <button onClick={() => startEdit(rate)} className="btn-icon text-primary"><Edit2 size={18} /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LaborRates;
