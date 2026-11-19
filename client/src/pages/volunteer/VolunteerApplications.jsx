import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { FileText, Clock, CheckCircle2, XCircle, AlertCircle, Building2 } from 'lucide-react';

export default function VolunteerApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/applications/my-applications');
      if (res.data.success) {
        setApplications(res.data.applications);
      }
    } catch (err) {
      console.error('Failed to fetch applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return <span className="badge badge-green"><CheckCircle2 size={13} /> Approved</span>;
      case 'shortlisted':
        return <span className="badge badge-blue"><Clock size={13} /> Shortlisted</span>;
      case 'rejected':
        return <span className="badge badge-red"><XCircle size={13} /> Rejected</span>;
      default:
        return <span className="badge badge-yellow"><Clock size={13} /> Under Review</span>;
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>My Applications</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Track status updates and review comments from community non-profits.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading applications...</div>
      ) : applications.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No applications submitted yet</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Browse active drives to find campaigns that match your skills.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {applications.map((app) => (
            <div key={app._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{app.opportunity?.title}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <Building2 size={14} /> {app.opportunity?.organization?.name || 'NGO'}
                  </div>
                </div>
                <div>{getStatusBadge(app.status)}</div>
              </div>

              {app.personalStatement && (
                <div style={{ backgroundColor: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                  <strong>Your Statement:</strong> "{app.personalStatement}"
                </div>
              )}

              {app.notes && (
                <div style={{ backgroundColor: '#eff6ff', padding: '0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', color: '#1e40af' }}>
                  <strong>NGO Coordinator Note:</strong> "{app.notes}"
                </div>
              )}

              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Applied on: {new Date(app.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
