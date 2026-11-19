import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Sparkles, Trash2, Edit3, Users, Calendar, MapPin, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NgoOpportunities() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create Opportunity Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Environmental Conservation');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [workingMode, setWorkingMode] = useState('on-site');
  const [city, setCity] = useState('');
  const [capacity, setCapacity] = useState(10);
  const [scheduleTime, setScheduleTime] = useState('');

  // AI drafting state
  const [drafting, setDrafting] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      const res = await api.get('/opportunities/my-opportunities');
      if (res.data.success) {
        setOpportunities(res.data.opportunities);
      }
    } catch (err) {
      console.error('Failed to load opportunities:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAiDraft = async () => {
    if (!title.trim()) {
      alert('Please enter a Title first so the AI understands what to draft.');
      return;
    }
    try {
      setDrafting(true);
      const res = await api.post('/ai/draft-opportunity', {
        title,
        category,
        skillsNeeded: requiredSkills,
      });

      if (res.data.success) {
        setDescription(res.data.draftDescription);
      }
    } catch (err) {
      alert('AI Drafting failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setDrafting(false);
    }
  };

  const handleCreateOpportunity = async (e) => {
    e.preventDefault();
    try {
      setCreating(true);
      const res = await api.post('/opportunities', {
        title,
        description,
        category,
        requiredSkills: requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
        workingMode,
        location: { city },
        capacity: Number(capacity),
        scheduleTime,
      });

      if (res.data.success) {
        alert('Opportunity created successfully!');
        setIsModalOpen(false);
        // Reset form
        setTitle('');
        setDescription('');
        setRequiredSkills('');
        setCity('');
        setScheduleTime('');
        fetchOpportunities();
      }
    } catch (err) {
      alert('Error creating opportunity: ' + (err.response?.data?.message || err.message));
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this opportunity?')) return;
    try {
      await api.delete(`/opportunities/${id}`);
      setOpportunities(opportunities.filter(o => o._id !== id));
    } catch (err) {
      alert('Failed to delete opportunity');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Manage Volunteer Campaigns</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Create and track volunteer opportunities requiring specific skills and availability.
          </p>
        </div>

        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
          <Plus size={18} /> Add New Campaign
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading campaigns...</div>
      ) : opportunities.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No campaigns posted yet</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', marginBottom: '1rem' }}>
            Create your first drive to start discovering and matching volunteers!
          </p>
          <button onClick={() => setIsModalOpen(true)} className="btn btn-primary btn-sm">
            <Plus size={16} /> Create Opportunity
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {opportunities.map((opp) => (
            <div key={opp._id} className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.4rem' }}>
                    <span className="badge badge-blue">{opp.category}</span>
                    <span className="badge badge-gray">{opp.workingMode}</span>
                    <span className="badge badge-green">{opp.status}</span>
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{opp.title}</h3>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Link to={`/ngo/candidates?opportunityId=${opp._id}`} className="btn btn-secondary btn-sm" style={{ color: 'var(--primary)' }}>
                    <Sparkles size={14} /> Recommended Volunteers
                  </Link>
                  <button onClick={() => handleDelete(opp._id)} className="btn btn-secondary btn-sm" style={{ color: 'var(--danger)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <p style={{ fontSize: '0.875rem', color: 'var(--text-main)', lineHeight: 1.5, marginBottom: '1rem' }}>
                {opp.description}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Users size={14} /> Enrolled: <strong>{opp.enrolledCount || 0} / {opp.capacity}</strong>
                </div>
                {opp.location?.city && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={14} /> Location: <strong>{opp.location.city}</strong>
                  </div>
                )}
                {opp.scheduleTime && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={14} /> Schedule: <strong>{opp.scheduleTime}</strong>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Opportunity Modal with AI Description Drafter */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Create New Volunteering Opportunity</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateOpportunity} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  Campaign Title
                </label>
                <input
                  type="text"
                  required
                  className="input"
                  placeholder="e.g. Weekend Youth STEM Mentoring Camp"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="grid-2">
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    Category
                  </label>
                  <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="Environmental Conservation">Environmental Conservation</option>
                    <option value="Education & Literacy">Education & Literacy</option>
                    <option value="Hunger & Poverty Relief">Hunger & Poverty Relief</option>
                    <option value="Healthcare & Wellness">Healthcare & Wellness</option>
                    <option value="Animal Welfare">Animal Welfare</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    Working Mode
                  </label>
                  <select className="select" value={workingMode} onChange={(e) => setWorkingMode(e.target.value)}>
                    <option value="on-site">On-Site</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  required
                  className="input"
                  placeholder="e.g. Teaching, Python, Public Speaking"
                  value={requiredSkills}
                  onChange={(e) => setRequiredSkills(e.target.value)}
                />
              </div>

              {/* AI Opportunity Drafter Trigger */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                    Description
                  </label>
                  <button
                    type="button"
                    onClick={handleAiDraft}
                    disabled={drafting}
                    className="btn btn-secondary btn-sm"
                    style={{ color: '#4f46e5', backgroundColor: '#eef2ff', borderColor: '#c7d2fe' }}
                  >
                    <Sparkles size={13} /> {drafting ? 'Drafting with AI...' : 'AI Draft Description'}
                  </button>
                </div>
                <textarea
                  className="textarea"
                  rows={4}
                  required
                  placeholder="Describe the opportunity goals, responsibilities, and expected civic impact..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="grid-2">
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    Volunteer Capacity
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="input"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    City / Venue
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Mumbai, Indiranagar"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  Schedule Time
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Saturdays 09:00 AM - 01:00 PM"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" disabled={creating} className="btn btn-primary btn-sm">
                  {creating ? 'Creating...' : 'Publish Opportunity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
