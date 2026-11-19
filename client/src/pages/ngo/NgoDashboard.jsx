import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  Building2, 
  Users, 
  FileText, 
  Clock, 
  Plus, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function NgoDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [recentApplications, setRecentApplications] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const [statsRes, appsRes, oppsRes] = await Promise.all([
        api.get('/organizations/dashboard-stats'),
        api.get('/applications/organization?status=applied'),
        api.get('/opportunities/my-opportunities'),
      ]);

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (appsRes.data.success) setRecentApplications(appsRes.data.applications.slice(0, 4));
      if (oppsRes.data.success) setOpportunities(oppsRes.data.opportunities.slice(0, 3));
    } catch (err) {
      console.error('Failed to load NGO dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      const res = await api.put(`/applications/${appId}/status`, { status: newStatus });
      if (res.data.success) {
        setRecentApplications(prev => prev.filter(a => a._id !== appId));
        alert(`Application marked as ${newStatus}`);
      }
    } catch (err) {
      alert('Failed to update application status');
    }
  };

  if (loading) {
    return <div className="page-wrapper" style={{ textAlign: 'center', padding: '3rem' }}>Loading NGO Portal...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header Banner */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, #0f766e 0%, #0d9488 100%)',
        color: '#ffffff',
        border: 'none',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem',
        padding: '2rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, backgroundColor: 'rgba(255,255,255,0.2)', padding: '0.25rem 0.65rem', borderRadius: '9999px', textTransform: 'uppercase' }}>
              NGO Coordination Hub
            </span>
            {stats?.isVerified && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#ffffff', color: '#0f766e', padding: '0.25rem 0.65rem', borderRadius: '9999px' }}>
                <ShieldCheck size={14} /> Verified Organization
              </span>
            )}
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff' }}>
            {user?.name}
          </h1>
          <p style={{ opacity: 0.9, fontSize: '0.95rem', maxWidth: '540px', marginTop: '0.25rem' }}>
            Manage active community drives, review AI-scored volunteer applicants, and coordinate shifts with automated conflict detection.
          </p>
        </div>

        <div>
          <Link to="/ngo/opportunities" className="btn btn-secondary btn-lg" style={{ backgroundColor: '#ffffff', color: '#0f766e', fontWeight: 700 }}>
            <Plus size={18} /> Create New Drive
          </Link>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#f0fdfa', color: '#0d9488' }}>
            <Building2 size={24} />
          </div>
          <div>
            <div className="kpi-value">{stats?.totalOpportunities || 0}</div>
            <div className="kpi-label">Total Campaigns</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>
            <FileText size={24} />
          </div>
          <div>
            <div className="kpi-value">{stats?.totalApplications || 0}</div>
            <div className="kpi-label">Total Applications</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#fffbeb', color: '#d97706' }}>
            <Clock size={24} />
          </div>
          <div>
            <div className="kpi-value">{stats?.pendingApplications || 0}</div>
            <div className="kpi-label">Pending Reviews</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#ecfdf5', color: '#10b981' }}>
            <Users size={24} />
          </div>
          <div>
            <div className="kpi-value">{stats?.approvedVolunteers || 0}</div>
            <div className="kpi-label">Active Volunteers</div>
          </div>
        </div>
      </div>

      {/* Grid: Pending Applications & Active Opportunities */}
      <div className="grid-2">
        {/* Pending Applications Review */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Applicants Awaiting Review</h3>
            <Link to="/ngo/applications" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
              View All →
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', padding: '1.5rem 0', textAlign: 'center' }}>
              All volunteer applications have been reviewed!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentApplications.map((app) => (
                <div key={app._id} style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div>
                      <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>{app.volunteer?.name}</h4>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Applied for: {app.opportunity?.title}
                      </div>
                    </div>
                    <span className="badge badge-yellow">Pending Review</span>
                  </div>

                  {app.personalStatement && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-main)', backgroundColor: 'var(--bg-subtle)', padding: '0.5rem', borderRadius: '4px', marginBottom: '0.75rem' }}>
                      "{app.personalStatement}"
                    </p>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    <button onClick={() => handleUpdateStatus(app._id, 'shortlisted')} className="btn btn-secondary btn-sm">
                      Shortlist
                    </button>
                    <button onClick={() => handleUpdateStatus(app._id, 'approved')} className="btn btn-primary btn-sm">
                      <CheckCircle2 size={13} /> Approve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Campaigns */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Active Campaigns</h3>
            <Link to="/ngo/opportunities" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
              Manage Drives →
            </Link>
          </div>

          {opportunities.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', padding: '1.5rem 0', textAlign: 'center' }}>
              No active drives. Create your first campaign!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {opportunities.map((opp) => (
                <div key={opp._id} style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>{opp.title}</h4>
                    <span className="badge badge-green">{opp.status}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    Enrolled: {opp.enrolledCount || 0} / {opp.capacity} volunteers
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    <Link to={`/ngo/candidates?opportunityId=${opp._id}`} className="btn btn-secondary btn-sm">
                      <Sparkles size={13} /> Find Candidates
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
