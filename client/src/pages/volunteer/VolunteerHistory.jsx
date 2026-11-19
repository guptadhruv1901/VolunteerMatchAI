import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Award, Clock, CheckCircle2, ShieldCheck, X, Download } from 'lucide-react';

export default function VolunteerHistory() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [totalHours, setTotalHours] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeCert, setActiveCert] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/participation/my-history');
      if (res.data.success) {
        setHistory(res.data.history || []);
        setTotalHours(res.data.totalHours || 0);
      }
    } catch (err) {
      console.error('Failed to load participation history:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Civic Service History & Records</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Official record of your verified volunteer hours, completed drives, and certificates of civic recognition.
        </p>
      </div>

      {/* Summary KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>
            <Clock size={24} />
          </div>
          <div>
            <div className="kpi-value">{totalHours} hrs</div>
            <div className="kpi-label">Total Verified Hours</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#ecfdf5', color: '#10b981' }}>
            <Award size={24} />
          </div>
          <div>
            <div className="kpi-value">{history.length}</div>
            <div className="kpi-label">Completed Drives</div>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading records...</div>
      ) : history.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No participation records yet</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            When you complete a drive and the NGO verifies your attendance, your official record will appear here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {history.map((rec) => (
            <div key={rec._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span className="badge badge-green">
                      <ShieldCheck size={13} /> Verified by NGO
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      ID: {rec.certificateId}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{rec.opportunity?.title}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Organization: {rec.organization?.name}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary)' }}>
                    {rec.hoursServed} Hours
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {new Date(rec.completionDate).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {rec.notes && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  "{rec.notes}"
                </p>
              )}

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={() => setActiveCert(rec)} className="btn btn-outline btn-sm">
                  <Award size={14} /> View Certificate of Appreciation
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certificate Modal */}
      {activeCert && (
        <div className="modal-overlay" onClick={() => setActiveCert(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px', border: '8px solid #bfdbfe', textAlign: 'center', padding: '2.5rem 2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setActiveCert(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <Award size={48} color="#2563eb" style={{ margin: '0 auto 1rem auto' }} />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#1e40af' }}>
              Certificate of Civic Appreciation
            </h2>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              VolunteerMatch AI Verified Community Recognition
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>This is proudly presented to</p>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0.5rem 0 1rem 0', color: 'var(--text-main)', borderBottom: '2px solid var(--primary)', display: 'inline-block', paddingBottom: '0.25rem' }}>
              {user?.name}
            </h3>

            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-main)', maxWidth: '480px', margin: '0 auto 1.5rem auto' }}>
              In grateful recognition of contributing <strong>{activeCert.hoursServed} verified volunteer hours</strong> toward <strong>'{activeCert.opportunity?.title}'</strong>, facilitated by <strong>{activeCert.organization?.name}</strong>.
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <div>
                <strong>Certificate ID:</strong> {activeCert.certificateId}
              </div>
              <div>
                <strong>Date:</strong> {new Date(activeCert.completionDate).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
