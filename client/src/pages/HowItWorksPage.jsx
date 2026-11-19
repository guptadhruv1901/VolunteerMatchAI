import React from 'react';
import { Link } from 'react-router-dom';
import { 
  UserCheck, 
  Building2, 
  Terminal, 
  Sparkles, 
  CalendarCheck, 
  Award, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export default function HowItWorksPage() {
  const steps = [
    {
      step: '01',
      title: 'Volunteer Profiles & Skill Mapping',
      icon: <UserCheck size={26} color="#2563eb" />,
      desc: 'Volunteers build structured profiles detailing technical and soft skills (with beginner/intermediate/advanced ratings), availability day slots, preferred modes (remote/on-site), and civic interest categories.',
    },
    {
      step: '02',
      title: 'NGO Opportunity Specification',
      icon: <Building2 size={26} color="#059669" />,
      desc: 'Verified NGOs post volunteering opportunities requiring specific competencies, working modes, and schedules. The built-in AI Opportunity Drafter assists coordinators in writing clear, motivating role descriptions.',
    },
    {
      step: '03',
      title: 'Python Deterministic Matching Engine',
      icon: <Terminal size={26} color="#d97706" />,
      desc: 'Our FastAPI Python service computes an explainable multi-factor score: Skills (30%), Interest (20%), Availability (15%), Experience (10%), Location (10%), Mode (10%), and Preference (5%). The engine identifies exact matches, partial matches, and mandatory skill gaps.',
    },
    {
      step: '04',
      title: 'Explainable AI Match Translation',
      icon: <Sparkles size={26} color="#7c3aed" />,
      desc: 'Rather than fabricating arbitrary numbers, Generative AI converts calculated score matrices into natural-language explanations, clarifying why a candidate is suitable and which skills they can develop further.',
    },
    {
      step: '05',
      title: 'Conflict-Free Scheduling & Task Assignment',
      icon: <CalendarCheck size={26} color="#0284c7" />,
      desc: 'Our conflict-detection algorithm monitors scheduled shifts in real-time, preventing volunteers from being double-booked across overlapping community drives. NGOs assign discrete milestones and monitor task statuses.',
    },
    {
      step: '06',
      title: 'Verified Civic Recognition & Feedback',
      icon: <Award size={26} color="#e11d48" />,
      desc: 'Upon campaign completion, NGOs verify served hours and the platform generates a unique, verifiable Digital Certificate of Appreciation. Feedback is analyzed via AI sentiment classification to inform continuous platform quality.',
    },
  ];

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 3rem auto' }}>
        <span className="badge badge-blue" style={{ marginBottom: '0.75rem' }}>
          Transparent Architectural Workflow
        </span>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '1rem' }}>
          How VolunteerMatch AI Works
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: 1.6 }}>
          A predictable, explainable pipeline connecting volunteers and community non-profits with zero scheduling conflicts and mathematical precision.
        </p>
      </div>

      {/* 6 Step Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '3.5rem' }}>
        {steps.map((s) => (
          <div key={s.step} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'var(--bg-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {s.icon}
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--border-subtle)' }}>
                {s.step}
              </span>
            </div>

            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              {s.title}
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6, flex: 1 }}>
              {s.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Transparent Formula Callout */}
      <div style={{
        backgroundColor: '#f8fafc',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-lg)',
        padding: '2rem',
        marginBottom: '3rem',
        borderLeft: '5px solid var(--primary)'
      }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          The Matching Formula (Deterministic Weighted Model)
        </h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Our scoring formula ensures that every compatibility percentage is calculated deterministically by Python code before any AI narrative is generated:
        </p>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '1rem',
          borderRadius: 'var(--radius-md)',
          fontFamily: 'monospace',
          fontSize: '0.9rem',
          border: '1px solid var(--border-light)',
          color: 'var(--primary)',
          fontWeight: 700
        }}>
          Score = (0.30 × Skills) + (0.20 × Interest) + (0.15 × Availability) + (0.10 × Experience) + (0.10 × Location) + (0.10 × Mode) + (0.05 × Preferences)
        </div>
      </div>

      {/* CTA */}
      <div style={{ textAlign: 'center' }}>
        <Link to="/match-intelligence" className="btn btn-primary btn-lg">
          Explore Match Intelligence Dashboard <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}
