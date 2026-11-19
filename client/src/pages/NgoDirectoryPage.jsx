import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Building2, ShieldCheck, MapPin, Globe, Mail, Phone, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NgoDirectoryPage() {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNgos();
  }, []);

  const fetchNgos = async () => {
    try {
      setLoading(true);
      const res = await api.get('/organizations');
      if (res.data.success) {
        setNgos(res.data.organizations);
      }
    } catch (err) {
      console.error('Failed to fetch NGOs:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Verified Community Non-Profit Directory
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Explore vetted community organizations driving impactful civic initiatives across education, environment, and poverty relief.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading organizations...</div>
      ) : ngos.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No organizations found</h3>
        </div>
      ) : (
        <div className="grid-3">
          {ngos.map((ngo) => (
            <div key={ngo._id} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <span className="badge badge-blue">{ngo.category}</span>
                {ngo.isVerified && (
                  <span className="badge badge-green" title="Verified by Platform Admin">
                    <ShieldCheck size={13} /> Verified
                  </span>
                )}
              </div>

              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                {ngo.name}
              </h3>

              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '1rem', flex: 1 }}>
                {ngo.mission || ngo.description}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem', borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem' }}>
                {ngo.location?.city && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <MapPin size={14} /> {ngo.location.city}, {ngo.location.state}
                  </div>
                )}
                {ngo.email && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Mail size={14} /> {ngo.email}
                  </div>
                )}
                {ngo.registrationNumber && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                    Reg: {ngo.registrationNumber}
                  </div>
                )}
              </div>

              <Link to="/opportunities" className="btn btn-outline btn-sm" style={{ marginTop: 'auto', width: '100%' }}>
                <Compass size={14} /> View Opportunities
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
