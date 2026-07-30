import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState({
    summary: { totalCustomers: 0, declarationsFiled: 0, pendingClearances: 0, issuesFound: 0 },
    filingHistory: [],
    recentActivities: []
  });
  
  // Form State
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custGstin, setCustGstin] = useState('');
  
  // Search & Statuses
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [onboardLoading, setOnboardLoading] = useState(false);
  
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
    setUser(parsedUser);

    fetchDashboardData(token);
  }, [navigate]);

  const fetchDashboardData = async (token) => {
    setLoading(true);
    try {
      // Fetch customers
      const custRes = await fetch('http://localhost:5000/api/customers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const custData = await custRes.json();
      
      if (!custRes.ok) throw new Error(custData.message || 'Failed to fetch customers.');
      setCustomers(custData.customers || []);

      // Fetch stats
      const statsRes = await fetch('http://localhost:5000/api/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const statsData = await statsRes.json();
      if (statsRes.ok) {
        setStats(statsData.stats);
      }
    } catch (err) {
      setError(err.message || 'An error occurred fetching dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!custName || !custEmail || !custGstin) {
      setError('Please fill in all fields.');
      return;
    }

    // Client-side GSTIN format validation
    const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    const cleanGstin = custGstin.trim().toUpperCase();
    if (!gstinRegex.test(cleanGstin)) {
      setError('Invalid GSTIN format. Example: 27AACCT4843D1ZP (15 characters: 2 numbers, 5 letters, 4 numbers, 1 letter, 1 alphanumeric, Z, 1 alphanumeric).');
      return;
    }

    setOnboardLoading(true);
    const token = localStorage.getItem('token');

    try {
      const response = await fetch('http://localhost:5000/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: custName,
          email: custEmail,
          gstin: cleanGstin
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Onboarding failed.');
      }

      setSuccess('Customer onboarded successfully!');
      setCustName('');
      setCustEmail('');
      setCustGstin('');
      
      // Refresh customer list & stats
      fetchDashboardData(token);
    } catch (err) {
      setError(err.message || 'Error onboarding customer.');
    } finally {
      setOnboardLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // Filter customers based on search term
  const filteredCustomers = customers.filter(cust => 
    cust.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cust.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cust.gstin.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!user) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading dashboard...</div>;

  return (
    <div className="app-container fade-in">
      {/* Navigation */}
      <header className="navbar">
        <div className="nav-brand">
          <span>⚡ NEXI PORTAL</span>
        </div>
        <div className="nav-links">
          {user.role === 'admin' && (
            <button className="btn btn-secondary" onClick={() => navigate('/admin')}>
              🛡️ Admin View
            </button>
          )}
          <div className="nav-user">
            <span style={{ fontWeight: 500 }}>{user.name}</span>
            {user.identity_verified ? (
              <span className="badge badge-verified">✓ Verified Broker</span>
            ) : (
              <span className="badge badge-pending">🕒 Pending Verification</span>
            )}
          </div>
          <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="dashboard-container">
        {/* Profile and Greetings */}
        <div className="dashboard-header">
          <div>
            <h1 style={{ fontSize: '2.25rem', marginBottom: '0.25rem' }}>Broker Dashboard</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Onboard new importers/exporters and track declarations</p>
          </div>
          
          <div className="card" style={{ padding: '0.75rem 1.5rem', display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>License Details</p>
              <p style={{ fontSize: '0.95rem', fontWeight: 600 }}>{user.identity_document_type || 'License'}: {user.identity_document_number || 'N/A'}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Registered Email</p>
              <p style={{ fontSize: '0.95rem', fontWeight: 600 }}>{user.email}</p>
            </div>
          </div>
        </div>

        {/* Global Stats Overview */}
        <section className="grid-3col">
          <div className="card stat-widget">
            <div className="stat-icon blue">💼</div>
            <div className="stat-details">
              <h4>{stats.summary.totalCustomers}</h4>
              <p>Active Customers</p>
            </div>
          </div>
          <div className="card stat-widget">
            <div className="stat-icon green">📄</div>
            <div className="stat-details">
              <h4>{stats.summary.declarationsFiled}</h4>
              <p>Declarations Filed</p>
            </div>
          </div>
          <div className="card stat-widget">
            <div className="stat-icon amber">🕒</div>
            <div className="stat-details">
              <h4>{stats.summary.pendingClearances}</h4>
              <p>Pending Clearances</p>
            </div>
          </div>
        </section>

        {/* Split Grid */}
        <div className="grid-2col">
          {/* Left Column: Onboard Form */}
          <aside className="card dashboard-form">
            <h3>Onboard Exporter/Importer</h3>
            
            {error && (
              <div className="alert alert-danger" style={{ padding: '0.75rem' }}>
                {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success" style={{ padding: '0.75rem' }}>
                {success}
              </div>
            )}

            <form onSubmit={handleOnboardSubmit}>
              <div className="form-group">
                <label htmlFor="custName">Customer Company Name</label>
                <input
                  id="custName"
                  type="text"
                  className="form-input"
                  placeholder="Tata Logistics Ltd"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="custEmail">Corporate Email</label>
                <input
                  id="custEmail"
                  type="email"
                  className="form-input"
                  placeholder="compliance@tatacompanys.com"
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="custGstin">Indian GSTIN</label>
                <input
                  id="custGstin"
                  type="text"
                  className="form-input"
                  placeholder="27AACCT4843D1ZP"
                  maxLength={15}
                  value={custGstin}
                  onChange={(e) => setCustGstin(e.target.value)}
                  required
                />
                <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                  Must be exactly 15 characters matching the GSTIN format.
                </small>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={onboardLoading}>
                {onboardLoading ? 'Onboarding...' : 'Onboard Customer'}
              </button>
            </form>
          </aside>

          {/* Right Column: Customer List & Analytics */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Onboarded Customers List */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h3>Onboarded Clients</h3>
                <div className="search-bar" style={{ margin: 0 }}>
                  <input
                    type="text"
                    className="form-input search-input"
                    placeholder="Search by name, email, GSTIN..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {loading ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading clients...</div>
              ) : filteredCustomers.length === 0 ? (
                <div style={{ padding: '3rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <span>📭</span>
                  <p style={{ marginTop: '0.5rem' }}>No matching customers onboarded yet.</p>
                </div>
              ) : (
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Company Name</th>
                        <th>Email Address</th>
                        <th>GSTIN Number</th>
                        <th>Onboarded Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCustomers.map(cust => (
                        <tr key={cust.id}>
                          <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cust.name}</td>
                          <td>{cust.email}</td>
                          <td>
                            <code style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '0.2rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border-light)' }}>
                              {cust.gstin}
                            </code>
                          </td>
                          <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {new Date(cust.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Dummy Analytics & Graph */}
            <div className="card analytics-section">
              <h3>Customs Filings Volume (Last 7 Months)</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Showing monthly Customs Declaration volume trend. Data scales with onboarded customer base.</p>
              
              <div className="graph-mock-container">
                {stats.filingHistory.map((hist, idx) => {
                  const maxVal = Math.max(...stats.filingHistory.map(h => h.count), 1);
                  const barHeight = `${(hist.count / maxVal) * 100}%`;
                  return (
                    <div key={idx} className="graph-bar-wrapper">
                      <div className="graph-bar" style={{ height: barHeight }}>
                        <span className="graph-bar-val">{hist.count}</span>
                      </div>
                      <span className="graph-label">{hist.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Activity Log */}
            <div className="card">
              <h3 style={{ marginBottom: '1.25rem' }}>Recent Operations Activity</h3>
              <div className="activity-list">
                {stats.recentActivities.map((act) => (
                  <div key={act.id} className={`activity-item ${act.type}`}>
                    <span className="activity-msg">{act.message}</span>
                    <span className="activity-time">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </section>
        </div>
      </main>
    </div>
  );
}
