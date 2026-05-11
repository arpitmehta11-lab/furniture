import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Image as ImageIcon, Upload, Camera, List } from 'lucide-react';

interface Project {
  id: number;
  title: string;
  category: string;
  image_url: string;
  status: string;
}

const ManageShowcase = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [title, setTitle] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const [isNewProject, setIsNewProject] = useState(false);
  const [category, setCategory] = useState('Kitchen');
  const [status, setStatus] = useState('Completed');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/portfolio');
      const data = await res.json();
      setProjects(data);
    } catch (err) {
      console.error("Error fetching projects:", err);
    }
  };

  // Get unique project titles for the dropdown
  const uniqueTitles = Array.from(new Set(projects.map(p => p.title))).sort();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newImages: string[] = [];
    let processedCount = 0;

    files.forEach(file => {
      if (file.size > 2 * 1024 * 1024) {
        alert(`File ${file.name} is too large (>2MB) and will be skipped.`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        newImages.push(reader.result as string);
        processedCount++;
        if (processedCount === files.length) {
          setImages(prev => [...prev, ...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleUploadAll = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = isNewProject ? newProjectName : title;
    
    if (!finalTitle || images.length === 0) {
      return alert('Please enter/select a project name and at least one photo');
    }
    
    setLoading(true);
    let successCount = 0;

    try {
      for (const img of images) {
        const res = await fetch('/api/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: finalTitle, category, image_url: img, status })
        });
        if (res.ok) successCount++;
      }

      if (successCount > 0) {
        alert(`Successfully uploaded ${successCount} photos to "${finalTitle}"`);
        setTitle('');
        setNewProjectName('');
        setIsNewProject(false);
        setImages([]);
        if (fileInputRef.current) fileInputRef.current.value = '';
        fetchProjects();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to upload some projects');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this photo from the showcase?')) return;
    try {
      const res = await fetch(`/api/portfolio/${id}`, { method: 'DELETE' });
      if (res.ok) fetchProjects();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTitleChange = (val: string) => {
    if (val === "ADD_NEW") {
      setIsNewProject(true);
      setTitle('');
    } else {
      setIsNewProject(false);
      setTitle(val);
      // Auto-set category if existing project is chosen
      const existing = projects.find(p => p.title === val);
      if (existing) {
        setCategory(existing.category);
        setStatus(existing.status);
      }
    }
  };

  return (
    <div className="page-content">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <div className="stat-icon" style={{ backgroundColor: '#fff7ed', color: '#b45309' }}>
          <Camera size={24} />
        </div>
        <h1>Upload Project Work</h1>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Project Details</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            Select an existing project or create a new one to add photos.
          </p>
          
          <form onSubmit={handleUploadAll}>
            {/* Project Name Selector */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">Choose Project</label>
              <select 
                className="form-input" 
                value={isNewProject ? "ADD_NEW" : title} 
                onChange={e => handleTitleChange(e.target.value)}
              >
                <option value="">-- Select Existing Project --</option>
                {uniqueTitles.map(t => <option key={t} value={t}>{t}</option>)}
                <option value="ADD_NEW" style={{ fontWeight: 'bold', color: 'var(--primary-color)' }}>+ Add New Project</option>
              </select>
            </div>

            {/* New Project Name Input (Only shows if ADD_NEW selected) */}
            {isNewProject && (
              <div className="animate-fade-in" style={{ marginBottom: '1.25rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px', borderLeft: '4px solid var(--primary-color)' }}>
                <label className="form-label">New Project Name</label>
                <input 
                  className="form-input" 
                  value={newProjectName} 
                  onChange={e => setNewProjectName(e.target.value)} 
                  placeholder="e.g. Shah Residence - Gota"
                  autoFocus
                />
              </div>
            )}

            <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
              <div>
                <label className="form-label">Work Category</label>
                <select className="form-input" value={category} onChange={e => setCategory(e.target.value)}>
                  <option value="Kitchen">Kitchen</option>
                  <option value="Living Room">Living Room</option>
                  <option value="Bedroom">Bedroom</option>
                  <option value="Office">Office</option>
                  <option value="Bathroom">Bathroom</option>
                </select>
              </div>
              <div>
                <label className="form-label">Status</label>
                <select className="form-input" value={status} onChange={e => setStatus(e.target.value)}>
                  <option value="Completed">Completed</option>
                  <option value="Ongoing">Ongoing</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Select Photos</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                style={{ border: '2px dashed #cbd5e1', borderRadius: '8px', padding: '2rem', textAlign: 'center', cursor: 'pointer', background: '#fafafa' }}
              >
                <Upload size={32} style={{ margin: '0 auto 1rem', color: '#94a3b8' }} />
                <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Click to select photos</p>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" multiple style={{ display: 'none' }} />
              </div>
            </div>

            <button type="submit" disabled={loading || (isNewProject ? !newProjectName : !title) || images.length === 0} className="btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              {loading ? 'Uploading...' : <><ImageIcon size={18}/> Upload {images.length} Photos</>}
            </button>
          </form>
        </div>

        <div className="card" style={{ background: '#fdfbf7' }}>
          <h3>Selected Photos ({images.length})</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.5rem', marginTop: '1.5rem' }}>
            {images.map((img, idx) => (
              <div key={idx} style={{ position: 'relative', aspectRatio: '1', borderRadius: '4px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <button onClick={() => setImages(images.filter((_, i) => i !== idx))} style={{ position: 'absolute', top: '2px', right: '2px', background: 'rgba(239, 68, 68, 0.8)', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer' }}>×</button>
              </div>
            ))}
            {images.length === 0 && <div style={{ gridColumn: '1/-1', textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>No photos selected</div>}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <List size={20} className="text-accent" />
          <h2>Current Showcase Management</h2>
        </div>
        <div className="card" style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Image</th>
                <th>Project Name</th>
                <th>Category</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {projects.map(p => (
                <tr key={p.id}>
                  <td><img src={p.image_url} alt="" style={{ width: '50px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} /></td>
                  <td style={{ fontWeight: 600 }}>{p.title}</td>
                  <td>{p.category}</td>
                  <td><span className={`status-badge ${p.status === 'Completed' ? 'status-approved' : 'status-sent'}`}>{p.status}</span></td>
                  <td style={{ textAlign: 'center' }}>
                    <button onClick={() => handleDelete(p.id)} className="btn-icon text-danger"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageShowcase;
