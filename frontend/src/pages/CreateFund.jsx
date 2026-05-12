import { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function CreateFund() {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);
  const [formData, setFormData] = useState({
    title: '',
    patientName: '',
    disease: '',
    urgency: 'Medium',
    location: '',
    targetAmount: '',
    description: '',
    upiId: ''
  });
  const [files, setFiles] = useState({
    billImage: null,
    patientReports: null,
    upiQrCode: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const { name, files: fileList } = e.target;
    setFiles(prev => ({ ...prev, [name]: fileList[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => data.append(key, formData[key]));
      if (files.billImage) data.append('billImage', files.billImage);
      if (files.patientReports) data.append('patientReports', files.patientReports);
      if (files.upiQrCode) data.append('upiQrCode', files.upiQrCode);

      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/request`, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      setSuccess(true);
      setFormData({
        title: '', patientName: '', disease: '', urgency: 'Medium', location: '', targetAmount: '', description: '', upiId: ''
      });
      setFiles({ billImage: null, patientReports: null, upiQrCode: null });
      setTimeout(() => navigate('/explore'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
    setLoading(false);
  };

  if (!user) return null;

  return (
    <div className="container animate-fade-in" style={{ padding: '3rem 1.5rem', maxWidth: '800px' }}>
      <div className="card glass-panel" style={{ padding: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Request Medical Funds</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem' }}>
          Submit your case. It will be reviewed by our admin team before appearing publicly to ensure trust and transparency.
        </p>

        {error && <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', marginBottom: '2rem' }}>{error}</div>}
        {success && <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--primary)', borderRadius: 'var(--radius-sm)', marginBottom: '2rem' }}>Request submitted successfully! Redirecting...</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Campaign Title</label>
              <input type="text" name="title" className="form-input" value={formData.title} onChange={handleChange} required placeholder="e.g., Help John beat Leukemia" />
            </div>

            <div className="form-group">
              <label className="form-label">Patient Name</label>
              <input type="text" name="patientName" className="form-input" value={formData.patientName} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Disease / Condition</label>
              <input type="text" name="disease" className="form-input" value={formData.disease} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Target Amount (₹)</label>
              <input type="number" name="targetAmount" className="form-input" value={formData.targetAmount} onChange={handleChange} required min="100" />
            </div>

            <div className="form-group">
              <label className="form-label">Urgency Level</label>
              <select name="urgency" className="form-select" value={formData.urgency} onChange={handleChange}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Location</label>
              <input type="text" name="location" className="form-input" value={formData.location} onChange={handleChange} required placeholder="City, Country" />
            </div>

            <div className="form-group">
              <label className="form-label">UPI ID (For Direct Payments)</label>
              <input type="text" name="upiId" className="form-input" value={formData.upiId} onChange={handleChange} required placeholder="e.g., patient@ybl" />
            </div>

            <div className="form-group">
              <label className="form-label">UPI QR Code (Image)</label>
              <input type="file" name="upiQrCode" className="form-input" accept="image/*" onChange={handleFileChange} required />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Bill Image (Required)</label>
              <input type="file" name="billImage" className="form-input" accept="image/*" onChange={handleFileChange} required />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Patient Reports (Optional, PDF/Image)</label>
              <input type="file" name="patientReports" className="form-input" accept="image/*,.pdf" onChange={handleFileChange} />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Detailed Description</label>
              <textarea name="description" className="form-textarea" rows="6" value={formData.description} onChange={handleChange} required placeholder="Share the story, medical history, and how the funds will be used..."></textarea>
            </div>
          </div>

          <div style={{ marginTop: '2rem', textAlign: 'right' }}>
            <button type="submit" className="btn btn-primary" style={{ padding: '1rem 3rem' }} disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
