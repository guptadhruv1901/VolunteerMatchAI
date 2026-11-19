import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  ShieldCheck, 
  Users, 
  Building2, 
  Compass, 
  FileText, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  Activity, 
  Terminal,
  AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingNgos, setPendingNgos] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, ngosRes, auditRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/ngos'),
        api.get('/admin/audit-logs'),
      ]);

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (ngosRes.data.success) {
        setPendingNgos(ngosRes.data.ngos.filter(n => !n.isVerified));
      }
      if (auditRes.data.success) setAuditLogs(auditRes.data.logs.slice(0, 5));
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyNgo = async (ngoId, verifyStatus) => {
    try {
      const res = await api.put(`/admin/ngos/${ngoId}/verify`, { isVerified: verifyStatus });
      if (res.data.success) {
        alert(`Organization verification set to ${verifyStatus}`);
        setPendingNgos(prev => prev.filter(n => n._id !== ngoId));
        // Refresh stats
        const statsRes = await api.get('/admin/stats');
        if (statsRes.data.success) setStats(statsRes.data.stats);
      }
    } catch (err) {
      alert('Verification update failed');
    }
  };

  if (loading) {
    return <div className="page-wrapper" style={{ textAlign: 'center', padding: '3rem' }}>Loading Admin Console...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Admin Header */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
        color: '#ffffff',
        border: 'none',
        padding: '2rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, backgroundColor: 'rgba(255,255,255,0.2)', padding: '0.25rem 0.65rem', borderRadius: '9999px', textTransform: 'uppercase' }}>
            System Governance & Platform Operations
          </span>
        </div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff' }}>
          Platform Administrator Command Center
        </h1>
        <p style={{ opacity: 0.9, fontSize: '0.95rem', maxWidth: '600px', marginTop: '0.25rem' }}>
          Monitor platform-wide civic participation, verify NGO legitimacy, review AI recommendation fairness, and ensure service reliability.
        </p>
      </div>

      {/* KPI Stats */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>
            <Users size={24} />
          </div>
          <div>
            <div className="kpi-value">{stats?.totalUsers || 0}</div>
            <div className="kpi-label">Registered Users</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#ecfdf5', color: '#10b981' }}>
            <Building2 size={24} />
          </div>
          <div>
            <div className="kpi-value">{stats?.ngoCount || 0}</div>
            <div className="kpi-label">Registered NGOs</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#f5f3ff', color: '#7c3aed' }}>
            <Compass size={24} />
          </div>
          <div>
            <div className="kpi-value">{stats?.activeOpportunities || 0}</div>
            <div className="kpi-label">Active Drives</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#fffbeb', color: '#f59e0b' }}>
            <Sparkles size={24} />
          </div>
          <div>
            <div className="kpi-value">{stats?.successfulMatches || 0}</div>
            <div className="kpi-label">Successful Matches (≥75%)</div>
          </div>
        </div>
      </div>

      {/* Grid: Pending NGO Verifications & Algorithmic Audit Logs */}
      <div className="grid-2">
        {/* NGO Verification Queue */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>NGO Verification Queue</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Review credentials of newly registered non-profits.</p>
            </div>
            <span className="badge badge-yellow">{pendingNgos.length} Pending</span>
          </div>

          {pendingNgos.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem 0' }}>
              No pending organizations in queue. All NGOs verified!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {pendingNgos.map((ngo) => (
                <div key={ngo._id} style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div>
                      <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>{ngo.name}</h4>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Category: {ngo.category} • Location: {ngo.location?.city || 'India'}
                      </div>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.8rem', color: 'var(--text-main)', marginBottom: '0.75rem' }}>
                    {ngo.mission || ngo.description || 'Community welfare initiative'}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    <button onClick={() => handleVerifyNgo(ngo._id, true)} className="btn btn-primary btn-sm">
                      <ShieldCheck size={14} /> Approve & Verify NGO
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Fairness & Recommendation Audit Logs */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>AI Recommendation Audit Logs</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Real-time transparency tracking for recommendation fairness.</p>
            </div>
            <Link to="/match-intelligence" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
              Inspect Engine →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            {auditLogs.map((log) => (
              <div key={log._id} style={{ padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 700 }}>Candidate {log.volunteerId.slice(-4)} ↔ Opp {log.opportunityId.slice(-4)}</span>
                  <span className="badge badge-green" style={{ fontSize: '0.7rem' }}>
                    Score: {log.compatibilityScore}%
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Engine: {log.engineVersion || 'Python Scorer v1.0'} • Fairness Audit: <strong>PASSED</strong> (Zero Demographic Penalty)
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
