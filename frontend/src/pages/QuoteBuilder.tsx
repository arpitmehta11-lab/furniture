import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Download, Save, MessageCircle, Calculator, Info, Percent, ChevronRight, Home, Layout, Zap, Brush } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

interface QuoteItem {
  id: string;
  room_name: string;
  item_name: string;
  plywood_type: 'Commercial' | 'Marine';
  finish_type: 'Laminate' | 'Acrylic' | 'Veneer';
  length: number;
  height: number;
  area: number;
  labor_rate: number;
  material_rate: number;
  amount: number;
}

const QuoteBuilder = () => {
  const [step, setStep] = useState(1);
  const [clientName, setClientName] = useState('');
  const [projectName, setProjectName] = useState('');
  const [bhk, setBhk] = useState('3 BHK');
  const [tier, setTier] = useState('Standard');
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [discountType, setDiscountType] = useState<'Amount' | 'Percentage'>('Amount');

  const commonItems = [
    'Wardrobe', 'Bed (King Size)', 'Bed (Queen Size)', 'TV Unit', 'Modular Kitchen',
    'Shoe Cabinet', 'Study Table', 'Center Table', 'Dressing Table', 'Wall Paneling'
  ];

  const bhkOptions = ['1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Duplex/Villa'];
  const tiers = [
    { name: 'Essential', desc: 'Basics: Kitchen + 2 Wardrobes' },
    { name: 'Standard', desc: 'Full Home: Kitchen + All Wardrobes + TV Unit' },
    { name: 'Luxury', desc: 'Premium: High-end finishes + Paneling + Decor' }
  ];

  const baseRates: any = {
    Wardrobe: { labor: 450, commercial: 1450, marine: 2000 },
    'Bed (King Size)': { labor: 450, commercial: 1400, marine: 1900 },
    'Bed (Queen Size)': { labor: 450, commercial: 1350, marine: 1800 },
    'TV Unit': { labor: 500, commercial: 1300, marine: 1850 },
    'Modular Kitchen': { labor: 600, commercial: 1600, marine: 2200 },
    'Shoe Cabinet': { labor: 450, commercial: 1200, marine: 1600 },
    'Study Table': { labor: 450, commercial: 1100, marine: 1550 },
    'Center Table': { labor: 450, commercial: 1000, marine: 1400 },
    'Dressing Table': { labor: 450, commercial: 1250, marine: 1700 },
    'Wall Paneling': { labor: 350, commercial: 800, marine: 1200 }
  };

  const applyPackage = () => {
    let baseItems: any[] = [];
    const ply = tier === 'Luxury' ? 'Marine' : 'Commercial';
    
    if (tier === 'Essential' || tier === 'Standard' || tier === 'Luxury') {
      baseItems.push({ name: 'Modular Kitchen', w: 8, h: 7, room: 'Kitchen' });
      baseItems.push({ name: 'Wardrobe', w: 6, h: 7, room: 'Master Bed' });
      if (bhk !== '1 BHK') baseItems.push({ name: 'Wardrobe', w: 5, h: 7, room: 'Bedroom 2' });
      if (tier !== 'Essential') baseItems.push({ name: 'TV Unit', w: 6, h: 4, room: 'Living Room' });
    }

    const newItems = baseItems.map(bi => {
      const rates = baseRates[bi.name] || baseRates['Wardrobe'];
      const mRate = ply === 'Commercial' ? rates.commercial : rates.marine;
      return {
        id: Math.random().toString(36).substr(2, 9),
        room_name: bi.room,
        item_name: bi.name,
        plywood_type: ply,
        finish_type: 'Laminate',
        length: bi.w,
        height: bi.h,
        area: bi.w * bi.h,
        labor_rate: rates.labor,
        material_rate: mRate,
        amount: bi.w * bi.h * (rates.labor + mRate)
      };
    });
    setItems(newItems);
    setStep(3);
  };

  const addItem = () => {
    const defaultItem = 'Wardrobe';
    const newItem: QuoteItem = {
      id: Math.random().toString(36).substr(2, 9),
      room_name: 'Living Room',
      item_name: defaultItem,
      plywood_type: 'Commercial',
      finish_type: 'Laminate',
      length: 1,
      height: 1,
      area: 1,
      labor_rate: baseRates[defaultItem].labor,
      material_rate: baseRates[defaultItem].commercial,
      amount: baseRates[defaultItem].labor + baseRates[defaultItem].commercial
    };
    setItems([...items, newItem]);
  };

  const updateItem = (id: string, field: keyof QuoteItem, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'item_name' || field === 'plywood_type') {
          const base = baseRates[updated.item_name] || baseRates['Wardrobe'];
          updated.labor_rate = base.labor;
          updated.material_rate = updated.plywood_type === 'Commercial' ? base.commercial : base.marine;
        }
        updated.area = Number(updated.length) * Number(updated.height);
        updated.amount = updated.area * (Number(updated.labor_rate) + Number(updated.material_rate));
        return updated;
      }
      return item;
    }));
  };

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const calculatedDiscount = discountType === 'Amount' ? discountValue : (subtotal * discountValue / 100);
  const grandTotal = subtotal - calculatedDiscount;

  const saveQuote = async () => {
    if (!clientName) return alert('Please enter client name');
    try {
      const response = await fetch('/api/quotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_name: clientName,
          project_name: `${bhk} ${tier} Custom Quote`,
          total_amount: grandTotal,
          items: items.map(i => ({
            room_name: i.room_name,
            item_name: `${i.item_name} (${i.plywood_type} Ply)`,
            description: `Area: ${i.area} sqft | L+M: ₹${i.labor_rate + i.material_rate}`,
            quantity: i.area, unit: 'sq.ft', rate: i.labor_rate + i.material_rate, amount: i.amount
          }))
        }),
      });
      if (response.ok) alert('Custom Quote saved successfully!');
    } catch (error) { alert('Error saving quote'); }
  };

  const sendWhatsApp = () => {
    if (!clientName) return alert('Please enter client name');
    const message = `*SHREEJI FURNITURE - Custom Quotation*%0A%0AHello ${clientName},%0AEstimate for your ${bhk} (${tier}):%0ASubtotal: ₹${subtotal.toLocaleString()}%0A` +
      (calculatedDiscount > 0 ? `Discount: ₹${calculatedDiscount.toLocaleString()}%0A` : '') +
      `*GRAND TOTAL: ₹${grandTotal.toLocaleString()}*%0A%0AQuality Craftsmanship.`;
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  const generatePDF = () => {
    const doc = new jsPDF() as any;
    doc.setFont('playfair', 'bold'); doc.setFontSize(24);
    doc.text('SHREEJI FURNITURE', 105, 25, { align: 'center' });
    doc.setFontSize(10); doc.text('DETAILED MATERIAL & LABOR QUOTATION', 105, 32, { align: 'center' });
    doc.setDrawColor(139, 90, 43); doc.line(20, 38, 190, 38);
    doc.text(`CLIENT: ${clientName.toUpperCase()}`, 20, 50);
    doc.text(`DATE: ${new Date().toLocaleDateString()}`, 150, 50);

    const tableData = items.map(i => [i.room_name, i.item_name, i.plywood_type, `${i.length}x${i.height}`, `₹${i.labor_rate}`, `₹${i.material_rate}`, `₹${i.amount.toLocaleString()}`]);
    doc.autoTable({ startY: 60, head: [['ROOM', 'ITEM', 'PLYWOOD', 'DIM (WxH)', 'LABOR', 'MATERIAL', 'TOTAL']], body: tableData, theme: 'grid', headStyles: { fillColor: [44, 24, 16] } });

    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(11); doc.text(`Subtotal: INR ${subtotal.toLocaleString()}`, 130, finalY);
    if (calculatedDiscount > 0) doc.text(`Discount: - INR ${calculatedDiscount.toLocaleString()}`, 130, finalY + 7);
    doc.setFontSize(14); doc.setFont('helvetica', 'bold'); doc.text(`GRAND TOTAL: INR ${grandTotal.toLocaleString()}`, 130, finalY + 16);
    doc.save(`SHREEJI_CUSTOM_QUOTE_${clientName}.pdf`);
  };

  return (
    <div className="page-content">
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Custom Furniture Builder</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Material-based detailed estimation with package import</p>
      </div>

      <div className="estimator-wizard">
        <div className="wizard-steps">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className={`step-item ${step >= s ? 'active' : ''}`}>
              <span>{s}</span>
              <p>{s === 1 ? 'Details' : s === 2 ? 'Package' : s === 3 ? 'Items' : 'Result'}</p>
            </div>
          ))}
        </div>

        <div className="card wizard-card">
          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="section-title"><span>1</span> Project Identification</h2>
              <div className="grid-2">
                <div><label className="form-label">Client Name</label><input className="form-input" value={clientName} onChange={e => setClientName(e.target.value)} placeholder="e.g. Amish Bhai" /></div>
                <div><label className="form-label">Project Name</label><input className="form-input" value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="e.g. Bungalow Interior" /></div>
              </div>
              <button className="btn-primary" style={{ marginTop: '2rem', width: '100%' }} onClick={() => setStep(2)}>Next Step <ChevronRight size={18} /></button>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in">
              <h2 className="section-title"><span>2</span> Import Base Package (Optional)</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Select a BHK and Tier to automatically add standard items to your table.</p>
              
              <label className="form-label">BHK Type</label>
              <div className="options-grid" style={{ marginBottom: '2rem' }}>
                {bhkOptions.map(opt => (
                  <div key={opt} className={`option-item ${bhk === opt ? 'selected' : ''}`} onClick={() => setBhk(opt)}>
                    <Home size={20} /><span>{opt}</span>
                  </div>
                ))}
              </div>

              <label className="form-label">Project Quality Tier</label>
              <div className="tier-selector">
                {tiers.map(t => (
                  <div key={t.name} className={`tier-card ${tier === t.name ? 'selected' : ''}`} onClick={() => setTier(t.name)}>
                    <h3>{t.name}</h3><p>{t.desc}</p>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '3rem' }}>
                <button className="btn-select" style={{ flex: 1 }} onClick={() => setStep(3)}>Skip to Blank Table</button>
                <button className="btn-primary" style={{ flex: 2 }} onClick={applyPackage}>Apply Package & Continue <ChevronRight size={18} /></button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 className="section-title" style={{ margin: 0 }}><span>3</span> Customize Furniture Items</h2>
                <div className="running-total-badge">
                  <p>Running Total</p>
                  <h3>₹{subtotal.toLocaleString()}</h3>
                </div>
              </div>

              <div className="card" style={{ padding: 0, overflow: 'hidden', borderTop: 'none' }}>
                <div style={{ padding: '1.5rem', background: '#fdfbf7', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-color)' }}>
                    <Info size={18} />
                    <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Edit Dimensions (WxH) or Rates (L+M)</span>
                  </div>
                  <button onClick={addItem} className="btn-primary" style={{ padding: '0.5rem 1rem' }}><Plus size={16} /> Add Furniture</button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Room</th><th>Item</th><th>Ply</th><th>Width × Height</th><th>Rates (L + M)</th><th>Amount</th><th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => (
                        <tr key={item.id}>
                          <td><input className="form-input" style={{ width: '90px' }} value={item.room_name} onChange={e => updateItem(item.id, 'room_name', e.target.value)} /></td>
                          <td>
                            <select className="form-input" style={{ width: '130px' }} value={item.item_name} onChange={e => updateItem(item.id, 'item_name', e.target.value)}>
                              {commonItems.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                          </td>
                          <td>
                            <select className="form-input" style={{ width: '100px' }} value={item.plywood_type} onChange={e => updateItem(item.id, 'plywood_type', e.target.value)}>
                              <option value="Commercial">Comm.</option>
                              <option value="Marine">Marine</option>
                            </select>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                              <input type="number" className="form-input" style={{ width: '45px' }} value={item.length} onChange={e => updateItem(item.id, 'length', e.target.value)} />
                              <span>×</span><input type="number" className="form-input" style={{ width: '45px' }} value={item.height} onChange={e => updateItem(item.id, 'height', e.target.value)} />
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>L:</span>
                                <input type="number" className="form-input" style={{ width: '55px', padding: '0.1rem', fontSize: '0.75rem' }} value={item.labor_rate} onChange={e => updateItem(item.id, 'labor_rate', e.target.value)} />
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>M:</span>
                                <input type="number" className="form-input" style={{ width: '55px', padding: '0.1rem', fontSize: '0.75rem' }} value={item.material_rate} onChange={e => updateItem(item.id, 'material_rate', e.target.value)} />
                              </div>
                            </div>
                          </td>
                          <td style={{ fontWeight: 700, color: 'var(--accent-color)' }}>₹{item.amount.toLocaleString()}</td>
                          <td><button onClick={() => setItems(items.filter(i=>i.id!==item.id))} className="btn-icon text-danger"><Trash2 size={16}/></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '3rem' }}>
                <button className="btn-select" style={{ flex: 1 }} onClick={() => setStep(2)}>Back</button>
                <button className="btn-primary" style={{ flex: 2 }} onClick={() => setStep(4)}>Review Final Quote <ChevronRight size={18} /></button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="animate-fade-in result-view">
              <div className="success-icon"><CheckCircle2 size={64} color="#10b981" /></div>
              <h2>Quotation Summary</h2>
              <div className="price-display"><IndianRupee size={32} /><span>{grandTotal.toLocaleString()}</span></div>
              <div className="summary-list" style={{ maxWidth: '500px', margin: '0 auto 2.5rem' }}>
                <div className="summary-item"><span>Configuration</span> <strong>{bhk}</strong></div>
                <div className="summary-item"><span>Base Subtotal</span> <strong>₹{subtotal.toLocaleString()}</strong></div>
                <div className="summary-item" style={{ color: '#dc2626' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 600 }}>Bargain Discount</span>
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
              <button className="btn-select" style={{ marginTop: '1.5rem', width: '100%' }} onClick={() => { setStep(1); setItems([]); setDiscountValue(0); }}>Start New Quote</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuoteBuilder;
