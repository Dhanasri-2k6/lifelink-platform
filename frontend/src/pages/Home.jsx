import { Link } from 'react-router-dom';
import { HeartPulse, ArrowRight, Activity, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Home() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    // Fetch 3 most recent verified high-urgency cases
    axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/cases?urgency=High`)
      .then(res => setFeatured(res.data.slice(0, 3)))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section style={{ padding: '6rem 0', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: '50%', height: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, rgba(15,23,42,0) 70%)', zIndex: -1 }}></div>
        <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: '50%', height: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, rgba(15,23,42,0) 70%)', zIndex: -1 }}></div>
        
        <div className="container" style={{ textAlign: 'center', maxWidth: '800px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--primary)', borderRadius: 'var(--radius-full)', marginBottom: '2rem', fontSize: '0.875rem', fontWeight: 500 }}>
            <Shield size={16} /> 100% Verified Medical Cases
          </div>
          <h1 style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>
            Bridge the Gap to <span className="text-gradient">Medical Care</span>
          </h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '2.5rem', lineHeight: 1.6 }}>
            LifeLink connects urgent medical needs with compassionate donors. Every request is verified to ensure your contribution goes directly to saving lives.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/explore" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}>
              Donate Now <HeartPulse size={20} />
            </Link>
            <Link to="/create" className="btn btn-secondary" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}>
              Request Funds <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Urgent Cases */}
      <section style={{ padding: '4rem 0', backgroundColor: 'rgba(30, 41, 59, 0.3)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
            <h2>Urgent <span style={{ color: 'var(--danger)' }}>Cases</span></h2>
            <Link to="/explore?urgency=High" style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
              View all <ArrowRight size={16} />
            </Link>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
            {featured.map(fund => {
              const progress = Math.min((fund.raisedAmount / fund.targetAmount) * 100, 100);
              return (
                <div key={fund._id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: '200px', backgroundColor: 'var(--surface-light)', position: 'relative' }}>
                    {fund.imageUrl ? (
                      <img src={fund.imageUrl} alt={fund.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                        <Activity size={48} opacity={0.5} />
                      </div>
                    )}
                    <div style={{ position: 'absolute', top: '1rem', left: '1rem' }}>
                      <span className="badge badge-high">URGENT</span>
                    </div>
                  </div>
                  <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{fund.title}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem', flex: 1 }}>
                      {fund.description.substring(0, 100)}...
                    </p>
                    
                    <div style={{ marginBottom: '1.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                        <span style={{ color: 'var(--primary)' }}>₹{fund.raisedAmount.toLocaleString()} raised</span>
                        <span style={{ color: 'var(--text-muted)' }}>of ₹{fund.targetAmount.toLocaleString()}</span>
                      </div>
                      <div className="progress-bg">
                        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                      </div>
                    </div>
                    
                    <Link to={`/fund/${fund._id}`} className="btn btn-secondary" style={{ width: '100%' }}>
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
            
            {featured.length === 0 && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                No urgent verified cases at the moment.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
