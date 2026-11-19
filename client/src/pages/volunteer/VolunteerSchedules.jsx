import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Calendar, Clock, AlertTriangle, CheckCircle2, Building2 } from 'lucide-react';

export default function VolunteerSchedules() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const res = await api.get('/schedules/volunteer');
      if (res.data.success) {
        setSchedules(res.data.schedules);
      }
    } catch (err) {
      console.error('Failed to load schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Volunteering Schedules & Shifts</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Real-time calendar view with automated overlap conflict detection.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading schedules...</div>
      ) : schedules.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No shifts currently scheduled</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            When an NGO approves your application and books a shift, it will appear here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {schedules.map((s) => (
            <div key={s._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{s.title}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Campaign: {s.opportunity?.title} • {s.organization?.name}
                  </div>
                </div>

                <span className={`badge ${s.status === 'confirmed' ? 'badge-green' : 'badge-blue'}`}>
                  {s.status}
                </span>
              </div>

              {/* Conflict Alert if any */}
              {s.hasConflict && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  backgroundColor: 'var(--warning-light)',
                  color: '#92400e',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.85rem',
                  marginBottom: '1rem',
                  border: '1px solid #fde68a'
                }}>
                  <AlertTriangle size={18} color="#d97706" />
                  <span><strong>Schedule Conflict Warning:</strong> {s.conflictReason || 'Another activity overlaps with this time window.'}</span>
                </div>
              )}

              <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-main)', borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Calendar size={15} color="var(--primary)" /> {new Date(s.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Clock size={15} color="var(--primary)" /> {s.startTime} - {s.endTime}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
