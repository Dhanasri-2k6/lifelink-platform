import { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, Clock, ShieldCheck, XCircle, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Admin() {
  const [funds, setFunds] = useState([]);
  const [activeCases, setActiveCases] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingActive, setLoadingActive] = useState(true);
  const [loadingDonations, setLoadingDonations] = useState(true);
  const navigate = useNavigate();

  const fetchUnverifiedFunds = () => {
    axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/pending`)
      .then(res => {
        setFunds(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  const fetchActiveCases = () => {
    axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/cases`)
      .then(res => {
        setActiveCases(res.data);
        setLoadingActive(false);
      })
      .catch(err => {
        console.error(err);
        setLoadingActive(false);
      });
  };

  const fetchPendingDonations = () => {
    axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/donations/pending`)
      .then(res => {
        setDonations(res.data);
        setLoadingDonations(false);
      })
      .catch(err => {
        console.error(err);
        setLoadingDonations(false);
      });
  };

  useEffect(() => {
    fetchUnverifiedFunds();
    fetchActiveCases();
    fetchPendingDonations();
  }, []);

  const handleVerify = async (id) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/verify/${id}`);
      setFunds(funds.filter(f => f._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to verify fund');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject and delete this case?')) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/cases/${id}`);
      setFunds(funds.filter(f => f._id !== id));
      setActiveCases(activeCases.filter(f => f._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete fund');
    }
  };

  const handleVerifyDonation = async (id) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/donations/${id}/verify`);
      setDonations(donations.filter(d => d._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to verify donation');
    }
  };

  const handleRejectDonation = async (id) => {
    if (!window.confirm('Are you sure you want to reject this donation log?')) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/donations/${id}/reject`);
      setDonations(donations.filter(d => d._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to reject donation');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    navigate('/admin/login');
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '3rem 1.5rem', maxWidth: '1000px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <ShieldCheck size={32} color="var(--primary)" />
          <h1 style={{ fontSize: '2.5rem' }}>Admin Dashboard</h1>
        </div>
        <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '0.5rem 1rem' }}>
          <LogOut size={16} /> Logout
        </button>
      </div>
      
      <div className="card glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={20} /> Pending Verifications
        </h2>
        
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Clock className="spin" size={24} style={{ marginBottom: '1rem' }} />
            <p>Loading pending requests...</p>
          </div>
        ) : funds.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 'var(--radius-md)' }}>
            All caught up! No pending funds to verify.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {funds.map(fund => (
              <div key={fund._id} style={{ padding: '1.5rem', background: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '2rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.125rem' }}>{fund.title}</h3>
                    <span className={`badge badge-${fund.urgency.toLowerCase()}`}>{fund.urgency}</span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    <strong>Patient:</strong> {fund.patientName} | <strong>Disease:</strong> {fund.disease} | <strong>Target:</strong> ₹{fund.targetAmount}
                  </p>
                  <p style={{ color: 'var(--text-main)', fontSize: '0.875rem', opacity: 0.8, marginBottom: '0.5rem' }}>
                    {fund.description.substring(0, 150)}...
                  </p>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    {fund.billImage && <a href={fund.billImage} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontSize: '0.875rem' }}>View Bill</a>}
                    {fund.patientReports && <a href={fund.patientReports} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontSize: '0.875rem' }}>View Reports</a>}
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => handleVerify(fund._id)}
                    style={{ whiteSpace: 'nowrap', padding: '0.5rem 1rem' }}
                  >
                    <CheckCircle size={18} /> Approve
                  </button>
                  <button 
                    className="btn btn-danger" 
                    onClick={() => handleReject(fund._id)}
                    style={{ whiteSpace: 'nowrap', padding: '0.5rem 1rem' }}
                  >
                    <XCircle size={18} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Donations Section */}
      <div className="card glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={20} /> Pending Donations
        </h2>
        
        {loadingDonations ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Clock className="spin" size={24} style={{ marginBottom: '1rem' }} />
            <p>Loading pending donations...</p>
          </div>
        ) : donations.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 'var(--radius-md)' }}>
            All caught up! No pending donations to verify.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {donations.map(donation => (
              <div key={donation._id} style={{ padding: '1.5rem', background: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '2rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.125rem' }}>₹{donation.amount} from {donation.donorName}</h3>
                    <span className="badge badge-high">Pending</span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    <strong>Fund:</strong> {donation.caseId?.title || 'Unknown Case'} | <strong>Transaction ID:</strong> {donation.paymentId}
                  </p>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    {donation.screenshot && <a href={donation.screenshot} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontSize: '0.875rem' }}>View Payment Screenshot</a>}
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => handleVerifyDonation(donation._id)}
                    style={{ whiteSpace: 'nowrap', padding: '0.5rem 1rem' }}
                  >
                    <CheckCircle size={18} /> Approve
                  </button>
                  <button 
                    className="btn btn-danger" 
                    onClick={() => handleRejectDonation(donation._id)}
                    style={{ whiteSpace: 'nowrap', padding: '0.5rem 1rem' }}
                  >
                    <XCircle size={18} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Cases Section */}
      <div className="card glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle size={20} /> Active & Completed Cases
        </h2>
        
        {loadingActive ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Clock className="spin" size={24} style={{ marginBottom: '1rem' }} />
            <p>Loading active cases...</p>
          </div>
        ) : activeCases.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 'var(--radius-md)' }}>
            No active cases currently.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {activeCases.map(fund => (
              <div key={fund._id} style={{ padding: '1.5rem', background: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '2rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.125rem' }}>{fund.title}</h3>
                    {fund.raisedAmount >= fund.targetAmount ? (
                      <span className="badge" style={{ background: 'var(--primary)', color: '#000' }}>Completed</span>
                    ) : (
                      <span className="badge badge-medium">Active</span>
                    )}
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    <strong>Raised:</strong> ₹{fund.raisedAmount} / ₹{fund.targetAmount}
                  </p>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn btn-danger" 
                    onClick={() => handleReject(fund._id)}
                    style={{ whiteSpace: 'nowrap', padding: '0.5rem 1rem' }}
                  >
                    <XCircle size={18} /> Delete Case
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
