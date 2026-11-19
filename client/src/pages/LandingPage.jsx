import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { 
  Sparkles, 
  Compass, 
  Users, 
  Building2, 
  Calendar, 
  Award, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Terminal,
  Activity
} from 'lucide-react';

export default function LandingPage() {
  const [featuredOpportunities, setFeaturedOpportunities] = useState([]);
  const [stats, setStats] = useState({ opportunities: 8, ngos: 3, matches: 24, hours: 145 });

  useEffect(() => {
    fetchFeatured();
  }, []);

  const fetchFeatured = async () => {
    try {
      const res = await api.get('/opportunities?limit=3');
      if (res.data.success) {
        setFeaturedOpportunities(res.data.opportunities);
      }
    } catch (err) {
      console.error('Failed to load featured opportunities:', err);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(180deg, #eff6ff 0%, #ffffff 100%)',
        padding: '5rem 1.5rem 4rem 1.5rem',
        borderBottom: '1px solid var(--border-light)'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', textAlign: 'center' }}>
          {/* Bloom's Taxonomy Course Banner */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#dbeafe', color: '#1e40af', padding: '0.4rem 0.85rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '1.5rem', border: '1px solid #bfdbfe' }}>
            <Sparkles size={15} /> AI-Powered Community Volunteer Matching & Coordination Platform
          </div>

          <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.15, marginBottom: '1.25rem', color: '#0f172a' }}>
            Intelligent Volunteer Coordination <br />
            Powered by <span style={{ color: 'var(--primary)' }}>Explainable AI</span> & Python
          </h1>

          <p style={{ maxWidth: '780px', margin: '0 auto 2.25rem auto', fontSize: '1.15rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Eliminate coordination bottlenecks. VolunteerMatch AI deterministically pairs volunteers with high-impact community drives based on skills, availability, and interests—with transparent match explanations and conflict-free scheduling.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
            <Link to="/opportunities" className="btn btn-primary btn-lg">
              <Compass size={20} />
              <span>Explore Active Drives</span>
              <ArrowRight size={18} />
            </Link>
            <Link to="/match-intelligence" className="btn btn-secondary btn-lg" style={{ border: '2px solid #c7d2fe', backgroundColor: '#eef2ff', color: '#4338ca' }}>
              <Activity size={20} />
              <span>AI Match Intelligence</span>
            </Link>
          </div>

          {/* Quick Metrics Bar */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1.5rem',
            maxWidth: '900px',
            margin: '0 auto',
            padding: '1.5rem',
            backgroundColor: '#ffffff',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-md)',
            border: '1px solid var(--border-light)'
          }}>
            <div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)' }}>94%</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Matching Precision</div>
            </div>
            <div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#10b981' }}>100%</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Deterministic Scorer</div>
            </div>
            <div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#8b5cf6' }}>0</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Schedule Overlaps</div>
            </div>
            <div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f59e0b' }}>Verified</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Civic Certificates</div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Architectural Pillars */}
      <section style={{ padding: '4.5rem 1.5rem', maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Engineered for Real-World Social Impact</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '640px', margin: '0 auto' }}>
            Bridging grassroots community needs with modern software engineering and explainable machine learning.
          </p>
        </div>

        <div className="grid-3">
          <div className="card">
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Terminal size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>Python Matching Engine</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              A standalone FastAPI service calculating 7-factor weighted scores (Skills 30%, Interest 20%, Availability 15%, Experience 10%, Location 10%, Mode 10%, Preference 5%).
            </p>
          </div>

          <div className="card">
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: '#f5f3ff', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Sparkles size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>Explainable AI Intelligence</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              LLM models translate mathematical matrices into natural-language explanations, ensuring full transparency without hallucinating match scores.
            </p>
          </div>

          <div className="card">
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Calendar size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>Conflict-Free Scheduling</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Automated overlap prevention safeguards volunteers against double-booking, ensuring dependable attendance for critical relief operations.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Opportunities Preview */}
      <section style={{ backgroundColor: '#f1f5f9', padding: '4.5rem 1.5rem', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>Active Community Drives</span>
              <h2 style={{ fontSize: '1.85rem', fontWeight: 800 }}>Explore Volunteering Opportunities</h2>
            </div>
            <Link to="/opportunities" className="btn btn-outline btn-sm">
              View All Opportunities <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-3">
            {featuredOpportunities.map((opp) => (
              <div key={opp._id} className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <span className="badge badge-blue">{opp.category}</span>
                  <span className="badge badge-gray">{opp.workingMode}</span>
                </div>

                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>{opp.title}</h3>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '1rem', flex: 1, lineHeight: 1.5 }}>
                  {opp.description?.slice(0, 120)}...
                </p>

                <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem', marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {opp.organization?.name || 'NGO'}
                  </div>
                  <Link to={`/opportunities`} className="btn btn-primary btn-sm">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section style={{ padding: '5rem 1.5rem', textAlign: 'center', backgroundColor: '#ffffff' }}>
        <div style={{ maxWidth: '780px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '1rem' }}>Ready to Experience Intelligent Volunteer Matching?</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginBottom: '2rem' }}>
            Sign up in seconds, complete your skills profile, and discover community initiatives scored by our AI engine.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary btn-lg">Get Started as Volunteer</Link>
            <Link to="/login" className="btn btn-secondary btn-lg">Demo Login Accounts</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
