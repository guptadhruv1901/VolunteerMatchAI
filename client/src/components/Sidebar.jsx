import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Sparkles, 
  Compass, 
  FileText, 
  Calendar, 
  CheckSquare, 
  Award, 
  User, 
  Bot, 
  Building2, 
  Users, 
  ShieldCheck, 
  History,
  Activity
} from 'lucide-react';

export default function Sidebar() {
  const { user, isVolunteer, isNgo, isAdmin } = useAuth();

  const getLinks = () => {
    if (isVolunteer) {
      return [
        { to: '/volunteer/dashboard', label: 'Dashboard Overview', icon: <LayoutDashboard size={18} /> },
        { to: '/volunteer/opportunities', label: 'AI Recommended Drives', icon: <Sparkles size={18} /> },
        { to: '/volunteer/applications', label: 'My Applications', icon: <FileText size={18} /> },
        { to: '/volunteer/schedules', label: 'Schedules & Shifts', icon: <Calendar size={18} /> },
        { to: '/volunteer/tasks', label: 'Assigned Tasks', icon: <CheckSquare size={18} /> },
        { to: '/volunteer/history', label: 'Civic Service History', icon: <Award size={18} /> },
        { to: '/volunteer/profile', label: 'Profile & AI Enhancer', icon: <User size={18} /> },
        { to: '/volunteer/assistant', label: 'AI Volunteer Assistant', icon: <Bot size={18} /> },
      ];
    }

    if (isNgo) {
      return [
        { to: '/ngo/dashboard', label: 'Dashboard Overview', icon: <LayoutDashboard size={18} /> },
        { to: '/ngo/opportunities', label: 'Manage Opportunities', icon: <Compass size={18} /> },
        { to: '/ngo/applications', label: 'Review Applicants', icon: <FileText size={18} /> },
        { to: '/ngo/candidates', label: 'AI Candidate Finder', icon: <Sparkles size={18} /> },
        { to: '/ngo/schedules', label: 'Schedules & Tasks', icon: <Calendar size={18} /> },
        { to: '/ngo/assistant', label: 'AI NGO Assistant', icon: <Bot size={18} /> },
      ];
    }

    if (isAdmin) {
      return [
        { to: '/admin/dashboard', label: 'Admin Command Center', icon: <LayoutDashboard size={18} /> },
        { to: '/admin/ngos', label: 'NGO Verification Queue', icon: <ShieldCheck size={18} /> },
        { to: '/admin/users', label: 'User Management', icon: <Users size={18} /> },
        { to: '/admin/audit-logs', label: 'AI Fairness Audit Logs', icon: <History size={18} /> },
      ];
    }

    return [];
  };

  const links = getLinks();

  return (
    <aside style={{
      width: '260px',
      backgroundColor: '#ffffff',
      borderRight: '1px solid var(--border-light)',
      display: 'flex',
      flexDirection: 'column',
      padding: '1.5rem 1rem',
      gap: '0.5rem',
      flexShrink: 0
    }}>
      {/* Role Badge */}
      <div style={{
        padding: '0.75rem',
        backgroundColor: 'var(--primary-light)',
        borderRadius: 'var(--radius-md)',
        marginBottom: '1rem',
        border: '1px solid #bfdbfe'
      }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '0.05em' }}>
          Signed in as {user?.role}
        </div>
        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '2px' }}>
          {user?.name}
        </div>
      </div>

      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', paddingLeft: '0.5rem', marginBottom: '0.25rem' }}>
        Navigation
      </div>

      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.625rem 0.75rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.875rem',
            fontWeight: isActive ? 700 : 500,
            color: isActive ? 'var(--primary)' : 'var(--text-main)',
            backgroundColor: isActive ? 'var(--primary-light)' : 'transparent',
            transition: 'background-color 0.15s ease',
          })}
        >
          {link.icon}
          <span>{link.label}</span>
        </NavLink>
      ))}

      {/* Flagship Match Intelligence Link in Sidebar */}
      <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
        <NavLink
          to="/match-intelligence"
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.625rem 0.75rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.875rem',
            fontWeight: 700,
            color: isActive ? '#ffffff' : '#4338ca',
            backgroundColor: isActive ? '#4f46e5' : '#eef2ff',
            border: '1px solid #c7d2fe',
          })}
        >
          <Activity size={18} />
          <span>Match Intelligence</span>
        </NavLink>
      </div>
    </aside>
  );
}
