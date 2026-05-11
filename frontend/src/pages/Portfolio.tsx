import React, { useState, useEffect } from 'react';

interface Project {
  id: number;
  title: string;
  category: string;
  image_url: string;
  status: string;
}

const Portfolio = () => {
  const [activeTab, setActiveTab] = useState('Completed'); // Main filter: Completed vs Ongoing
  const [filter, setFilter] = useState('All'); // Sub filter: Kitchen, Bedroom, etc.
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const categories = ['All', 'Kitchen', 'Living Room', 'Bedroom', 'Office', 'Bathroom'];

  useEffect(() => {
    fetch('/api/portfolio')
      .then(res => res.json())
      .then(data => {
        setProjects(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // First filter by Status (Completed/Ongoing) - with fallback for missing status
  const statusFiltered = projects.filter(p => (p.status || 'Completed') === activeTab);
  
  // Then filter by Category
  const filteredProjects = filter === 'All' 
    ? statusFiltered 
    : statusFiltered.filter(p => p.category === filter);

  return (
    <div className="page-content">
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1>Our Showcase</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Explore our finished work and active project sites across Gujarat.</p>
      </div>

      {/* Main Status Tabs */}
      <div className="status-tabs">
        <button 
          className={`status-tab ${activeTab === 'Completed' ? 'active' : ''}`}
          onClick={() => { setActiveTab('Completed'); setFilter('All'); }}
        >
          Completed Projects
        </button>
        <button 
          className={`status-tab ${activeTab === 'Ongoing' ? 'active' : ''}`}
          onClick={() => { setActiveTab('Ongoing'); setFilter('All'); }}
        >
          Ongoing Work (Site)
        </button>
      </div>

      {/* Category Sub-Filters */}
      <div className="portfolio-filters">
        {categories.map(cat => (
          <button 
            key={cat} 
            className={`filter-btn ${filter === cat ? 'active' : ''}`}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      <div className="portfolio-grid">
        {loading ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
            Loading showcase items...
          </div>
        ) : filteredProjects.length > 0 ? (
          filteredProjects.map(proj => (
            <div key={proj.id} className="portfolio-item animate-fade-in">
              <div className="portfolio-img-wrapper">
                <img src={proj.image_url} alt={proj.title} onError={(e) => (e.currentTarget.src = 'https://placehold.co/800x600?text=Image+Not+Found')} />
                <div className="portfolio-overlay">
                  <p className="proj-cat">{proj.category}</p>
                  <h3 className="proj-title">{proj.title}</h3>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>
            No {activeTab.toLowerCase()} projects found in this category.
          </div>
        )}
      </div>

      <style>{`
        .status-tabs {
          display: flex;
          justify-content: center;
          background: #fff;
          padding: 0.5rem;
          border-radius: 50px;
          box-shadow: var(--shadow-sm);
          width: fit-content;
          margin: 0 auto 2.5rem;
          border: 1px solid #e2e8f0;
        }
        .status-tab {
          padding: 0.75rem 2rem;
          border: none;
          background: transparent;
          border-radius: 50px;
          cursor: pointer;
          font-weight: 600;
          color: var(--text-secondary);
          transition: all 0.3s;
        }
        .status-tab.active {
          background: var(--primary-color);
          color: white;
          box-shadow: var(--shadow-md);
        }

        .portfolio-filters {
          display: flex;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 3rem;
          flex-wrap: wrap;
        }
        .filter-btn {
          padding: 0.5rem 1.25rem;
          border: 1px solid #e2e8f0;
          background: white;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
          font-weight: 500;
          color: var(--text-secondary);
          font-size: 0.875rem;
        }
        .filter-btn:hover { border-color: var(--accent-color); color: var(--accent-color); }
        .filter-btn.active { border-color: var(--accent-color); color: var(--accent-color); background: #fdfbf7; }

        .portfolio-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 2rem;
        }
        .portfolio-item {
          border-radius: var(--radius-lg);
          overflow: hidden;
          background: white;
          box-shadow: var(--shadow-md);
          border-top: 4px solid var(--accent-color);
        }
        .portfolio-img-wrapper {
          position: relative;
          aspect-ratio: 4/3;
          overflow: hidden;
        }
        .portfolio-img-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }
        .portfolio-item:hover img { transform: scale(1.05); }
        
        .portfolio-overlay {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          padding: 2rem 1.5rem;
          background: linear-gradient(transparent, rgba(44, 24, 16, 0.9));
          color: white;
          opacity: 0;
          transition: opacity 0.3s;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
        }
        .portfolio-item:hover .portfolio-overlay { opacity: 1; }
        .proj-cat { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; color: #fcd34d; margin-bottom: 0.25rem; }
        .proj-title { font-size: 1.25rem; margin: 0; }
      `}</style>
    </div>
  );
};

export default Portfolio;
