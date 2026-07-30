import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [docType, setDocType] = useState('Broker License');
  const [docNumber, setDocNumber] = useState('');
  const [isVerifiedCheck, setIsVerifiedCheck] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !email || !password || !docNumber) {
      setError('Please fill in all fields.');
      return;
    }

    if (!isVerifiedCheck) {
      setError('You must check and confirm the accuracy of your identity credentials.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          password,
          documentType: docType,
          documentNumber: docNumber
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page fade-in">
      <div className="card auth-card" style={{ maxWidth: '500px' }}>
        <div className="auth-header">
          <div className="nav-brand" style={{ justifyContent: 'center', marginBottom: '1rem' }}>
            <span>⚡ NEXI ONBOARDING</span>
          </div>
          <h2>Broker Registration</h2>
          <p>Create your account & verify your customs identity</p>
        </div>

        {error && (
          <div className="alert alert-danger">
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              className="form-input"
              placeholder="E.g., Amit Patel"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-input"
              placeholder="amit@brokerage.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-input"
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div style={{ borderTop: '1px solid var(--border-light)', margin: '1.5rem 0', paddingSelf: '1rem 0' }}>
            <h4 style={{ fontSize: '0.95rem', margin: '1rem 0', color: 'var(--text-primary)' }}>Identity Verification</h4>
            
            <div className="form-group">
              <label htmlFor="docType">License Document Type</label>
              <select
                id="docType"
                className="form-select"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
              >
                <option value="Broker License">Customs Broker License</option>
                <option value="ID Card">National ID Card</option>
                <option value="GSTA">GST Agent ID</option>
                <option value="Passport">Passport</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="docNumber">Document ID/License Number</label>
              <input
                id="docNumber"
                type="text"
                className="form-input"
                placeholder="E.g., CB-WEST-98741"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ flexDirection: 'row', gap: '0.75rem', alignItems: 'flex-start', marginTop: '1rem' }}>
              <input
                id="verifyCheck"
                type="checkbox"
                style={{ marginTop: '0.2rem', cursor: 'pointer' }}
                checked={isVerifiedCheck}
                onChange={(e) => setIsVerifiedCheck(e.target.checked)}
              />
              <label htmlFor="verifyCheck" style={{ cursor: 'pointer', userSelect: 'none', fontSize: '0.825rem', lineHeight: '1.3' }}>
                I confirm that this document is valid, issued by the Customs Department, and that all information provided is accurate.
              </label>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Register & Verify'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
