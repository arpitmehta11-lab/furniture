import React from 'react';
import { ChevronRight, Star, PenTool, Layout, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="page-content" style={{ padding: 0 }}>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Crafting Spaces, <br/>Building Legacies.</h1>
          <p>Shreeji Furniture brings you the finest custom-built modular kitchens, premium home interiors, and turnkey solutions in Gujarat.</p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <Link to="/portfolio" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              View Portfolio <ChevronRight size={18} />
            </Link>
            <Link to="/packages" className="btn-select" style={{ border: '2px solid white', color: 'white', background: 'transparent' }}>
              Get Instant Estimate
            </Link>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section style={{ padding: '4rem 2rem' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Our Core Expertise</h2>
        <div className="services-grid">
          <div className="card service-card">
            <Layout className="text-accent" size={32} />
            <h3>Modular Kitchens</h3>
            <p>Innovative, space-saving designs with premium hardware and finishes tailored to your lifestyle.</p>
          </div>
          <div className="card service-card">
            <PenTool className="text-accent" size={32} />
            <h3>Custom Furniture</h3>
            <p>From wardrobes to living room units, we craft every piece with precision and quality wood.</p>
          </div>
          <div className="card service-card">
            <Star className="text-accent" size={32} />
            <h3>Turnkey Projects</h3>
            <p>End-to-end design and execution. We handle everything from POP work to final painting.</p>
          </div>
          <div className="card service-card">
            <ShieldCheck className="text-accent" size={32} />
            <h3>Quality Assurance</h3>
            <p>Built using prevailing Gujarat market standards ensuring durability and timeless aesthetic.</p>
          </div>
        </div>
      </section>

      <style>{`
        .hero-section {
          height: 60vh;
          background: linear-gradient(rgba(44, 24, 16, 0.8), rgba(44, 24, 16, 0.8)), url('https://images.unsplash.com/photo-1556912173-3bb406ef7e77?auto=format&fit=crop&q=80&w=1600');
          background-size: cover;
          background-position: center;
          display: flex;
          align-items: center;
          color: white;
          padding: 0 4rem;
          border-bottom: 5px solid var(--accent-color);
        }
        .hero-content { max-width: 600px; }
        .hero-content h1 { font-size: 3.5rem; color: white; margin-bottom: 1.5rem; }
        .hero-content p { font-size: 1.125rem; opacity: 0.9; line-height: 1.6; }
        
        .services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
        }
        .service-card {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          padding: 3rem 2rem;
        }
        .service-card h3 { color: var(--primary-color); margin-top: 1rem; }
      `}</style>
    </div>
  );
};

export default Home;
