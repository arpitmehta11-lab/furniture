import React, { useState, useEffect } from 'react';
import { ChevronRight, Layout, CheckCircle2, Clock, X, Image as ImageIcon } from 'lucide-react';

interface ProjectItem {
  id: number;
  title: string;
  category: string;
  image_url: string;
  status: string;
}

const Projects = () => {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<any>(null);

  useEffect(() => {
    fetch('/api/portfolio')
      .then(res => res.json())
      .then(data => {
        setProjects(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // Group items by project title with extreme robustness
  const groupedProjects = projects.reduce((acc: any, item) => {
    if (!item || !item.image_url) return acc;
    
    const projectTitle = (item.title || 'Other Work').trim();
    
    if (!acc[projectTitle]) {
      acc[projectTitle] = {
        title: projectTitle,
        category: item.category || 'General',
        status: item.status || 'Completed',
        images: []
      };
    }
    acc[projectTitle].images.push(item.image_url);
    return acc;
  }, {});

  const projectList = Object.values(groupedProjects);

  const openModal = (project: any) => {
    setSelectedProject(project);
    document.body.style.overflow = 'hidden'; // Prevent scrolling when modal is open
  };

  const closeModal = () => {
    setSelectedProject(null);
    document.body.style.overflow = 'auto';
  };

  return (
    <div className="page-content">
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1>Our Project Stories</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Explore our complete project deliveries from start to finish.</p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>Loading project stories...</div>
      ) : projectList.length > 0 ? (
        <div className="project-wise-list">
          {projectList.map((project: any, idx: number) => (
            <div key={idx} className="project-row card animate-fade-in" onClick={() => openModal(project)}>
              <div className="project-info-side">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <span className={`status-badge ${project.status === 'Completed' ? 'status-approved' : 'status-sent'}`}>
                    {project.status}
                  </span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-color)', textTransform: 'uppercase' }}>{project.category}</span>
                </div>
                <h2>{project.title}</h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>
                  A detailed showcase of our craftsmanship for this {project.category.toLowerCase()} project.
                </p>
                <div 
                  className="view-all-link"
                  style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-color)', fontWeight: 600, cursor: 'pointer' }}
                >
                  View All {project.images.length} Photos <ChevronRight size={18} />
                </div>
              </div>

              <div className="project-photos-side">
                <div className="photo-stack">
                  {project.images.slice(0, 3).map((img: string, i: number) => (
                    <div key={i} className="stack-img-wrapper" style={{ transform: `translateX(${i * 20}px) rotate(${i * 2}deg)`, zIndex: 10 - i }}>
                      <img src={img} alt="" onError={(e) => (e.currentTarget.src = 'https://placehold.co/400x300?text=No+Image')} />
                    </div>
                  ))}
                  {project.images.length > 3 && (
                    <div className="more-photos-badge">+{project.images.length - 3} More</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>
          No project stories found. Go to "Upload Work" to add your first project!
        </div>
      )}

      {/* Full Screen Image Modal */}
      {selectedProject && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>{selectedProject.title}</h2>
                <p>{selectedProject.category} | {selectedProject.status}</p>
              </div>
              <button className="close-btn" onClick={closeModal}>
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-grid">
                {selectedProject.images.map((img: string, i: number) => (
                  <div key={i} className="modal-img-wrapper">
                    <img src={img} alt="" onError={(e) => (e.currentTarget.src = 'https://placehold.co/800x600?text=Image+Not+Found')} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .project-wise-list { display: flex; flex-direction: column; gap: 3rem; max-width: 1000px; margin: 0 auto; }
        .project-row { display: grid; grid-template-columns: 1.2fr 1fr; gap: 3rem; padding: 3rem; align-items: center; cursor: pointer; transition: all 0.3s ease; }
        .project-row:hover { transform: translateY(-5px); border-color: var(--accent-color); }
        .project-row:hover .view-all-link { color: var(--accent-color); }
        
        .project-info-side h2 { font-size: 2rem; margin-top: 0.5rem; }
        .project-photos-side { position: relative; height: 300px; display: flex; align-items: center; justify-content: center; }
        .photo-stack { position: relative; width: 250px; height: 200px; }
        .stack-img-wrapper { position: absolute; width: 100%; height: 100%; border-radius: 8px; overflow: hidden; box-shadow: var(--shadow-lg); border: 4px solid white; background: white; transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .stack-img-wrapper img { width: 100%; height: 100%; object-fit: cover; }
        .project-row:hover .stack-img-wrapper { transform: translateX(0) rotate(0) scale(1.05) !important; }
        .more-photos-badge { position: absolute; bottom: -10px; right: -10px; background: var(--accent-color); color: white; padding: 0.5rem 1rem; border-radius: 50px; font-weight: 700; font-size: 0.75rem; box-shadow: var(--shadow-md); z-index: 20; }

        /* Modal Styles */
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.9); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 2rem; animation: fadeIn 0.3s ease; }
        .modal-content { background: white; width: 100%; max-width: 1200px; max-height: 90vh; border-radius: 1rem; display: flex; flex-direction: column; overflow: hidden; position: relative; }
        .modal-header { padding: 1.5rem 2.5rem; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; background: #fdfbf7; }
        .modal-header h2 { color: var(--primary-color); margin: 0; }
        .modal-header p { margin: 0.25rem 0 0; font-size: 0.875rem; color: var(--text-secondary); font-weight: 600; text-transform: uppercase; }
        .close-btn { background: none; border: none; cursor: pointer; color: var(--text-secondary); transition: color 0.2s; }
        .close-btn:hover { color: #dc2626; }
        
        .modal-body { flex: 1; overflow-y: auto; padding: 2.5rem; }
        .modal-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }
        .modal-img-wrapper { border-radius: 8px; overflow: hidden; box-shadow: var(--shadow-sm); aspect-ratio: 16/9; background: #f8fafc; }
        .modal-img-wrapper img { width: 100%; height: 100%; object-fit: cover; }
        
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
};

export default Projects;
