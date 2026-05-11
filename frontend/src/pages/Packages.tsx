import React, { useState, useEffect } from 'react';
import { Layout, CheckCircle2, ChevronRight, Download, MessageCircle, Save, IndianRupee, Home, Zap, Brush, Plus, Trash2, Ruler, Percent } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

interface CustomItem {
  id: string;
  room_name: string;
  name: string;
  description: string;
  length: number;
  width: number;
  quantity: number;
  unit: string;
  rate: number;
  total: number;
}

const Estimator = () => {
  const [step, setStep] = useState(1);
  const [clientName, setClientName] = useState('');
  const [bhk, setBhk] = useState('3 BHK');
  const [tier, setTier] = useState('Standard');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [customItems, setCustomItems] = useState<CustomItem[]>([]);
  const [laborRates, setLaborRates] = useState<any[]>([]);
  const [selectedRateId, setSelectedRateId] = useState('');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [discountType, setDiscountType] = useState<'Amount' | 'Percentage'>('Amount');

  useEffect(() => {
    fetch('/api/labor-rates')
      .then(res => res.json())
      .then(data => setLaborRates(data));
  }, []);

  const bhkOptions = ['1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Duplex/Villa'];
  const tiers = [
    { name: 'Essential', basePrice: 450000, desc: 'Quality woodwork & basics' },
    { name: 'Standard', basePrice: 850000, desc: 'Complete home interiors' },
    { name: 'Luxury', basePrice: 1500000, desc: 'High-end finishes & automation' }
  ];

  const addons = [
    { id: 'ceiling', name: 'False Ceiling', price: 85000, icon: <Layout size={20} /> },
    { id: 'painting', name: 'Premium Painting', price: 45000, icon: <Brush size={20} /> },
    { id: 'electrical', name: 'Smart Lighting', price: 35000, icon: <Zap size={20} /> },
    { id: 'kitchen_upgrade', name: 'Acrylic Kitchen Upgrade', price: 65000, icon: <Home size={20} /> }
  ];

  const commonItems = [
    'Modular Kitchen', 'Living Room Unit', 'Master Bedroom', 'Children Bedroom', 
    'Dining Table', 'Shoe Cabinet', 'TV Unit', 'Wardrobe', 'Center Table', 
    'Dressing Table', 'False Ceiling (POP)', 'Cement Sheet Work', 'Painting Work'
  ];

  const toggleAddon = (id: string) => {
    setSelectedAddons(prev => prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]);
  };

  const addCustomItem = () => {
    if (!selectedRateId) return;
    const rateObj = laborRates.find(r => r.id === Number(selectedRateId));
    if (!rateObj) return;

    const newItem: CustomItem = {
      id: Math.random().toString(36).substr(2, 9),
      room_name: 'Living Room',
      name: rateObj.name,
      description: '',
      length: 1,
      width: 1,
      quantity: 1,
      unit: rateObj.unit,
      rate: rateObj.rate,
      total: rateObj.rate
    };
    setCustomItems([...customItems, newItem]);
    setSelectedRateId('');
  };

  const updateCustomItem = (id: string, field: keyof CustomItem, value: any) => {
    setCustomItems(customItems.map(item => {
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

  const subtotal = (() => {
    const base = tiers.find(t => t.name === tier)?.basePrice || 0;
    const bhkMultiplier = bhk === '1 BHK' ? 0.6 : bhk === '2 BHK' ? 0.8 : bhk === '3 BHK' ? 1.0 : bhk === '4 BHK' ? 1.3 : 1.8;
    const addonTotal = addons.filter(a => selectedAddons.includes(a.id)).reduce((s, a) => s + a.price, 0);
    const customTotal = customItems.reduce((s, i) => s + i.total, 0);
    return (base * bhkMultiplier) + addonTotal + customTotal;
  })();

  const calculatedDiscount = discountType === 'Amount' ? discountValue : (subtotal * discountValue / 100);
  const grandTotal = subtotal - calculatedDiscount;

  const saveQuote = async () => {
    if (!clientName) return alert('Please enter client name');
    const quoteData = {
      client_name: clientName,
      project_name: `${bhk} ${tier} Project`,
      total_amount: grandTotal,
      items: [
        { room_name: 'Package', item_name: `${bhk} ${tier} Base`, description: 'Base configuration', quantity: 1, unit: 'pkg', rate: subtotal - customItems.reduce((s,i)=>s+i.total,0), amount: subtotal - customItems.reduce((s,i)=>s+i.total,0) },
        ...customItems.map(i => ({ room_name: i.room_name, item_name: i.name, description: i.description, quantity: i.unit === 'sq.ft' ? i.length*i.width : i.quantity, unit: i.unit, rate: i.rate, amount: i.total }))
      ]
    };
    try {
      const res = await fetch('/api/quotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quoteData)
      });
      if (res.ok) alert('Estimate saved to dashboard!');
    } catch (err) { alert('Error saving estimate'); }
  };

  const sendWhatsApp = () => {
    const msg = `*SHREEJI FURNITURE ESTIMATE*%0A%0AHello ${clientName},%0AEstimate for your ${bhk} (${tier}):%0ASubtotal: ₹${subtotal.toLocaleString()}%0A` +
      (calculatedDiscount > 0 ? `Discount (${discountType === 'Percentage' ? discountValue + '%' : 'Flat'}): ₹${calculatedDiscount.toLocaleString()}%0A` : '') +
      `*GRAND TOTAL: ₹${grandTotal.toLocaleString()}*%0A%0AGenerated via Shreeji Estimator.`;
    window.open(`https://wa.me/?text=${msg}`, '_blank');
  };

  const generatePDF = () => {
    const doc = new jsPDF() as any;
    doc.setFont('playfair', 'bold'); doc.setFontSize(24);
    doc.text('SHREEJI FURNITURE', 105, 25, { align: 'center' });
    doc.setFontSize(10); doc.text('PROJECT ESTIMATION SUMMARY', 105, 32, { align: 'center' });
    doc.setDrawColor(197, 160, 89); doc.line(20, 38, 190, 38);
    doc.text(`CLIENT: ${clientName.toUpperCase()}`, 20, 50);
    doc.text(`DATE: ${new Date().toLocaleDateString()}`, 150, 50);

    const mainData = [
      ['Home Configuration', bhk],
      ['Quality Tier', tier],
      ['Standard Addons', selectedAddons.length > 0 ? addons.filter(a => selectedAddons.includes(a.id)).map(a => a.name).join(', ') : 'None']
    ];

    doc.autoTable({ startY: 60, head: [['CATEGORY', 'DETAILS']], body: mainData, theme: 'plain', headStyles: { textColor: [197, 160, 89], fontStyle: 'bold' } });
    let currentY = doc.lastAutoTable.finalY + 15;

    if (customItems.length > 0) {
      doc.setFontSize(12); doc.text('CUSTOM EXTRA WORK BREAKDOWN', 20, currentY);
      const extraData = customItems.map(i => [i.room_name, i.name, i.unit === 'sq.ft' ? `${i.length}x${i.width}` : i.quantity, i.unit, `INR ${i.rate}`, `INR ${i.total.toLocaleString()}`]);
      doc.autoTable({ startY: currentY + 5, head: [['ROOM', 'ITEM', 'QTY/DIM', 'UNIT', 'RATE', 'AMOUNT']], body: extraData, theme: 'striped', headStyles: { fillColor: [30, 41, 59] } });
      currentY = doc.lastAutoTable.finalY + 15;
    }

    doc.setDrawColor(197, 160, 89); doc.line(130, currentY, 190, currentY);
    doc.setFontSize(11);
    doc.text(`Subtotal: INR ${subtotal.toLocaleString()}`, 130, currentY + 10);
    if (calculatedDiscount > 0) {
      const discountText = discountType === 'Percentage' ? `Discount (${discountValue}%):` : 'Discount (Flat):';
      doc.text(`${discountText} - INR ${calculatedDiscount.toLocaleString()}`, 130, currentY + 17);
    }
    doc.setFontSize(14); doc.setFont('helvetica', 'bold');
    doc.text(`GRAND TOTAL: INR ${grandTotal.toLocaleString()}`, 130, currentY + (calculatedDiscount > 0 ? 27 : 20));
    doc.save(`SHREEJI_ESTIMATE_${clientName}.pdf`);
  };

  return (
    <div className="page-content">
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Project Estimator</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Step-by-step professional estimation for Gujarat market</p>
      </div>

      <div className="estimator-wizard">
        <div className="wizard-steps">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className={`step-item ${step >= s ? 'active' : ''}`}>
              <span>{s}</span>
              <p>{s === 1 ? 'Details' : s === 2 ? 'Finishes' : s === 3 ? 'Extra Work' : 'Result'}</p>
            </div>
          ))}
        </div>

        <div className="card wizard-card">
          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="section-title"><span>1</span> Tell us about your home</h2>
              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label">Client Name</label>
                <input className="form-input" value={clientName} onChange={e => setClientName(e.target.value)} placeholder="e.g. Rajesh Bhai" />
              </div>
              <label className="form-label">Select BHK Type</label>
              <div className="options-grid">
                {bhkOptions.map(opt => (
                  <div key={opt} className={`option-item ${bhk === opt ? 'selected' : ''}`} onClick={() => setBhk(opt)}>
                    <Home size={24} />
                    <span>{opt}</span>
                  </div>
                ))}
              </div>
              <button className="btn-primary" style={{ marginTop: '2rem', width: '100%' }} onClick={() => setStep(2)}>Next Step <ChevronRight size={18} /></button>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                <h2 className="section-title" style={{ margin: 0 }}><span>2</span> Choose your finish & addons</h2>
                <div className="running-total-badge">
                  <p>Running Total</p>
                  <h3>₹{grandTotal.toLocaleString()}</h3>
                </div>
              </div>

              <label className="form-label">Project Tier</label>
              <div className="tier-selector">
                {tiers.map(t => (
                  <div key={t.name} className={`tier-card ${tier === t.name ? 'selected' : ''}`} onClick={() => setTier(t.name)}>
                    <h3>{t.name}</h3>
                    <p>{t.desc}</p>
                  </div>
                ))}
              </div>
              <label className="form-label" style={{ marginTop: '2rem' }}>Standard Add-on Services</label>
              <div className="addons-grid">
                {addons.map(a => (
                  <div key={a.id} className={`addon-pill ${selectedAddons.includes(a.id) ? 'selected' : ''}`} onClick={() => toggleAddon(a.id)}>
                    {a.icon}
                    <span>{a.name}</span>
                    <CheckCircle2 size={16} />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '3rem' }}>
                <button className="btn-select" style={{ flex: 1 }} onClick={() => setStep(1)}>Back</button>
                <button className="btn-primary" style={{ flex: 2 }} onClick={() => setStep(3)}>Next: Extra Work <ChevronRight size={18} /></button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in">
              <h2 className="section-title"><span>3</span> Add Custom Extra Work</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Add specific furniture or tasks that are not in the standard package.</p>
              
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
                <div style={{ flex: 1 }}>
                  <label className="form-label">Select Task / Material</label>
                  <select className="form-input" value={selectedRateId} onChange={e => setSelectedRateId(e.target.value)}>
                    <option value="">-- Choose work to add --</option>
                    {laborRates.map(rate => <option key={rate.id} value={rate.id}>{rate.name} (₹{rate.rate}/{rate.unit})</option>)}
                  </select>
                </div>
                <button onClick={addCustomItem} className="btn-primary" style={{ height: '42px' }}><Plus size={18} /> Add</button>
              </div>

              {customItems.length > 0 && (
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table" style={{ border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                    <thead>
                      <tr>
                        <th>Room</th><th>Item Name</th><th>Description</th><th style={{ width: '110px' }}>Qty / Dim</th><th style={{ width: '90px' }}>Rate (₹)</th><th>Amount</th><th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {customItems.map(item => (
                        <tr key={item.id}>
                          <td><input className="form-input" style={{ minWidth: '100px' }} value={item.room_name} onChange={e => updateCustomItem(item.id, 'room_name', e.target.value)} /></td>
                          <td>
                            <select className="form-input" style={{ minWidth: '150px' }} value={item.name} onChange={e => updateCustomItem(item.id, 'name', e.target.value)}>
                              <option value="">-- Select Item --</option>
                              {commonItems.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                          </td>
                          <td><input className="form-input" style={{ minWidth: '150px' }} value={item.description} onChange={e => updateCustomItem(item.id, 'description', e.target.value)} /></td>
                          <td>
                            {item.unit === 'sq.ft' ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                <input type="number" className="form-input" style={{ width: '45px', padding: '0.2rem' }} value={item.length} onChange={e => updateCustomItem(item.id, 'length', e.target.value)} />
                                <span>×</span>
                                <input type="number" className="form-input" style={{ width: '45px', padding: '0.2rem' }} value={item.width} onChange={e => updateCustomItem(item.id, 'width', e.target.value)} />
                              </div>
                            ) : ( <input type="number" className="form-input" value={item.quantity} onChange={e => updateCustomItem(item.id, 'quantity', e.target.value)} /> )}
                          </td>
                          <td><input type="number" className="form-input" value={item.rate} onChange={e => updateCustomItem(item.id, 'rate', e.target.value)} /></td>
                          <td style={{ fontWeight: 700, color: 'var(--accent-color)' }}>₹{item.total.toLocaleString()}</td>
                          <td><button onClick={() => setCustomItems(customItems.filter(i=>i.id!==item.id))} className="btn-icon text-danger"><Trash2 size={16}/></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div style={{ display: 'flex', gap: '1rem', marginTop: '3rem' }}>
                <button className="btn-select" style={{ flex: 1 }} onClick={() => setStep(2)}>Back</button>
                <button className="btn-primary" style={{ flex: 2 }} onClick={() => setStep(4)}>View Final Estimate <ChevronRight size={18} /></button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="animate-fade-in result-view">
              <div className="success-icon"><CheckCircle2 size={64} color="#10b981" /></div>
              <h2>Final Quotation Summary</h2>
              <div className="price-display"><IndianRupee size={32} /><span>{grandTotal.toLocaleString()}</span></div>
              
              <div className="summary-list" style={{ maxWidth: '500px', margin: '0 auto 2.5rem' }}>
                <div className="summary-item"><span>Configuration</span> <strong>{bhk}</strong></div>
                <div className="summary-item"><span>Quality Tier</span> <strong>{tier}</strong></div>
                <div className="summary-item"><span>Subtotal (Before Discount)</span> <strong>₹{subtotal.toLocaleString()}</strong></div>
                
                <div className="summary-item" style={{ color: '#dc2626', borderBottom: '2px solid #e2e8f0', paddingBottom: '1rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 600 }}>Discount (Bargain)</span>
                      <select 
                        className="form-input" 
                        style={{ width: '110px', fontSize: '0.75rem', height: '28px' }}
                        value={discountType}
                        onChange={(e) => setDiscountType(e.target.value as any)}
                      >
                        <option value="Amount">Flat (₹)</option>
                        <option value="Percentage">Percent (%)</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <span>- {discountType === 'Percentage' ? '%' : '₹'}</span>
                      <input 
                        type="number" 
                        className="form-input" 
                        style={{ width: '80px', textAlign: 'right', color: '#dc2626', fontWeight: 700 }} 
                        value={discountValue} 
                        onChange={(e) => setDiscountValue(Number(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="action-buttons-grid">
                <button onClick={saveQuote} className="btn-primary" style={{ background: '#10b981' }}><Save size={18} /> Save</button>
                <button onClick={sendWhatsApp} className="btn-primary" style={{ background: '#25D366' }}><MessageCircle size={18} /> WhatsApp</button>
                <button onClick={generatePDF} className="btn-primary"><Download size={18} /> PDF</button>
              </div>
              <button className="btn-select" style={{ marginTop: '1.5rem', width: '100%' }} onClick={() => { setStep(1); setCustomItems([]); setSelectedAddons([]); setDiscountValue(0); }}>Start New Project</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Estimator;
