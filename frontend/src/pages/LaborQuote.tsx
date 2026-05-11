import React, { useState, useEffect } from 'react';
import { Hammer, Plus, Trash2, Download, Save, MessageCircle, Percent, ChevronRight, Home, Info, CheckCircle2, IndianRupee } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

interface LaborItem {
  id: string;
  room_name: string;
  item_name: string;
  description: string;
  length: number;
  width: number;
  quantity: number;
  unit: string;
  rate: number;
  total: number;
}

const LaborQuote = () => {
  const [step, setStep] = useState(1);
  const [clientName, setClientName] = useState('');
  const [bhk, setBhk] = useState('3 BHK');
  const [tier, setTier] = useState('Standard');
  const [items, setItems] = useState<LaborItem[]>([]);
  const [laborRates, setLaborRates] = useState<any[]>([]);
  const [selectedRateId, setSelectedRateId] = useState<string>('');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [discountType, setDiscountType] = useState<'Amount' | 'Percentage'>('Amount');

  const bhkOptions = ['1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Duplex/Villa'];
  const tiers = [
    { name: 'Essential', desc: 'Labor only for basics (Kitchen + 2 rooms)' },
    { name: 'Standard', desc: 'Labor for full home (Kitchen + All rooms + POP)' },
    { name: 'Luxury', desc: 'Labor for premium finishes + Custom wood work' }
  ];

  const commonItems = [
    'Modular Kitchen', 'Living Room Unit', 'Master Bedroom', 'Children Bedroom', 
    'Dining Table', 'Shoe Cabinet', 'TV Unit', 'Wardrobe', 'Center Table', 
    'Dressing Table', 'False Ceiling (POP)', 'Cement Sheet Work', 'Painting Work'
  ];

  useEffect(() => {
    fetch('/api/labor-rates')
      .then(res => res.json())
      .then(data => setLaborRates(data));
  }, []);

  const applyPackage = () => {
    let baseTasks: any[] = [];
    
    // Logic to add default labor tasks based on BHK and Tier
    if (tier === 'Essential' || tier === 'Standard' || tier === 'Luxury') {
      baseTasks.push({ name: 'Kitchen Furniture (Modular)', w: 8, h: 7, room: 'Kitchen' });
      baseTasks.push({ name: 'Carpentry (Hinged Wardrobe)', w: 6, h: 7, room: 'Master Bed' });
      if (bhk !== '1 BHK') baseTasks.push({ name: 'Carpentry (Hinged Wardrobe)', w: 5, h: 7, room: 'Bedroom 2' });
      if (tier !== 'Essential') baseTasks.push({ name: 'Painting (Premium Emulsion)', w: 10, h: 10, room: 'Living Room' });
    }

    const newItems = baseTasks.map(bt => {
      const rateObj = laborRates.find(r => r.name === bt.name) || { rate: 450, unit: 'sq.ft' };
      return {
        id: Math.random().toString(36).substr(2, 9),
        room_name: bt.room,
        item_name: bt.name,
        description: 'Standard Labor',
        length: bt.w,
        width: bt.h,
        quantity: 1,
        unit: rateObj.unit,
        rate: rateObj.rate,
        total: bt.w * bt.h * rateObj.rate
      };
    });
    setItems(newItems);
    setStep(3);
  };

  const addLaborItem = () => {
    if (!selectedRateId) return;
    const rateObj = laborRates.find(r => r.id === Number(selectedRateId));
    if (!rateObj) return;

    const newItem: LaborItem = {
      id: Math.random().toString(36).substr(2, 9),
      room_name: 'Living Room',
      item_name: rateObj.name,
      description: '',
      length: 1,
      width: 1,
      quantity: 1,
      unit: rateObj.unit,
      rate: rateObj.rate,
      total: rateObj.rate
    };
    setItems([...items, newItem]);
    setSelectedRateId('');
  };

  const updateItem = (id: string, field: keyof LaborItem, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (updated.unit === 'sq.ft') {
          updated.total = (Number(updated.length) || 0) * (Number(updated.width) || 0) * (Number(updated.rate) || 0);
        } else {
          updated.total = (Number(updated.quantity) || 0) * (Number(updated.rate) || 0);
        }
        return updated;
      }
      return item;
    }));
  };

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const calculatedDiscount = discountType === 'Amount' ? discountValue : (subtotal * discountValue / 100);
  const grandTotal = subtotal - calculatedDiscount;

  const saveQuote = async () => {
    if (!clientName) return alert('Please enter client name');
    const quoteData = {
      client_name: clientName,
      project_name: 'Labor Only Work',
      total_amount: grandTotal,
      items: items.map(item => ({
        ...item,
        quantity: item.unit === 'sq.ft' ? item.length * item.width : item.quantity,
        amount: item.total
      }))
    };
    try {
      const res = await fetch('/api/quotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quoteData)
      });
      if (res.ok) alert('Labor Quote saved successfully!');
    } catch (err) { alert('Error saving quote'); }
  };

  const sendWhatsApp = () => {
    const message = `*SHREEJI FURNITURE - Labor Quote*%0A%0AHello ${clientName},%0ALabor summary for your ${bhk}:%0ASubtotal: ₹${subtotal.toLocaleString()}%0A` +
      (calculatedDiscount > 0 ? `Discount: ₹${calculatedDiscount.toLocaleString()}%0A` : '') +
      `*GRAND TOTAL: ₹${grandTotal.toLocaleString()}*%0A%0AQuality Craftsmanship.`;
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  const generatePDF = () => {
    const doc = new jsPDF() as any;
    doc.setFont('playfair', 'bold'); doc.setFontSize(24);
    doc.text('SHREEJI FURNITURE', 105, 25, { align: 'center' });
    doc.setFontSize(10); doc.text('LABOR-ONLY WORK QUOTATION', 105, 32, { align: 'center' });
    doc.setDrawColor(197, 160, 89); doc.line(20, 38, 190, 38);
    doc.text(`CLIENT: ${clientName.toUpperCase()}`, 20, 50);
    doc.text(`DATE: ${new Date().toLocaleDateString()}`, 150, 50);

    const tableData = items.map(item => [item.room_name, item.item_name, item.description, item.unit === 'sq.ft' ? `${item.length}x${item.width}` : item.quantity, `INR ${item.rate}`, `INR ${item.total.toLocaleString()}`]);
    doc.autoTable({ startY: 60, head: [['ROOM', 'ITEM NAME', 'DESCRIPTION', 'QTY/DIM', 'RATE (₹)', 'AMOUNT']], body: tableData, theme: 'plain', headStyles: { textColor: [197, 160, 89], fontStyle: 'bold' } });
    
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(11); doc.text(`Subtotal: INR ${subtotal.toLocaleString()}`, 130, finalY);
    if (calculatedDiscount > 0) doc.text(`Discount: - INR ${calculatedDiscount.toLocaleString()}`, 130, finalY + 7);
    doc.setFontSize(14); doc.setFont('helvetica', 'bold');
    doc.text(`GRAND TOTAL LABOR: INR ${grandTotal.toLocaleString()}`, 130, finalY + 16);
    doc.save(`SHREEJI_FURNITURE_LABOR_${clientName}.pdf`);
  };

  return (
    <div className="page-content">
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Labor Only Builder</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Step-by-step labor estimation for contractors & clients</p>
      </div>

      <div className="estimator-wizard">
        <div className="wizard-steps">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className={`step-item ${step >= s ? 'active' : ''}`}>
              <span>{s}</span>
              <p>{s === 1 ? 'Details' : s === 2 ? 'Template' : s === 3 ? 'Labor Tasks' : 'Result'}</p>
            </div>
          ))}
        </div>

        <div className="card wizard-card">
          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="section-title"><span>1</span> Client Identification</h2>
              <div style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Client Name</label>
                <input className="form-input" value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Enter Client Name" />
              </div>
              <button className="btn-primary" style={{ width: '100%' }} onClick={() => setStep(2)}>Next Step <ChevronRight size={18} /></button>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in">
              <h2 className="section-title"><span>2</span> Choose Labor Template</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Select a BHK type to auto-fill common labor tasks.</p>
              
              <label className="form-label">Configuration</label>
              <div className="options-grid" style={{ marginBottom: '2rem' }}>
                {bhkOptions.map(opt => (
                  <div key={opt} className={`option-item ${bhk === opt ? 'selected' : ''}`} onClick={() => setBhk(opt)}>
                    <Home size={20} /><span>{opt}</span>
                  </div>
                ))}
              </div>

              <label className="form-label">Service Level</label>
              <div className="tier-selector">
                {tiers.map(t => (
                  <div key={t.name} className={`tier-card ${tier === t.name ? 'selected' : ''}`} onClick={() => setTier(t.name)}>
                    <h3>{t.name}</h3><p>{t.desc}</p>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '3rem' }}>
                <button className="btn-select" style={{ flex: 1 }} onClick={() => setStep(3)}>Start with Empty Table</button>
                <button className="btn-primary" style={{ flex: 2 }} onClick={applyPackage}>Apply Template & Continue <ChevronRight size={18} /></button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 className="section-title" style={{ margin: 0 }}><span>3</span> Add/Edit Labor Tasks</h2>
                <div className="running-total-badge">
                  <p>Labor Total</p>
                  <h3>₹{subtotal.toLocaleString()}</h3>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
                <div style={{ flex: 1 }}>
                  <label className="form-label">Add Task</label>
                  <select className="form-input" value={selectedRateId} onChange={e => setSelectedRateId(e.target.value)}>
                    <option value="">-- Select Task --</option>
                    {laborRates.map(rate => <option key={rate.id} value={rate.id}>{rate.name} (₹{rate.rate})</option>)}
                  </select>
                </div>
                <button onClick={addLaborItem} className="btn-primary" style={{ height: '42px' }}><Plus size={18} /> Add</button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Room</th><th>Task</th><th style={{ width: '110px' }}>Qty / Dim</th><th>Rate</th><th>Total</th><th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(item => (
                      <tr key={item.id}>
                        <td><input className="form-input" style={{ width: '90px' }} value={item.room_name} onChange={e => updateItem(item.id, 'room_name', e.target.value)} /></td>
                        <td>
                          <select className="form-input" style={{ width: '150px' }} value={item.item_name} onChange={e => updateItem(item.id, 'item_name', e.target.value)}>
                            {commonItems.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                          </select>
                        </td>
                        <td>
                          {item.unit === 'sq.ft' ? (
                            <div style={{ display: 'flex', gap: '0.2rem' }}>
                              <input type="number" className="form-input" style={{ width: '45px' }} value={item.length} onChange={e => updateItem(item.id, 'length', e.target.value)} />
                              <span>×</span><input type="number" className="form-input" style={{ width: '45px' }} value={item.width} onChange={e => updateItem(item.id, 'width', e.target.value)} />
                            </div>
                          ) : ( <input type="number" className="form-input" value={item.quantity} onChange={e => updateItem(item.id, 'quantity', e.target.value)} /> )}
                        </td>
                        <td><input type="number" className="form-input" style={{ width: '60px' }} value={item.rate} onChange={e => updateItem(item.id, 'rate', e.target.value)} /></td>
                        <td style={{ fontWeight: 700, color: 'var(--accent-color)' }}>₹{item.total.toLocaleString()}</td>
                        <td><button onClick={() => setItems(items.filter(i=>i.id!==item.id))} className="btn-icon text-danger">×</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '3rem' }}>
                <button className="btn-select" style={{ flex: 1 }} onClick={() => setStep(2)}>Back</button>
                <button className="btn-primary" style={{ flex: 2 }} onClick={() => setStep(4)}>View Final Labor Quote <ChevronRight size={18} /></button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="animate-fade-in result-view">
              <div className="success-icon"><CheckCircle2 size={64} color="#10b981" /></div>
              <h2>Labor Quotation Summary</h2>
              <div className="price-display"><IndianRupee size={32} /><span>{grandTotal.toLocaleString()}</span></div>
              <div className="summary-list" style={{ maxWidth: '500px', margin: '0 auto 2.5rem' }}>
                <div className="summary-item"><span>Configuration</span> <strong>{bhk}</strong></div>
                <div className="summary-item"><span>Labor Subtotal</span> <strong>₹{subtotal.toLocaleString()}</strong></div>
                <div className="summary-item" style={{ color: '#dc2626' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 600 }}>Negotiated Discount</span>
                      <select className="form-input" style={{ width: '110px', fontSize: '0.75rem', height: '28px' }} value={discountType} onChange={(e) => setDiscountType(e.target.value as any)}>
                        <option value="Amount">Flat (₹)</option><option value="Percentage">Percent (%)</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <span>- {discountType === 'Percentage' ? '%' : '₹'}</span>
                      <input type="number" className="form-input" style={{ width: '80px', textAlign: 'right', color: '#dc2626', fontWeight: 700 }} value={discountValue} onChange={(e) => setDiscountValue(Number(e.target.value))} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="action-buttons-grid">
                <button onClick={saveQuote} className="btn-primary" style={{ background: '#10b981' }}><Save size={18} /> Save</button>
                <button onClick={sendWhatsApp} className="btn-primary" style={{ background: '#25D366' }}><MessageCircle size={18} /> WhatsApp</button>
                <button onClick={generatePDF} className="btn-primary"><Download size={18} /> PDF</button>
              </div>
              <button className="btn-select" style={{ marginTop: '1.5rem', width: '100%' }} onClick={() => { setStep(1); setItems([]); setDiscountValue(0); }}>Start New Labor Quote</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LaborQuote;
