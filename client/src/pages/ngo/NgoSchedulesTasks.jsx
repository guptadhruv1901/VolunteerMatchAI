import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Calendar, CheckSquare, Plus, Clock, AlertTriangle, CheckCircle2, User, X } from 'lucide-react';

export default function NgoSchedulesTasks() {
  const [schedules, setSchedules] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tabs
  const [activeTab, setActiveTab] = useState('schedules'); // 'schedules' or 'tasks'

  // Schedule Modal
  const [isSchedModalOpen, setIsSchedModalOpen] = useState(false);
  const [schedOppId, setSchedOppId] = useState('');
  const [schedVolId, setSchedVolId] = useState('');
  const [schedTitle, setSchedTitle] = useState('');
  const [schedDate, setSchedDate] = useState('');
  const [schedStartTime, setSchedStartTime] = useState('09:00');
  const [schedEndTime, setSchedEndTime] = useState('13:00');
  const [forceOverride, setForceOverride] = useState(false);
  const [conflictError, setConflictError] = useState(null);

  // Task Modal
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskOppId, setTaskOppId] = useState('');
  const [taskVolId, setTaskVolId] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskPriority, setTaskPriority] = useState('medium');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [schedRes, oppsRes, appsRes] = await Promise.all([
        api.get('/schedules/organization'),
        api.get('/opportunities/my-opportunities'),
        api.get('/applications/organization?status=approved'),
      ]);

      if (schedRes.data.success) setSchedules(schedRes.data.schedules);
      if (oppsRes.data.success) {
        setOpportunities(oppsRes.data.opportunities);
        if (oppsRes.data.opportunities.length > 0) {
          setSchedOppId(oppsRes.data.opportunities[0]._id);
          setTaskOppId(oppsRes.data.opportunities[0]._id);
        }
      }
      if (appsRes.data.success) {
        // Extract unique volunteers from approved apps
        const volMap = {};
        appsRes.data.applications.forEach(a => {
          if (a.volunteer) volMap[a.volunteer._id] = a.volunteer;
        });
        const volList = Object.values(volMap);
        setVolunteers(volList);
        if (volList.length > 0) {
          setSchedVolId(volList[0]._id);
          setTaskVolId(volList[0]._id);
        }
      }
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    setConflictError(null);
    try {
      const res = await api.post('/schedules', {
        opportunityId: schedOppId,
        volunteerId: schedVolId,
        title: schedTitle,
        date: schedDate,
        startTime: schedStartTime,
        endTime: schedEndTime,
        forceOverride,
      });

      if (res.data.success) {
        alert('Schedule successfully booked!');
        setIsSchedModalOpen(false);
        setSchedTitle('');
        setForceOverride(false);
        setConflictError(null);
        fetchData();
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setConflictError(err.response.data.message);
      } else {
        alert('Error creating schedule: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/tasks', {
        opportunityId: taskOppId,
        volunteerId: taskVolId,
        title: taskTitle,
        description: taskDesc,
        dueDate: taskDueDate,
        priority: taskPriority,
      });

      if (res.data.success) {
        alert('Task assigned successfully!');
        setIsTaskModalOpen(false);
        setTaskTitle('');
        setTaskDesc('');
        fetchData();
      }
    } catch (err) {
      alert('Error creating task: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Schedules & Volunteer Tasks</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Book shift slots with automated overlap conflict detection and delegate preparation tasks.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={() => setIsSchedModalOpen(true)} className="btn btn-primary btn-sm">
            <Plus size={16} /> Schedule Shift
          </button>
          <button onClick={() => setIsTaskModalOpen(true)} className="btn btn-secondary btn-sm">
            <Plus size={16} /> Assign Task
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-light)', marginBottom: '1.5rem' }}>
        <button
          onClick={() => setActiveTab('schedules')}
          style={{
            padding: '0.625rem 1rem',
            border: 'none',
            borderBottom: activeTab === 'schedules' ? '3px solid var(--primary)' : '3px solid transparent',
            background: 'none',
            fontWeight: activeTab === 'schedules' ? 700 : 500,
            color: activeTab === 'schedules' ? 'var(--primary)' : 'var(--text-muted)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          <Calendar size={16} /> Scheduled Shifts ({schedules.length})
        </button>
      </div>

      {/* Shift Calendar List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading coordination data...</div>
      ) : schedules.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No shifts currently booked</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', marginBottom: '1rem' }}>
            Schedule an approved volunteer for a campaign shift.
          </p>
          <button onClick={() => setIsSchedModalOpen(true)} className="btn btn-primary btn-sm">
            <Plus size={15} /> Book Shift
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {schedules.map((s) => (
            <div key={s._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.5rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{s.title}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Volunteer: <strong>{s.volunteer?.name}</strong> • Campaign: {s.opportunity?.title}
                  </div>
                </div>

                <span className={`badge ${s.status === 'confirmed' ? 'badge-green' : 'badge-blue'}`}>
                  {s.status}
                </span>
              </div>

              {s.hasConflict && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--warning-light)', color: '#92400e', padding: '0.5rem', borderRadius: '4px', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                  <AlertTriangle size={15} /> {s.conflictReason}
                </div>
              )}

              <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-light)', paddingTop: '0.5rem' }}>
                <div>Date: {new Date(s.date).toLocaleDateString()}</div>
                <div>Time: {s.startTime} - {s.endTime}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Shift Modal with Conflict Detection */}
      {isSchedModalOpen && (
        <div className="modal-overlay" onClick={() => setIsSchedModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Schedule Volunteer Shift</h3>
              <button onClick={() => setIsSchedModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {conflictError && (
              <div style={{
                backgroundColor: 'var(--warning-light)',
                border: '1px solid #fde68a',
                padding: '0.875rem',
                borderRadius: 'var(--radius-md)',
                color: '#92400e',
                fontSize: '0.85rem',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                  <AlertTriangle size={16} /> Conflict Prevention Warning
                </div>
                <p>{conflictError}</p>
                <div style={{ marginTop: '0.5rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={forceOverride}
                      onChange={(e) => setForceOverride(e.target.checked)}
                    />
                    <span style={{ fontWeight: 600 }}>Administrator Explicit Override (Assign despite conflict)</span>
                  </label>
                </div>
              </div>
            )}

            <form onSubmit={handleCreateSchedule} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  Select Campaign
                </label>
                <select className="select" value={schedOppId} onChange={(e) => setSchedOppId(e.target.value)}>
                  {opportunities.map(o => (
                    <option key={o._id} value={o._id}>{o.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  Select Volunteer
                </label>
                <select className="select" value={schedVolId} onChange={(e) => setSchedVolId(e.target.value)}>
                  {volunteers.map(v => (
                    <option key={v._id} value={v._id}>{v.name} ({v.email})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  Shift Title
                </label>
                <input
                  type="text"
                  required
                  className="input"
                  placeholder="e.g. Morning Tree Guard Setup Shift"
                  value={schedTitle}
                  onChange={(e) => setSchedTitle(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  Shift Date
                </label>
                <input
                  type="date"
                  required
                  className="input"
                  value={schedDate}
                  onChange={(e) => setSchedDate(e.target.value)}
                />
              </div>

              <div className="grid-2">
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    className="input"
                    value={schedStartTime}
                    onChange={(e) => setSchedStartTime(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    className="input"
                    value={schedEndTime}
                    onChange={(e) => setSchedEndTime(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setIsSchedModalOpen(false)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Confirm Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Modal */}
      {isTaskModalOpen && (
        <div className="modal-overlay" onClick={() => setIsTaskModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Assign Volunteer Task</h3>
              <button onClick={() => setIsTaskModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Campaign</label>
                <select className="select" value={taskOppId} onChange={(e) => setTaskOppId(e.target.value)}>
                  {opportunities.map(o => (
                    <option key={o._id} value={o._id}>{o.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Assign To Volunteer</label>
                <select className="select" value={taskVolId} onChange={(e) => setTaskVolId(e.target.value)}>
                  {volunteers.map(v => (
                    <option key={v._id} value={v._id}>{v.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Task Title</label>
                <input
                  type="text"
                  required
                  className="input"
                  placeholder="e.g. Print safety handouts"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Description</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                />
              </div>

              <div className="grid-2">
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Priority</label>
                  <select className="select" value={taskPriority} onChange={(e) => setTaskPriority(e.target.value)}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Due Date</label>
                  <input
                    type="date"
                    className="input"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setIsTaskModalOpen(false)} className="btn btn-secondary btn-sm">Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Assign Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
