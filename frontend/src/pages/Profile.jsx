import { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Heart, Activity, CheckCircle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const [activeTab, setActiveTab] = useState('requests');
  const [profileData, setProfileData] = useState({ requests: [], donations: [] });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        setProfileData(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
        }
      });
  }, [navigate]);

  if (loading) {
    return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}><Activity className="spin" size={48} /></div>;
  }

  const user = JSON.parse(localStorage.getItem('user')) || { name: 'User' };

  return (
    <div className="container animate-fade-in" style={{ padding: '3rem 1.5rem', maxWidth: '1000px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <User size={32} color="var(--background)" />
        </div>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>{user.name}</h1>
          <p style={{ color: 'var(--text-muted)' }}>Welcome to your LifeLink dashboard</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
        <button 
          className={`btn ${activeTab === 'requests' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('requests')}
        >
          <Activity size={18} /> My Fund Requests
        </button>
        <button 
          className={`btn ${activeTab === 'donations' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('donations')}
        >
          <Heart size={18} /> My Donations
        </button>
      </div>

      {activeTab === 'requests' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {profileData.requests.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 'var(--radius-md)' }}>
              You haven't created any fund requests yet.
            </div>
          ) : (
            profileData.requests.map(req => (
              <div key={req._id} style={{ padding: '1.5rem', background: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>{req.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    Raised: ₹{req.raisedAmount} / ₹{req.targetAmount}
                  </p>
                </div>
                <div>
                  {!req.isVerified ? (
                    <span className="badge badge-high"><Clock size={12} style={{ display: 'inline', marginRight: '4px' }} /> Pending</span>
                  ) : req.raisedAmount >= req.targetAmount ? (
                    <span className="badge" style={{ background: 'var(--primary)', color: '#000' }}><CheckCircle size={12} style={{ display: 'inline', marginRight: '4px' }} /> Completed</span>
                  ) : (
                    <span className="badge badge-medium"><Activity size={12} style={{ display: 'inline', marginRight: '4px' }} /> Active</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'donations' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {profileData.donations.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 'var(--radius-md)' }}>
              You haven't made any direct donations yet.
            </div>
          ) : (
            profileData.donations.map(don => (
              <div key={don._id} style={{ padding: '1.5rem', background: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>₹{don.amount} for {don.caseId?.title || 'Unknown Case'}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    Patient: {don.caseId?.patientName || 'Unknown'} | Txn ID: {don.paymentId}
                  </p>
                </div>
                <div>
                  {don.status === 'pending' ? (
                    <span className="badge badge-high"><Clock size={12} style={{ display: 'inline', marginRight: '4px' }} /> Pending Admin</span>
                  ) : don.status === 'verified' ? (
                    <span className="badge" style={{ background: 'var(--primary)', color: '#000' }}><CheckCircle size={12} style={{ display: 'inline', marginRight: '4px' }} /> Verified</span>
                  ) : (
                    <span className="badge badge-danger">Rejected</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
