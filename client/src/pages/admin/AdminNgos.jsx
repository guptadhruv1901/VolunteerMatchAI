import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { ShieldCheck, XCircle, Building2, Search, Filter, MapPin, Mail, Phone, Calendar } from 'lucide-react';

export default function AdminNgos() {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'verified'
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchNgos();
  }, []);

  const fetchNgos = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/ngos');
      if (res.data.success) {
        setNgos(res.data.ngos);
      }
    } catch (err) {
      console.error('Failed to load NGOs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVerify = async (ngoId, verifyStatus) => {
    try {
      const res = await api.put(`/admin/ngos/${ngoId}/verify`, { isVerified: verifyStatus });
      if (res.data.success) {
        setNgos(prev => prev.map(n => n._id === ngoId ? { ...n, isVerified: verifyStatus, verifiedAt: verifyStatus ? new Date() : null } : n));
        alert(`Organization verification set to ${verifyStatus ? 'Verified' : 'Unverified'}`);
      }
    } catch (err) {
      alert('Verification update failed');
    }
  };

  const filteredNgos = ngos.filter(ngo => {
    if (filter === 'pending' && ngo.isVerified) return false;
    if (filter === 'verified' && !ngo.isVerified) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchName = (ngo.name || '').toLowerCase().includes(q);
      const matchCat = (ngo.category || '').toLowerCase().includes(q);
      const matchCity = (ngo.location?.city || '').toLowerCase().includes(q);
      if (!matchName && !matchCat && !matchCity) return false;
    }
    return true;
  });

  const pendingCount = ngos.filter(n => !n.isVerified).length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span className="badge badge-blue">Governance</span>
            {pendingCount > 0 && (
              <span className="badge badge-yellow">{pendingCount} Awaiting Verification</span>
            )}
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>NGO Verification Queue & Directory</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Verify non-profit legitimacy, inspect registration credentials, and oversee community organization accounts.
          </p>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: '2.2rem' }}
              placeholder="Search NGO name, category, city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setFilter('all')}
              className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            >
              All NGOs ({ngos.length})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`btn btn-sm ${filter === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
              style={filter === 'pending' ? { backgroundColor: '#d97706', borderColor: '#d97706' } : {}}
            >
              Pending ({pendingCount})
            </button>
            <button
              onClick={() => setFilter('verified')}
              className={`btn btn-sm ${filter === 'verified' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Verified ({ngos.length - pendingCount})
            </button>
          </div>
        </div>
      </div>

      {/* NGOs List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading organizations...</div>
      ) : filteredNgos.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No organizations match this filter</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Try clearing filters or search terms.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredNgos.map((ngo) => (
            <div key={ngo._id} className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <span className="badge badge-blue">{ngo.category}</span>
                    {ngo.isVerified ? (
                      <span className="badge badge-green">
                        <ShieldCheck size={13} /> Verified
                      </span>
                    ) : (
                      <span className="badge badge-yellow">
                        Pending Verification
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{ngo.name}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Registration No: <strong>{ngo.registrationNumber || 'Not provided'}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {!ngo.isVerified ? (
                    <button onClick={() => handleToggleVerify(ngo._id, true)} className="btn btn-primary btn-sm">
                      <ShieldCheck size={14} /> Approve & Verify NGO
                    </button>
                  ) : (
                    <button onClick={() => handleToggleVerify(ngo._id, false)} className="btn btn-secondary btn-sm" style={{ color: 'var(--danger)' }}>
                      <XCircle size={14} /> Revoke Verification
                    </button>
                  )}
                </div>
              </div>

              <p style={{ fontSize: '0.875rem', color: 'var(--text-main)', lineHeight: 1.5, marginBottom: '1rem' }}>
                {ngo.mission || ngo.description || 'Community welfare initiative'}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem' }}>
                {ngo.location?.city && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={14} /> {ngo.location.city}, {ngo.location.state}
                  </div>
                )}
                {ngo.email && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Mail size={14} /> {ngo.email}
                  </div>
                )}
                {ngo.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Phone size={14} /> {ngo.phone}
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Calendar size={14} /> Registered: {new Date(ngo.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
