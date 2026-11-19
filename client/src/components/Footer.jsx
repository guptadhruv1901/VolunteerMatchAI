import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart, Shield, Award, Terminal } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      backgroundColor: '#0f172a',
      color: '#94a3b8',
      borderTop: '1px solid #1e293b',
      padding: '3rem 1.5rem 2rem 1.5rem',
      marginTop: 'auto'
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '2.5rem',
          marginBottom: '2.5rem'
        }}>
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ffffff', marginBottom: '1rem' }}>
              <div style={{
                width: '32px',
                height: '32px',
                backgroundColor: 'var(--primary)',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}>
                <Sparkles size={18} />
              </div>
              <span style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
                VolunteerMatch<span style={{ color: '#38bdf8' }}>AI</span>
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.6, marginBottom: '1rem' }}>
              Intelligent community volunteer matching and coordination platform. Built with deterministic Python algorithms, multi-factor scoring, and explainable AI.
            </p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', backgroundColor: '#1e293b', padding: '0.35rem 0.65rem', borderRadius: '6px', color: '#38bdf8' }}>
              <Terminal size={14} /> Python Weighted Scorer Engine v1.0
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>Platform</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
              <li><Link to="/opportunities" style={{ color: '#94a3b8' }}>Browse Volunteer Drives</Link></li>
              <li><Link to="/ngos" style={{ color: '#94a3b8' }}>Verified NGO Directory</Link></li>
              <li><Link to="/match-intelligence" style={{ color: '#38bdf8', fontWeight: 600 }}>AI Match Intelligence Dashboard</Link></li>
              <li><Link to="/how-it-works" style={{ color: '#94a3b8' }}>How Matching Works</Link></li>
              <li><Link to="/about" style={{ color: '#94a3b8' }}>About & Objectives</Link></li>
            </ul>
          </div>

          {/* User Roles */}
          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>Roles & Portals</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
              <li><Link to="/login" style={{ color: '#94a3b8' }}>Volunteer Portal</Link></li>
              <li><Link to="/login" style={{ color: '#94a3b8' }}>NGO Coordinator Portal</Link></li>
              <li><Link to="/login" style={{ color: '#94a3b8' }}>Platform Admin Governance</Link></li>
              <li><Link to="/register" style={{ color: '#94a3b8' }}>Join as Volunteer</Link></li>
              <li><Link to="/register" style={{ color: '#94a3b8' }}>Register an Organization</Link></li>
            </ul>
          </div>

          {/* Academic & Bloom's Taxonomy Alignment */}
          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>Bloom's Taxonomy</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8rem' }}>
              <li><span style={{ color: '#34d399', fontWeight: 600 }}>Analyze:</span> Volunteer & NGO Needs</li>
              <li><span style={{ color: '#60a5fa', fontWeight: 600 }}>Create:</span> Microservice Architecture</li>
              <li><span style={{ color: '#f472b6', fontWeight: 600 }}>Apply:</span> Python Matching Engine</li>
              <li><span style={{ color: '#fbbf24', fontWeight: 600 }}>Apply:</span> Prompt Engineering & LLMs</li>
              <li><span style={{ color: '#a78bfa', fontWeight: 600 }}>Evaluate:</span> Algorithmic Fairness & Testing</li>
            </ul>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid #1e293b',
          paddingTop: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.8rem',
          color: '#64748b'
        }}>
          <div>
            © 2026 VolunteerMatch AI. Developed for academic demonstration & social impact.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            Built with <Heart size={14} color="#ef4444" fill="#ef4444" /> for community empowerment.
          </div>
        </div>
      </div>
    </footer>
  );
}
