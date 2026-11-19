import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  Users, 
  Search, 
  ShieldCheck, 
  ShieldAlert, 
  UserCheck, 
  UserX, 
  Mail, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/users');
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    const confirmMsg = newStatus === 'suspended'
      ? 'Are you sure you want to suspend this user account? They will lose access to login.'
      : 'Re-activate this user account?';

    if (!window.confirm(confirmMsg)) return;

    try {
      setActionLoading(userId);
      const res = await api.put(`/admin/users/${userId}/status`, { status: newStatus });
      if (res.data.success) {
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, status: newStatus } : u));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user status');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredUsers = users.filter(user => {
    if (roleFilter !== 'all' && user.role !== roleFilter) return false;
    if (statusFilter !== 'all' && user.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchName = (user.name || '').toLowerCase().includes(q);
      const matchEmail = (user.email || '').toLowerCase().includes(q);
      if (!matchName && !matchEmail) return false;
    }
    return true;
  });

  const volunteerCount = users.filter(u => u.role === 'volunteer').length;
  const ngoCount = users.filter(u => u.role === 'ngo').length;
  const adminCount = users.filter(u => u.role === 'admin').length;
  const suspendedCount = users.filter(u => u.status === 'suspended').length;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span className="badge badge-blue">Governance</span>
            <span className="badge badge-purple">Account Security</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>User Management & Governance</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Audit all registered community accounts across Volunteers, NGOs, and Platform Administrators.
          </p>
        </div>
        <button 
          onClick={fetchUsers} 
          className="btn btn-secondary btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh Directory
        </button>
      </div>

      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ padding: '1rem', borderLeft: '4px solid #2563eb' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Accounts</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.2rem' }}>{users.length}</div>
        </div>
        <div className="card" style={{ padding: '1rem', borderLeft: '4px solid #059669' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Volunteers</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.2rem', color: '#059669' }}>{volunteerCount}</div>
        </div>
        <div className="card" style={{ padding: '1rem', borderLeft: '4px solid #7c3aed' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>NGO Coordinators</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.2rem', color: '#7c3aed' }}>{ngoCount}</div>
        </div>
        <div className="card" style={{ padding: '1rem', borderLeft: '4px solid #0f172a' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Platform Admins</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.2rem' }}>{adminCount}</div>
        </div>
        <div className="card" style={{ padding: '1rem', borderLeft: '4px solid #dc2626' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Suspended Accounts</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.2rem', color: '#dc2626' }}>{suspendedCount}</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: '2.2rem' }}
              placeholder="Search by name or email address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Role Filter */}
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', marginRight: '0.25rem' }}>
              Role:
            </span>
            {['all', 'volunteer', 'ngo', 'admin'].map(r => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`btn btn-sm ${roleFilter === r ? 'btn-primary' : 'btn-secondary'}`}
                style={{ textTransform: 'capitalize', fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', marginRight: '0.25rem' }}>
              Status:
            </span>
            {['all', 'active', 'suspended'].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
                style={{ textTransform: 'capitalize', fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading user accounts...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No user accounts found matching your filter criteria.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid var(--border-light)' }}>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 700, color: 'var(--text-muted)' }}>User</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 700, color: 'var(--text-muted)' }}>Email</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 700, color: 'var(--text-muted)' }}>Role</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 700, color: 'var(--text-muted)' }}>Account Status</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 700, color: 'var(--text-muted)' }}>Registered On</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 700, color: 'var(--text-muted)', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isSuspended = u.status === 'suspended';
                  return (
                    <tr 
                      key={u._id} 
                      style={{ 
                        borderBottom: '1px solid var(--border-light)', 
                        backgroundColor: isSuspended ? '#fff5f5' : '#ffffff',
                        transition: 'background-color 0.15s ease'
                      }}
                    >
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                          <div style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '50%',
                            backgroundColor: u.role === 'admin' ? '#0f172a' : u.role === 'ngo' ? '#7c3aed' : '#2563eb',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            flexShrink: 0
                          }}>
                            {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{u.name}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>ID: {u._id.slice(-6)}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', color: 'var(--text-main)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <Mail size={13} style={{ color: 'var(--text-muted)' }} />
                          {u.email}
                        </div>
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span className={`badge ${
                          u.role === 'admin' ? 'badge-dark' : 
                          u.role === 'ngo' ? 'badge-purple' : 'badge-blue'
                        }`} style={{ textTransform: 'capitalize' }}>
                          {u.role === 'ngo' ? 'NGO Organizer' : u.role}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span className={`badge ${
                          isSuspended ? 'badge-red' : 
                          u.status === 'pending' ? 'badge-yellow' : 'badge-green'
                        }`} style={{ textTransform: 'capitalize' }}>
                          {u.status || 'active'}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <Calendar size={13} />
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                        </div>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                        {u.role === 'admin' ? (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                            Protected Admin
                          </span>
                        ) : (
                          <button
                            onClick={() => handleToggleStatus(u._id, u.status)}
                            disabled={actionLoading === u._id}
                            className={`btn btn-sm ${isSuspended ? 'btn-primary' : 'btn-secondary'}`}
                            style={{
                              fontSize: '0.75rem',
                              padding: '0.35rem 0.65rem',
                              color: isSuspended ? '#ffffff' : '#dc2626',
                              borderColor: isSuspended ? '' : '#fca5a5'
                            }}
                          >
                            {actionLoading === u._id ? (
                              'Updating...'
                            ) : isSuspended ? (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                <UserCheck size={13} /> Activate
                              </span>
                            ) : (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                <UserX size={13} /> Suspend
                              </span>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
