import React from 'react';
import { X, Sparkles, CheckCircle2, AlertTriangle, BookOpen, ShieldCheck } from 'lucide-react';

export default function MatchDetailModal({ isOpen, onClose, match, opportunityTitle }) {
  if (!isOpen || !match) return null;

  const {
    compatibilityScore = 0,
    confidence = 85,
    breakdown = {},
    skillGap = {},
    aiExplanation = '',
    explanation = ''
  } = match;

  const displayExplanation = aiExplanation || explanation;

  const parameters = [
    { name: 'Skills Compatibility', weight: '30%', score: breakdown.skillsScore || 0, color: '#3b82f6' },
    { name: 'Interest Compatibility', weight: '20%', score: breakdown.interestScore || 0, color: '#10b981' },
    { name: 'Availability Compatibility', weight: '15%', score: breakdown.availabilityScore || 0, color: '#8b5cf6' },
    { name: 'Experience Compatibility', weight: '10%', score: breakdown.experienceScore || 0, color: '#f59e0b' },
    { name: 'Location Compatibility', weight: '10%', score: breakdown.locationScore || 0, color: '#06b6d4' },
    { name: 'Working Mode Alignment', weight: '10%', score: breakdown.workingModeScore || 0, color: '#ec4899' },
    { name: 'Preferences Alignment', weight: '5%', score: breakdown.preferencesScore || 0, color: '#64748b' },
  ];

  const getScoreBadgeClass = (score) => {
    if (score >= 80) return 'match-high';
    if (score >= 50) return 'match-med';
    return 'match-low';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span className="badge badge-blue">
                <Sparkles size={13} /> Python Deterministic Scoring
              </span>
              <span className="badge badge-gray">
                Confidence: {confidence}%
              </span>
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>AI Match Compatibility Report</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {opportunityTitle ? `Opportunity: ${opportunityTitle}` : 'Volunteer Fit Analysis'}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Overall Score Banner */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: compatibilityScore >= 80 ? '#ecfdf5' : '#eff6ff',
          border: `1px solid ${compatibilityScore >= 80 ? '#a7f3d0' : '#bfdbfe'}`,
          borderRadius: 'var(--radius-md)',
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem'
        }}>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: compatibilityScore >= 80 ? '#059669' : '#2563eb' }}>
              Overall Compatibility Fit
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: compatibilityScore >= 80 ? '#065f46' : '#1e40af' }}>
              {compatibilityScore}<span style={{ fontSize: '1.2rem', fontWeight: 600 }}>/100</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className={`compatibility-meter ${getScoreBadgeClass(compatibilityScore)}`}>
              {compatibilityScore >= 80 ? 'High Compatibility' : (compatibilityScore >= 50 ? 'Medium Fit' : 'Requires Training')}
            </span>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Algorithmic reliability: {confidence}%
            </div>
          </div>
        </div>

        {/* Explainable AI Text Narrative */}
        {displayExplanation && (
          <div style={{
            backgroundColor: '#f8fafc',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
            marginBottom: '1.5rem',
            borderLeft: '4px solid var(--primary)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.25rem' }}>
              <Sparkles size={14} /> AI Recommendation Explanation
            </div>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--text-main)' }}>
              "{displayExplanation}"
            </p>
          </div>
        )}

        {/* Multi-Factor Parameter Breakdown Table */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            Mathematical Parameter Breakdown
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            {parameters.map((param) => (
              <div key={param.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600 }}>
                  <span>{param.name} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>({param.weight} weight)</span></span>
                  <span>{param.score}/100</span>
                </div>
                <div style={{ height: '6px', backgroundColor: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${Math.min(100, Math.max(0, param.score))}%`,
                    height: '100%',
                    backgroundColor: param.color,
                    borderRadius: '9999px',
                    transition: 'width 0.4s ease'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skill Gap Analysis */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            Skill Gap Intelligence
          </h4>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {/* Matched Skills */}
            <div style={{ backgroundColor: '#f0fdf4', padding: '0.875rem', borderRadius: 'var(--radius-md)', border: '1px solid #bbf7d0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#166534', marginBottom: '0.5rem' }}>
                <CheckCircle2 size={15} /> Matched Skills
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {(skillGap.matchedSkills || []).length > 0 ? (
                  skillGap.matchedSkills.map((s, idx) => (
                    <span key={idx} className="badge badge-green" style={{ fontSize: '0.7rem' }}>{s}</span>
                  ))
                ) : (
                  <span style={{ fontSize: '0.75rem', color: '#166534' }}>None matched</span>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div style={{ backgroundColor: '#fef2f2', padding: '0.875rem', borderRadius: 'var(--radius-md)', border: '1px solid #fecaca' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#991b1b', marginBottom: '0.5rem' }}>
                <AlertTriangle size={15} /> Missing Mandatory Skills
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {(skillGap.missingMandatorySkills || []).length > 0 ? (
                  skillGap.missingMandatorySkills.map((s, idx) => (
                    <span key={idx} className="badge badge-red" style={{ fontSize: '0.7rem' }}>{s}</span>
                  ))
                ) : (
                  <span style={{ fontSize: '0.75rem', color: '#166534' }}>All required skills satisfied!</span>
                )}
              </div>
            </div>
          </div>

          {/* AI Learning Suggestions */}
          {(skillGap.recommendedSkills || []).length > 0 && (
            <div style={{ marginTop: '0.75rem', padding: '0.75rem', backgroundColor: '#fffbeb', borderRadius: 'var(--radius-md)', border: '1px solid #fde68a' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#92400e', marginBottom: '0.25rem' }}>
                <BookOpen size={14} /> Recommended Learning Paths
              </div>
              <ul style={{ paddingLeft: '1.25rem', fontSize: '0.8rem', color: '#78350f' }}>
                {skillGap.recommendedSkills.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
          <button onClick={onClose} className="btn btn-secondary btn-sm">
            Close Analysis
          </button>
        </div>
      </div>
    </div>
  );
}
