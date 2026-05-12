import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Heart, Activity, User, MapPin, Tag } from 'lucide-react';

export default function FundDetails() {
  const { id } = useParams();
  const [fund, setFund] = useState(null);
  const [loading, setLoading] = useState(true);
  const [donationAmount, setDonationAmount] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donating, setDonating] = useState(false);
  const [message, setMessage] = useState('');
  const [showLogForm, setShowLogForm] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [screenshot, setScreenshot] = useState(null);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/cases/${id}`)
      .then(res => {
        setFund(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  const handleLogDonation = async (e) => {
    e.preventDefault();
    if (!donationAmount || isNaN(donationAmount) || Number(donationAmount) <= 0) {
      setMessage('Please enter a valid amount.');
      return;
    }
    if (!transactionId || transactionId.length < 8) {
      setMessage('Please enter a valid Transaction ID.');
      return;
    }
    
    if (!screenshot) {
      setMessage('Please upload a screenshot of your successful payment.');
      return;
    }
    
    setDonating(true);
    setMessage('');

    try {
      const data = new FormData();
      data.append('amount', Number(donationAmount));
      data.append('transactionId', transactionId);
      data.append('donorName', donorName || 'Anonymous');
      data.append('screenshot', screenshot);

      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'multipart/form-data' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/cases/${id}/direct-donate`, data, { headers });

      setFund(res.data.caseItem);
      setDonationAmount('');
      setDonorName('');
      setTransactionId('');
      setScreenshot(null);
      setShowLogForm(false);
      setMessage('Thank you! Your donation is pending admin verification. The progress bar will update once approved.');
      setTimeout(() => setMessage(''), 7000);
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || 'Failed to log donation. Please try again.');
    }
    setDonating(false);
  };

  if (loading) return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}><Activity className="spin" size={48} /></div>;
  if (!fund) return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>Case not found.</div>;

  const progress = Math.min((fund.raisedAmount / fund.targetAmount) * 100, 100);

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '1000px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '3rem', alignItems: 'start' }}>
        
        {/* Main Info */}
        <div>
          <span className={`badge badge-${fund.urgency.toLowerCase()}`} style={{ marginBottom: '1rem' }}>
            {fund.urgency} Urgency
          </span>
          <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>{fund.title}</h1>
          
          <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
              <User size={18} /> <span>{fund.patientName}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
              <Tag size={18} /> <span>{fund.disease}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
              <MapPin size={18} /> <span>{fund.location}</span>
            </div>
          </div>

          {fund.billImage && (
            <div style={{ width: '100%', height: '400px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '2rem' }}>
              <img src={fund.billImage} alt={fund.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
          
          {fund.patientReports && (
            <div style={{ marginBottom: '2rem' }}>
              <a href={fund.patientReports} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <Heart size={18} /> View Patient Reports (PDF/Image)
              </a>
            </div>
          )}

          <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
            <h2 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>The Story</h2>
            <p style={{ color: 'var(--text-main)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {fund.description}
            </p>
          </div>
        </div>

        {/* Donation Sidebar */}
        <div style={{ position: 'sticky', top: '100px' }}>
          <div className="card glass-panel" style={{ padding: '2rem' }}>
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--primary)', marginBottom: '0.25rem' }}>
                ₹{fund.raisedAmount.toLocaleString()}
              </div>
              <div style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                raised of ₹{fund.targetAmount.toLocaleString()} goal
              </div>
              
              <div className="progress-bg" style={{ height: '12px', marginBottom: '1rem' }}>
                <div className="progress-fill" style={{ width: `${progress}%` }}></div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                {progress.toFixed(1)}% funded
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.1)', margin: '2rem 0' }} />

            <h3 style={{ marginBottom: '1rem' }}>Donate Directly (Zero Fees)</h3>
            
            {fund.upiQrCode && (
              <div style={{ background: 'var(--surface)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', textAlign: 'center', border: '1px solid var(--primary)' }}>
                <p style={{ marginBottom: '0.5rem', fontWeight: 600, color: 'var(--primary)' }}>Scan to pay {fund.patientName}</p>
                <div style={{ background: '#fff', padding: '0.5rem', borderRadius: 'var(--radius-sm)', display: 'inline-block', marginBottom: '0.5rem' }}>
                  <img src={fund.upiQrCode} alt="UPI QR Code" style={{ width: '150px', height: '150px', objectFit: 'contain' }} />
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-main)', userSelect: 'all' }}>
                  <strong>UPI ID:</strong> {fund.upiId}
                </p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  100% of your donation goes directly to the patient's bank account via PhonePe/GPay/Paytm.
                </p>
                <button 
                  onClick={() => setShowLogForm(!showLogForm)} 
                  className="btn btn-secondary" 
                  style={{ width: '100%', marginTop: '1rem', background: 'var(--background)', color: 'var(--text-main)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  {showLogForm ? 'Cancel' : 'I have paid via UPI'}
                </button>
              </div>
            )}

            {message && (
              <div style={{ padding: '1rem', background: message.includes('Thank') ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: message.includes('Thank') ? 'var(--primary)' : 'var(--danger)', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                {message}
              </div>
            )}

            {showLogForm && (
              <div className="animate-fade-in" style={{ marginTop: '1.5rem', padding: '1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>Log Your Donation</h3>
                <form onSubmit={handleLogDonation}>
                  <div className="form-group">
                    <label className="form-label">Name (Optional)</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="Anonymous" 
                      value={donorName}
                      onChange={e => setDonorName(e.target.value)}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Amount Sent (₹)</label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontWeight: 600 }}>₹</span>
                      <input 
                        type="number" 
                        className="form-input" 
                        style={{ paddingLeft: '2.5rem', fontSize: '1.25rem' }}
                        placeholder="Amount" 
                        value={donationAmount}
                        onChange={e => setDonationAmount(e.target.value)}
                        min="1"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">UPI Transaction ID (Required)</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. 123456789012" 
                      value={transactionId}
                      onChange={e => setTransactionId(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Payment Screenshot (Required)</label>
                    <input 
                      type="file" 
                      className="form-input" 
                      accept="image/*"
                      onChange={e => setScreenshot(e.target.files[0])}
                      required
                    />
                  </div>
                  
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.125rem' }} disabled={donating}>
                    {donating ? 'Uploading...' : 'Submit for Verification'}
                  </button>
                </form>
              </div>
            )}

            <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <Activity size={14} /> Trust-based community reporting
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
