import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { User, Sparkles, Plus, Trash2, Save, MapPin, Briefcase, Calendar } from 'lucide-react';

export default function VolunteerProfile() {
  const { user, refreshProfile } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [enhancing, setEnhancing] = useState(false);

  // Form Fields
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [experienceYears, setExperienceYears] = useState(0);
  const [preferredModes, setPreferredModes] = useState(['remote', 'on-site', 'hybrid']);
  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);

  // New Skill inputs
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('intermediate');

  // New Interest input
  const [newInterest, setNewInterest] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/volunteers/me');
      if (res.data.success && res.data.profile) {
        const p = res.data.profile;
        setHeadline(p.headline || '');
        setBio(p.bio || '');
        setPhone(p.phone || '');
        setCity(p.location?.city || '');
        setState(p.location?.state || '');
        setExperienceYears(p.experienceYears || 0);
        setPreferredModes(p.preferredModes || ['remote', 'on-site', 'hybrid']);
        setSkills(p.skills || []);
        setInterests(p.interests || []);
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await api.put('/volunteers/me', {
        headline,
        bio,
        phone,
        location: { city, state },
        experienceYears,
        preferredModes,
        skills,
        interests,
      });

      if (res.data.success) {
        alert('Profile saved successfully!');
        await refreshProfile();
      }
    } catch (err) {
      alert('Error updating profile: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleEnhanceBio = async () => {
    try {
      setEnhancing(true);
      const res = await api.post('/volunteers/enhance-bio', { rawBio: bio });
      if (res.data.success) {
        setBio(res.data.enhancedBio);
        alert(`AI Bio Enhancement applied (Provider: ${res.data.provider})!`);
      }
    } catch (err) {
      alert('AI Enhancement failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setEnhancing(false);
    }
  };

  const handleAddSkill = () => {
    if (!newSkillName.trim()) return;
    setSkills([...skills, { name: newSkillName.trim(), level: newSkillLevel }]);
    setNewSkillName('');
  };

  const handleRemoveSkill = (index) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const handleAddInterest = () => {
    if (!newInterest.trim()) return;
    setInterests([...interests, newInterest.trim()]);
    setNewInterest('');
  };

  const handleRemoveInterest = (index) => {
    setInterests(interests.filter((_, i) => i !== index));
  };

  const toggleMode = (mode) => {
    if (preferredModes.includes(mode)) {
      if (preferredModes.length > 1) {
        setPreferredModes(preferredModes.filter(m => m !== mode));
      }
    } else {
      setPreferredModes([...preferredModes, mode]);
    }
  };

  if (loading) {
    return <div className="page-wrapper" style={{ textAlign: 'center', padding: '3rem' }}>Loading profile...</div>;
  }

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Profile & Skills Manager</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Keep your competencies up to date so the Python matching engine generates accurate compatibility scores.
        </p>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Basic Info */}
        <div className="card">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem' }}>General Information</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Profile Headline
              </label>
              <input
                type="text"
                className="input"
                placeholder="e.g. Environmental Campaign Organizer & Youth Mentor"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
              />
            </div>

            <div className="grid-2">
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                  City
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Bangalore"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                  State
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Karnataka"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
              </div>
            </div>

            <div className="grid-2">
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                  Years of Civic Experience
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="input"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                  Contact Phone
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            {/* AI Bio Enhancer Section */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                  Personal Bio & Civic Statement
                </label>
                <button
                  type="button"
                  onClick={handleEnhanceBio}
                  disabled={enhancing}
                  className="btn btn-secondary btn-sm"
                  style={{ color: '#4f46e5', backgroundColor: '#eef2ff', borderColor: '#c7d2fe' }}
                >
                  <Sparkles size={13} /> {enhancing ? 'Enhancing with AI...' : 'AI Enhance Bio'}
                </button>
              </div>
              <textarea
                className="textarea"
                rows={4}
                placeholder="Share your volunteering background, values, and community impact goals..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Skills Manager */}
        <div className="card">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>Skills & Competencies</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Add skills with proficiency levels. These are weighted at 30% by the recommendation engine.
          </p>

          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="input"
              style={{ flex: 2, minWidth: '180px' }}
              placeholder="e.g. Teaching, Python, First Aid"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
            />
            <select
              className="select"
              style={{ flex: 1, minWidth: '140px' }}
              value={newSkillLevel}
              onChange={(e) => setNewSkillLevel(e.target.value)}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <button type="button" onClick={handleAddSkill} className="btn btn-secondary btn-sm">
              <Plus size={16} /> Add Skill
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {skills.map((s, idx) => (
              <div key={idx} style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: 'var(--bg-subtle)',
                padding: '0.35rem 0.65rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.8rem',
                border: '1px solid var(--border-light)'
              }}>
                <span style={{ fontWeight: 600 }}>{s.name}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>({s.level})</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(idx)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', padding: 0 }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Civic Interests */}
        <div className="card">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>Civic Interests</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Cause areas you care about (e.g. Environmental Conservation, STEM, Health). Weighted at 20%.
          </p>

          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input
              type="text"
              className="input"
              placeholder="e.g. Environmental Conservation, Literacy"
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
            />
            <button type="button" onClick={handleAddInterest} className="btn btn-secondary btn-sm">
              <Plus size={16} /> Add Cause
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {interests.map((int, idx) => (
              <div key={idx} style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: '#eff6ff',
                color: '#1e40af',
                padding: '0.35rem 0.65rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.8rem',
                border: '1px solid #bfdbfe'
              }}>
                <span style={{ fontWeight: 600 }}>{int}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveInterest(idx)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', padding: 0 }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Preferred Volunteering Modes */}
        <div className="card">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>Preferred Volunteering Modes</h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {['remote', 'on-site', 'hybrid'].map((mode) => (
              <button
                type="button"
                key={mode}
                onClick={() => toggleMode(mode)}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  border: preferredModes.includes(mode) ? '2px solid var(--primary)' : '1px solid var(--border-light)',
                  backgroundColor: preferredModes.includes(mode) ? 'var(--primary-light)' : '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  textTransform: 'capitalize',
                  cursor: 'pointer'
                }}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div>
          <button type="submit" disabled={saving} className="btn btn-primary btn-lg">
            <Save size={18} />
            <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
