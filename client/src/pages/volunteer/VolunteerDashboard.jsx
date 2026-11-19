import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import MatchDetailModal from '../../components/MatchDetailModal';
import { 
  Sparkles, 
  Award, 
  Clock, 
  FileText, 
  Calendar, 
  CheckSquare, 
  ArrowRight,
  TrendingUp,
  UserCheck
} from 'lucide-react';

export default function VolunteerDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Match Modal
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [selectedOppTitle, setSelectedOppTitle] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const [statsRes, recRes, schedRes, tasksRes] = await Promise.all([
        api.get('/volunteers/dashboard-stats'),
        api.get('/matches/recommendations/opportunities'),
        api.get('/schedules/volunteer'),
        api.get('/tasks/volunteer'),
      ]);

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (recRes.data.success) setRecommendations(recRes.data.recommendations.slice(0, 3));
      if (schedRes.data.success) setSchedules(schedRes.data.schedules.slice(0, 3));
      if (tasksRes.data.success) setTasks(tasksRes.data.tasks.slice(0, 3));
    } catch (err) {
      console.error('Error fetching volunteer dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenMatch = (rec) => {
    setSelectedMatch(rec);
    setSelectedOppTitle(rec.opportunity.title);
    setModalOpen(true);
  };

  if (loading) {
    return <div className="page-wrapper" style={{ textAlign: 'center', padding: '3rem' }}>Loading your dashboard...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Welcome & Profile Gauge Banner */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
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
          <span style={{ fontSize: '0.8rem', fontWeight: 700, backgroundColor: 'rgba(255,255,255,0.2)', padding: '0.25rem 0.65rem', borderRadius: '9999px', textTransform: 'uppercase' }}>
            Volunteer Portal
          </span>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '0.5rem', color: '#ffffff' }}>
            Welcome back, {user?.name}!
          </h1>
          <p style={{ opacity: 0.9, fontSize: '0.95rem', maxWidth: '540px', marginTop: '0.25rem' }}>
            Your AI matching profile is active. Here is a summary of your civic contributions and high-compatibility opportunities.
          </p>
        </div>

        {/* Profile Completion Bar */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(10px)',
          padding: '1.25rem',
          borderRadius: 'var(--radius-md)',
          minWidth: '220px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            <span>Profile Completion</span>
            <span>{stats?.profileCompletion || 60}%</span>
          </div>
          <div style={{ height: '8px', backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: '9999px', overflow: 'hidden' }}>
            <div style={{ width: `${stats?.profileCompletion || 60}%`, height: '100%', backgroundColor: '#34d399', borderRadius: '9999px' }} />
          </div>
          <Link to="/volunteer/profile" style={{ display: 'inline-block', fontSize: '0.75rem', marginTop: '0.5rem', color: '#ffffff', textDecoration: 'underline' }}>
            Enhance bio & skills →
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>
            <Clock size={24} />
          </div>
          <div>
            <div className="kpi-value">{stats?.totalHours || 0}</div>
            <div className="kpi-label">Verified Hours Served</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#ecfdf5', color: '#10b981' }}>
            <Award size={24} />
          </div>
          <div>
            <div className="kpi-value">{stats?.completedActivities || 0}</div>
            <div className="kpi-label">Completed Campaigns</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#f5f3ff', color: '#7c3aed' }}>
            <FileText size={24} />
          </div>
          <div>
            <div className="kpi-value">{stats?.totalApplications || 0}</div>
            <div className="kpi-label">Total Applications</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#fffbeb', color: '#f59e0b' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="kpi-value">{stats?.rating || 5.0} ★</div>
            <div className="kpi-label">Volunteer Rating</div>
          </div>
        </div>
      </div>

      {/* Top AI Recommended Opportunities Section */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem' }}>
              <Sparkles size={16} /> Python Recommendation Engine
            </div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Top Recommended Drives For You</h2>
          </div>
          <Link to="/volunteer/opportunities" className="btn btn-outline btn-sm">
            View All ({recommendations.length}) <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid-3">
          {recommendations.map((rec) => (
            <div key={rec.opportunity._id} style={{
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-md)',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              height: '100%'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <span className="badge badge-blue">{rec.opportunity.category}</span>
                <span className={`compatibility-meter ${rec.compatibilityScore >= 80 ? 'match-high' : 'match-med'}`}>
                  {rec.compatibilityScore}%
                </span>
              </div>

              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                {rec.opportunity.title}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem', flex: 1 }}>
                {rec.opportunity.description?.slice(0, 100)}...
              </p>

              <div style={{ fontSize: '0.75rem', color: '#166534', backgroundColor: '#f0fdf4', padding: '0.5rem', borderRadius: '4px', marginBottom: '0.75rem' }}>
                <strong>Matched:</strong> {rec.skillGap.matchedSkills.slice(0, 2).join(', ') || 'Qualifications'}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                <button onClick={() => handleOpenMatch(rec)} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                  <Sparkles size={13} /> Breakdown
                </button>
                <Link to="/volunteer/opportunities" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                  Apply
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Schedules & Assigned Tasks Grid */}
      <div className="grid-2">
        {/* Upcoming Shifts */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={18} color="var(--primary)" /> Upcoming Shifts
            </h3>
            <Link to="/volunteer/schedules" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
              View Schedule →
            </Link>
          </div>

          {schedules.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', padding: '1rem 0' }}>No upcoming shifts scheduled.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {schedules.map((s) => (
                <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{s.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(s.date).toLocaleDateString()} • {s.startTime} - {s.endTime}
                    </div>
                  </div>
                  <span className="badge badge-green">{s.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Assigned Tasks */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckSquare size={18} color="#10b981" /> Assigned Tasks
            </h3>
            <Link to="/volunteer/tasks" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
              View Tasks →
            </Link>
          </div>

          {tasks.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', padding: '1rem 0' }}>No active tasks assigned yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {tasks.map((t) => (
                <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{t.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Priority: {t.priority} • Due: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'Flexible'}
                    </div>
                  </div>
                  <span className={`badge ${t.status === 'completed' ? 'badge-green' : 'badge-yellow'}`}>
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Match Detail Modal */}
      <MatchDetailModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        match={selectedMatch}
        opportunityTitle={selectedOppTitle}
      />
    </div>
  );
}
