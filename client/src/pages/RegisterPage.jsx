import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserCheck, Building2, User, Mail, Lock, Sparkles, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('volunteer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('');
  const [skills, setSkills] = useState('');
  const [category, setCategory] = useState('Environmental Conservation');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      const payload = {
        name,
        email,
        password,
        role,
      };

      if (role === 'volunteer') {
        const skillItems = skills
          ? skills.split(',').map(s => ({ name: s.trim(), level: 'intermediate' }))
          : [];
        payload.volunteerDetails = {
          skills: skillItems,
          location: { city },
        };
      } else {
        payload.organizationDetails = {
          name,
          category,
          location: { city },
        };
      }

      const user = await register(payload);
      if (user.role === 'volunteer') navigate('/volunteer/dashboard');
      else if (user.role === 'ngo') navigate('/ngo/dashboard');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper" style={{ maxWidth: '560px', padding: '3rem 1rem' }}>
      <div className="card" style={{ padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Create Your Account</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Join VolunteerMatch AI to participate in or coordinate impactful community drives.
          </p>
        </div>

        {/* Role Switcher */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <button
            type="button"
            onClick={() => setRole('volunteer')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.75rem',
              borderRadius: 'var(--radius-md)',
              border: role === 'volunteer' ? '2px solid var(--primary)' : '1px solid var(--border-light)',
              backgroundColor: role === 'volunteer' ? 'var(--primary-light)' : '#ffffff',
              fontWeight: 700,
              cursor: 'pointer',
              color: role === 'volunteer' ? 'var(--primary)' : 'var(--text-main)'
            }}
          >
            <UserCheck size={18} /> Community Volunteer
          </button>

          <button
            type="button"
            onClick={() => setRole('ngo')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.75rem',
              borderRadius: 'var(--radius-md)',
              border: role === 'ngo' ? '2px solid var(--primary)' : '1px solid var(--border-light)',
              backgroundColor: role === 'ngo' ? 'var(--primary-light)' : '#ffffff',
              fontWeight: 700,
              cursor: 'pointer',
              color: role === 'ngo' ? 'var(--primary)' : 'var(--text-main)'
            }}
          >
            <Building2 size={18} /> Non-Profit / NGO
          </button>
        </div>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'var(--danger-light)',
            color: 'var(--danger)',
            padding: '0.75rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.85rem',
            marginBottom: '1.25rem',
            border: '1px solid #fecaca'
          }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              {role === 'volunteer' ? 'Full Name' : 'Organization Name'}
            </label>
            <input
              type="text"
              required
              className="input"
              placeholder={role === 'volunteer' ? 'e.g. Priya Nair' : 'e.g. Care & Share Foundation'}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              Email Address
            </label>
            <input
              type="email"
              required
              className="input"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              className="input"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              City / Location
            </label>
            <input
              type="text"
              className="input"
              placeholder="e.g. Bangalore, Mumbai, Delhi"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          {role === 'volunteer' ? (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Initial Skills (comma-separated)
              </label>
              <input
                type="text"
                className="input"
                placeholder="e.g. Teaching, Python, Event Management, First Aid"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />
            </div>
          ) : (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Primary Initiative Domain
              </label>
              <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Environmental Conservation">Environmental Conservation</option>
                <option value="Education & Literacy">Education & Literacy</option>
                <option value="Hunger & Poverty Relief">Hunger & Poverty Relief</option>
                <option value="Healthcare & Wellness">Healthcare & Wellness</option>
                <option value="Animal Welfare">Animal Welfare</option>
              </select>
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            <span>{submitting ? 'Creating Account...' : 'Complete Registration'}</span>
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
