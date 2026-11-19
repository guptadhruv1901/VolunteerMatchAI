import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { CheckSquare, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function VolunteerTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await api.get('/tasks/volunteer');
      if (res.data.success) {
        setTasks(res.data.tasks);
      }
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      const res = await api.put(`/tasks/${taskId}/status`, { status: newStatus });
      if (res.data.success) {
        setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus } : t));
      }
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Assigned Campaign Tasks</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Action items and preparation responsibilities delegated by your NGO coordinators.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No assigned tasks</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            When an NGO coordinator assigns a task for your campaign, it will appear here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {tasks.map((task) => (
            <div key={task._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{task.title}</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Campaign: {task.opportunity?.title} • {task.organization?.name}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <span className={`badge ${task.priority === 'high' ? 'badge-red' : (task.priority === 'medium' ? 'badge-yellow' : 'badge-gray')}`}>
                    {task.priority} priority
                  </span>
                  <span className={`badge ${task.status === 'completed' ? 'badge-green' : 'badge-blue'}`}>
                    {task.status}
                  </span>
                </div>
              </div>

              {task.description && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                  {task.description}
                </p>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'Flexible'}
                </div>

                {/* Status Toggle Buttons */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {task.status !== 'in_progress' && task.status !== 'completed' && (
                    <button onClick={() => handleUpdateStatus(task._id, 'in_progress')} className="btn btn-secondary btn-sm">
                      Start Task
                    </button>
                  )}
                  {task.status !== 'completed' ? (
                    <button onClick={() => handleUpdateStatus(task._id, 'completed')} className="btn btn-primary btn-sm">
                      <CheckCircle2 size={14} /> Mark Done
                    </button>
                  ) : (
                    <button onClick={() => handleUpdateStatus(task._id, 'todo')} className="btn btn-secondary btn-sm">
                      Reopen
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
