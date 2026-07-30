import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [brokers, setBrokers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      localStorage.clear();
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.role !== 'admin') {
      // Force non-admins out of the admin panel
      navigate('/dashboard');
      return;
    }

    setUser(parsedUser);
    fetchAdminData(token);
  }, [navigate]);

  const fetchAdminData = async (token) => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch brokers
      const brokersRes = await fetch('http://localhost:5000/api/admin/brokers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const brokersData = await brokersRes.json();
      if (!brokersRes.ok) throw new Error(brokersData.message || 'Failed to fetch brokers.');
      setBrokers(brokersData.brokers || []);

      // 2. Fetch all customers
      const custRes = await fetch('http://localhost:5000/api/customers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const custData = await custRes.json();
      if (!custRes.ok) throw new Error(custData.message || 'Failed to fetch customers.');
      setCustomers(custData.customers || []);
    } catch (err) {
      setError(err.message || 'An error occurred fetching administration data.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVerification = async (brokerId, currentStatus) => {
    setError('');
    setSuccess('');
    const token = localStorage.getItem('token');

    try {
      const res = await fetch(`http://localhost:5000/api/admin/brokers/${brokerId}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ verified: !currentStatus })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update verification status.');

      setSuccess(data.message || 'Broker verification updated successfully.');
      
      // Update local state instantly
      setBrokers(brokers.map(b => b.id === brokerId ? { ...b, identity_verified: !currentStatus } : b));
    } catch (err) {
      setError(err.message || 'Error updating broker verification.');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  if (!user) return <div style={{ padding: '2rem', textAlign: 'center' }}>Verifying Administrator access...</div>;

  const totalBrokers = brokers.length;
  const verifiedBrokers = brokers.filter(b => b.identity_verified).length;
  const pendingBrokers = totalBrokers - verifiedBrokers;
  const totalCustomers = customers.length;

  return (
    <div className="app-container fade-in">
      {/* Navigation */}
      <header className="navbar">
        <div className="nav-brand">
          <span>⚡ NEXI ADMIN PORTAL</span>
        </div>
        <div className="nav-links">
          <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
            📊 Regular Dashboard
          </button>
          <div className="nav-user">
            <span style={{ fontWeight: 500 }}>{user.name}</span>
            <span className="badge badge-admin">🛡️ System Admin</span>
          </div>
          <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="dashboard-container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1 style={{ fontSize: '2.25rem', marginBottom: '0.25rem' }}>Global Administration Dashboard</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Verify customs broker identities and inspect global client onboarding compliance</p>
          </div>
        </div>

        {/* Global Stats Overview */}
        <section className="grid-3col">
          <div className="card stat-widget">
            <div className="stat-icon purple">🛡️</div>
            <div className="stat-details">
              <h4>{totalBrokers}</h4>
              <p>Total Registered Brokers</p>
            </div>
          </div>
          <div className="card stat-widget">
            <div className="stat-icon green">💼</div>
            <div className="stat-details">
              <h4>{totalCustomers}</h4>
              <p>Total Onboarded Clients</p>
            </div>
          </div>
          <div className="card stat-widget">
            <div className="stat-icon amber">🕒</div>
            <div className="stat-details">
              <h4>{pendingBrokers}</h4>
              <p>Pending Verifications</p>
            </div>
          </div>
        </section>

        {error && (
          <div className="alert alert-danger" style={{ margin: '1rem 0' }}>
            <span>⚠️</span> {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" style={{ margin: '1rem 0' }}>
            <span>✓</span> {success}
          </div>
        )}

        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading system records...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            
            {/* Brokers List */}
            <div className="card">
              <h3 style={{ marginBottom: '1.25rem' }}>Registered Customs Brokers</h3>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Broker Name</th>
                      <th>Email Address</th>
                      <th>License / Document Details</th>
                      <th>Clients Onboarded</th>
                      <th>Verification Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {brokers.map(b => (
                      <tr key={b.id}>
                        <td style={{ fontWeight: 600 }}>{b.name}</td>
                        <td>{b.email}</td>
                        <td>
                          <div style={{ fontSize: '0.9rem' }}>
                            <span style={{ color: 'var(--text-muted)' }}>{b.identity_document_type || 'License'}:</span>{' '}
                            <code style={{ background: 'rgba(255,255,255,0.05)', padding: '0.1rem 0.3rem', borderRadius: '4px' }}>
                              {b.identity_document_number || 'N/A'}
                            </code>
                          </div>
                        </td>
                        <td style={{ fontWeight: 600, color: 'var(--secondary)', paddingLeft: '1.5rem' }}>
                          {b.customer_count || 0}
                        </td>
                        <td>
                          {b.identity_verified ? (
                            <span className="badge badge-verified">✓ Verified</span>
                          ) : (
                            <span className="badge badge-pending">🕒 Pending</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            className={`btn ${b.identity_verified ? 'btn-secondary' : 'btn-primary'}`}
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                            onClick={() => handleToggleVerification(b.id, b.identity_verified)}
                          >
                            {b.identity_verified ? 'Revoke Verify' : 'Approve Verify'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Global Customers List */}
            <div className="card">
              <h3 style={{ marginBottom: '1.25rem' }}>Global Onboarded Importers/Exporters Compliance List</h3>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Customer Name</th>
                      <th>Corporate Email</th>
                      <th>Indian GSTIN Number</th>
                      <th>Onboarded By Broker</th>
                      <th>Compliance Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map(c => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: 600 }}>{c.name}</td>
                        <td>{c.email}</td>
                        <td>
                          <code style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border-light)' }}>
                            {c.gstin}
                          </code>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.9rem' }}>
                            <span style={{ fontWeight: 500 }}>{c.broker_name || 'System Admin'}</span>
                            <br />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.broker_email || 'admin@nexi.com'}</span>
                          </div>
                        </td>
                        <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {new Date(c.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
