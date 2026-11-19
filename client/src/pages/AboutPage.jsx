import React from 'react';
import { Sparkles, CheckCircle2, Terminal, Code2, Users, Layers, Award } from 'lucide-react';

export default function AboutPage() {
  const bloomsObjectives = [
    {
      num: 1,
      title: 'Analyze volunteer and NGO coordination requirements',
      level: 'Analyze',
      color: '#3b82f6',
      desc: 'Analyze the needs, pain points and workflows of volunteers and NGOs through user research and translate the findings into functional and non-functional requirements.',
    },
    {
      num: 2,
      title: 'Design a volunteer matching and coordination solution',
      level: 'Create',
      color: '#10b981',
      desc: 'Design user journeys, workflows, wireframes, database structures and application architecture for managing volunteer profiles, opportunities, schedules and tasks.',
    },
    {
      num: 3,
      title: 'Apply Python programming for volunteer matching',
      level: 'Apply',
      color: '#f59e0b',
      desc: 'Apply Python concepts such as conditions, loops, functions, collections, filtering and sorting to process volunteer and opportunity information and calculate compatibility scores.',
    },
    {
      num: 4,
      title: 'Apply AI and prompt engineering techniques',
      level: 'Apply',
      color: '#8b5cf6',
      desc: 'Apply context-rich prompts, structured prompting, iterative prompting and AI APIs to generate personalized volunteer recommendations and match explanations.',
    },
    {
      num: 5,
      title: 'Develop an AI-assisted volunteer coordination application',
      level: 'Create',
      color: '#06b6d4',
      desc: 'Develop a functional application that integrates volunteer profiles, NGO opportunities, matching logic, AI recommendations, scheduling, task management and feedback mechanisms using an appropriate technology stack.',
    },
    {
      num: 6,
      title: 'Evaluate and improve the application',
      level: 'Evaluate',
      color: '#ef4444',
      desc: 'Evaluate the application through functional testing, debugging, real-user testing and feedback, and identify areas requiring improvement.',
    },
    {
      num: 7,
      title: 'Demonstrate Vibe Coding and AI-assisted development practices',
      level: 'Apply',
      color: '#ec4899',
      desc: 'Demonstrate how AI coding tools are used throughout requirements, development, debugging, testing, refactoring and documentation while validating and improving AI-generated outputs.',
    },
    {
      num: 8,
      title: 'Create and present a deployable solution',
      level: 'Create',
      color: '#14b8a6',
      desc: 'Create a documented and deployed prototype and present its problem validation, architecture, Python implementation, AI integration, testing, deployment and technical decisions.',
    },
  ];

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 3rem auto' }}>
        <span className="badge badge-blue" style={{ marginBottom: '0.75rem' }}>
          Academic Project Architecture & Specification
        </span>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '1rem' }}>
          About VolunteerMatch AI
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: 1.6 }}>
          VolunteerMatch AI was developed as an end-to-end full-stack engineering solution to automate volunteer discovery, eliminate scheduling conflicts, and deliver transparent AI-powered civic recommendations.
        </p>
      </div>

      {/* Meta Specifications */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        backgroundColor: '#ffffff',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-lg)',
        padding: '1.5rem',
        marginBottom: '3rem'
      }}>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Domain</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)' }}>Technology / Social Impact</div>
        </div>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Project Duration</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800 }}>4 Weeks Sprint</div>
        </div>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Target Team</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800 }}>4–5 Members</div>
        </div>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Architecture</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#059669' }}>Decoupled Microservices</div>
        </div>
      </div>

      {/* Bloom's Taxonomy Objectives Section */}
      <div style={{ marginBottom: '3.5rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>
          Bloom's Taxonomy Objectives Alignment
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
          Every cognitive milestone from the curriculum is directly mapped to functional code, unit tests, and software verification in this platform.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {bloomsObjectives.map((obj) => (
            <div key={obj.num} className="card" style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem', padding: '1.25rem' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: obj.color,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                flexShrink: 0
              }}>
                {obj.num}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{obj.title}</h3>
                  <span className="badge" style={{ backgroundColor: '#f1f5f9', color: obj.color, border: `1px solid ${obj.color}40`, fontWeight: 700 }}>
                    Level: {obj.level}
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  {obj.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Technology Stack Grid */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.25rem' }}>
          Production Technology Stack
        </h2>
        <div className="grid-3">
          <div className="card">
            <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>Frontend Client</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              React 19, Vite, React Router DOM v7, Axios, Lucide React, Recharts Data Visualizations, Framer Motion transitions.
            </p>
          </div>

          <div className="card">
            <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#10b981', marginBottom: '0.5rem' }}>REST Backend & DB</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Node.js, Express.js, MongoDB / Mongoose ODM, JWT Authentication, bcrypt security, Socket.io notifications.
            </p>
          </div>

          <div className="card">
            <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#8b5cf6', marginBottom: '0.5rem' }}>Python AI Microservice</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Python 3.14, FastAPI, Pydantic v2, NumPy, Pandas, Scikit-learn, Pytest automated testing suite.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
