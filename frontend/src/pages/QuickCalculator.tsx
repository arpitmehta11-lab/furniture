import React, { useState, useEffect } from 'react';
import { Calculator, Plus, Trash2, Ruler } from 'lucide-react';

interface LaborRate {
  id: number;
  name: string;
  unit: string;
  rate: number;
  category: string;
}

interface CalcItem {
  id: string;
  rateId: number;
  name: string;
  length: number;
  width: number;
  quantity: number;
  unit: string;
  rate: number;
  total: number;
}

const QuickCalculator = () => {
  const [availableRates, setAvailableRates] = useState<LaborRate[]>([]);
  const [items, setItems] = useState<CalcItem[]>([]);
  const [selectedRateId, setSelectedRateId] = useState<string>('');

  useEffect(() => {
    fetch('/api/labor-rates')
      .then(res => res.json())
      .then(data => setAvailableRates(data));
  }, []);

  const addItem = () => {
    if (!selectedRateId) return;
    
    const rateObj = availableRates.find(r => r.id === Number(selectedRateId));
    if (!rateObj) return;

    const newItem: CalcItem = {
      id: Math.random().toString(36).substr(2, 9),
      rateId: rateObj.id,
      name: rateObj.name,
      length: 1,
      width: 1,
      quantity: 1,
      unit: rateObj.unit,
      rate: rateObj.rate,
      total: rateObj.rate // Initial total
    };

    setItems([...items, newItem]);
    setSelectedRateId('');
  };

  const updateItem = (id: string, field: keyof CalcItem, value: number) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (updated.unit === 'sq.ft') {
          updated.total = updated.length * updated.width * updated.rate;
        } else {
          updated.total = updated.quantity * updated.rate;
        }
        return updated;
      }
      return item;
    }));
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const grandTotal = items.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="page-content">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <div className="stat-icon" style={{ backgroundColor: '#fdfbf7', color: 'var(--accent-color)', border: '1px solid var(--accent-color)' }}>
          <Calculator size={24} />
        </div>
        <h1>Quick Unit Calculator</h1>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginBottom: '2rem' }}>
          <div style={{ flex: 1 }}>
            <label className="form-label">Select Task / Item</label>
            <select 
              className="form-input" 
              value={selectedRateId} 
              onChange={e => setSelectedRateId(e.target.value)}
            >
              <option value="">-- Choose from Gujarat Rate Card --</option>
              {availableRates.map(rate => (
                <option key={rate.id} value={rate.id}>
                  {rate.name} (₹{rate.rate}/{rate.unit})
                </option>
              ))}
            </select>
          </div>
          <button onClick={addItem} className="btn-primary" style={{ height: '42px' }}>
            <Plus size={18} /> Add to Calculation
          </button>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Task</th>
              <th>Unit</th>
              <th>Dimensions (ft) / Qty</th>
              <th>Rate</th>
              <th>Total Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td style={{ fontWeight: 600 }}>{item.name}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{item.unit}</td>
                <td>
                  {item.unit === 'sq.ft' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input 
                        type="number" 
                        className="form-input" 
                        style={{ width: '70px' }} 
                        value={item.length}
                        onChange={e => updateItem(item.id, 'length', Number(e.target.value))}
                      />
                      <span>×</span>
                      <input 
                        type="number" 
                        className="form-input" 
                        style={{ width: '70px' }} 
                        value={item.width}
                        onChange={e => updateItem(item.id, 'width', Number(e.target.value))}
                      />
                      <Ruler size={14} style={{ color: '#94a3b8' }} />
                    </div>
                  ) : (
                    <input 
                      type="number" 
                      className="form-input" 
                      style={{ width: '150px' }} 
                      value={item.quantity}
                      onChange={e => updateItem(item.id, 'quantity', Number(e.target.value))}
                    />
                  )}
                </td>
                <td>₹{item.rate}</td>
                <td style={{ fontWeight: 700, color: 'var(--accent-color)' }}>
                  ₹{item.total.toLocaleString()}
                </td>
                <td>
                  <button onClick={() => removeItem(item.id)} className="btn-icon text-danger">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                  Select a task above to start automatic calculations.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="grand-total-section">
          <p>ESTIMATED ADDITIONAL COST</p>
          <h2>₹{grandTotal.toLocaleString()}</h2>
        </div>
      </div>
    </div>
  );
};

export default QuickCalculator;
