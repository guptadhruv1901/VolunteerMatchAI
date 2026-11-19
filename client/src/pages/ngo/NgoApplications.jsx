import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { FileText, CheckCircle2, Clock, XCircle, Users, Check, X, Filter } from 'lucide-react';

export default function NgoApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      let query = '/applications/organization';
      if (statusFilter) query += `?status=${statusFilter}`;
      const res = await api.get(query);
      if (res.data.success) {
        setApplications(res.data.applications);
      }
    } catch (err) {
      console.error('Failed to load applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      const res = await api.put(`/applications/${appId}/status`, { status: newStatus });
      if (res.data.success) {
        setApplications(prev => prev.map(a => a._id === appId ? { ...a, status: newStatus } : a));
        alert(`Application status updated to ${newStatus}`);
      }
    } catch (err) {
      alert('Error updating status: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Volunteer Applications Review</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Evaluate incoming volunteer applications and assign status transitions.
          </p>
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={16} color="var(--text-muted)" />
          <select className="select" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="applied">Pending Review</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading applications...</div>
      ) : applications.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No applications found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            No applicants match the current filter.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {applications.map((app) => (
            <div key={app._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{app.volunteer?.name}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Email: {app.volunteer?.email} • Campaign: <strong>{app.opportunity?.title}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span className={`badge ${app.status === 'approved' ? 'badge-green' : (app.status === 'shortlisted' ? 'badge-blue' : (app.status === 'rejected' ? 'badge-red' : 'badge-yellow'))}`}>
                    {app.status}
                  </span>
                </div>
              </div>

              {app.personalStatement && (
                <div style={{ backgroundColor: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                  <strong>Personal Statement:</strong> "{app.personalStatement}"
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Applied: {new Date(app.createdAt).toLocaleDateString()}
                </div>

                {/* Status Action Buttons */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {app.status !== 'shortlisted' && app.status !== 'approved' && (
                    <button onClick={() => handleStatusChange(app._id, 'shortlisted')} className="btn btn-secondary btn-sm">
                      Shortlist
                    </button>
                  )}
                  {app.status !== 'approved' && (
                    <button onClick={() => handleStatusChange(app._id, 'approved')} className="btn btn-primary btn-sm">
                      <Check size={14} /> Approve Volunteer
                    </button>
                  )}
                  {app.status !== 'rejected' && (
                    <button onClick={() => handleStatusChange(app._id, 'rejected')} className="btn btn-secondary btn-sm" style={{ color: 'var(--danger)' }}>
                      <X size={14} /> Reject
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
