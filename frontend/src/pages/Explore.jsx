import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, Activity, MapPin } from 'lucide-react';

export default function Explore() {
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    urgency: '',
    location: '',
    disease: ''
  });

  const fetchFunds = () => {
    setLoading(true);
    let queryParams = [];
    if (filters.urgency) queryParams.push(`urgency=${filters.urgency}`);
    if (filters.location) queryParams.push(`location=${filters.location}`);
    if (filters.disease) queryParams.push(`disease=${filters.disease}`);
    
    const queryString = queryParams.length ? `?${queryParams.join('&')}` : '';
    
    axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/cases${queryString}`)
      .then(res => {
        setFunds(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchFunds();
  }, [filters.urgency]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchFunds();
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Explore Funds</h1>
          <p style={{ color: 'var(--text-muted)' }}>Browse and support verified medical cases.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card glass-panel" style={{ padding: '1.5rem', marginBottom: '3rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 200px' }}>
            <label className="form-label">Urgency</label>
            <select 
              className="form-select" 
              value={filters.urgency} 
              onChange={e => setFilters({...filters, urgency: e.target.value})}
            >
              <option value="">All Levels</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          
          <div style={{ flex: '1 1 200px' }}>
            <label className="form-label">Location (Keyword)</label>
            <div style={{ position: 'relative' }}>
              <MapPin size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="form-input" 
                style={{ paddingLeft: '2.5rem' }}
                placeholder="e.g., New York" 
                value={filters.location}
                onChange={e => setFilters({...filters, location: e.target.value})}
              />
            </div>
          </div>
          
          <div style={{ flex: '1 1 200px' }}>
            <label className="form-label">Disease (Keyword)</label>
            <div style={{ position: 'relative' }}>
              <Activity size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="form-input" 
                style={{ paddingLeft: '2.5rem' }}
                placeholder="e.g., Leukemia" 
                value={filters.disease}
                onChange={e => setFilters({...filters, disease: e.target.value})}
              />
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
            <Search size={18} /> Search
          </button>
        </form>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <Activity size={48} className="spin" />
          <p style={{ marginTop: '1rem' }}>Loading funds...</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
          {funds.length === 0 ? (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 'var(--radius-md)' }}>
              No funds match your current filters.
            </div>
          ) : (
            funds.map(fund => {
              const progress = Math.min((fund.raisedAmount / fund.targetAmount) * 100, 100);
              return (
                <div key={fund._id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <span className={`badge badge-${fund.urgency.toLowerCase()}`}>{fund.urgency} Urgency</span>
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <MapPin size={14} /> {fund.location}
                      </span>
                    </div>
                    
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{fund.title}</h3>
                    <p style={{ color: 'var(--primary)', fontSize: '0.875rem', marginBottom: '1rem', fontWeight: 500 }}>
                      Patient: {fund.patientName} | {fund.disease}
                    </p>
                    
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem', flex: 1 }}>
                      {fund.description.substring(0, 120)}...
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
                      Donate Now
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
