import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import MatchDetailModal from '../../components/MatchDetailModal';
import { Sparkles, Compass, MapPin, Clock, Building2, Send } from 'lucide-react';

export default function VolunteerOpportunities() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [selectedTitle, setSelectedTitle] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // Application
  const [applyingOpp, setApplyingOpp] = useState(null);
  const [statement, setStatement] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/matches/recommendations/opportunities');
      if (res.data.success) {
        setRecommendations(res.data.recommendations);
      }
    } catch (err) {
      console.error('Failed to fetch recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!applyingOpp) return;
    try {
      setSubmitting(true);
      const res = await api.post('/applications', {
        opportunityId: applyingOpp._id,
        personalStatement: statement,
      });

      if (res.data.success) {
        alert('Application submitted successfully!');
        setApplyingOpp(null);
        setStatement('');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
          AI-Ranked Opportunity Recommendations
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Sorted descending by your calculated compatibility score using the Python multi-factor algorithm.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <Sparkles size={28} className="animate-spin" style={{ color: 'var(--primary)', margin: '0 auto 1rem' }} />
          <p>Scoring all active drives against your profile...</p>
        </div>
      ) : recommendations.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No matching opportunities available</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {recommendations.map((rec) => (
            <div key={rec.opportunity._id} className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.5rem' }}>
                    <span className="badge badge-blue">{rec.opportunity.category}</span>
                    <span className="badge badge-gray">{rec.opportunity.workingMode}</span>
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{rec.opportunity.title}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Organization: {rec.opportunity.organization?.name}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <button
                    onClick={() => {
                      setSelectedMatch(rec);
                      setSelectedTitle(rec.opportunity.title);
                      setModalOpen(true);
                    }}
                    className={`compatibility-meter ${rec.compatibilityScore >= 80 ? 'match-high' : 'match-med'}`}
                    style={{ border: 'none', cursor: 'pointer' }}
                  >
                    <Sparkles size={16} /> {rec.compatibilityScore}% Compatibility
                  </button>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Confidence: {rec.confidence}%
                  </div>
                </div>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.6, marginBottom: '1rem' }}>
                {rec.opportunity.description}
              </p>

              {/* AI Narrative */}
              <div style={{
                backgroundColor: '#f8fafc',
                borderLeft: '4px solid var(--primary)',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem',
                lineHeight: 1.5,
                marginBottom: '1.25rem'
              }}>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>AI Explanation: </span>
                "{rec.aiExplanation}"
              </div>

              {/* Skills Gap Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ fontSize: '0.8rem' }}>
                  <strong style={{ color: '#166534' }}>Matched Skills:</strong>{' '}
                  {rec.skillGap.matchedSkills.length > 0 ? rec.skillGap.matchedSkills.join(', ') : 'None'}
                </div>
                <div style={{ fontSize: '0.8rem' }}>
                  <strong style={{ color: '#991b1b' }}>Missing Skills:</strong>{' '}
                  {rec.skillGap.missingMandatorySkills.length > 0 ? rec.skillGap.missingMandatorySkills.join(', ') : 'All matched!'}
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
                <button
                  onClick={() => {
                    setSelectedMatch(rec);
                    setSelectedTitle(rec.opportunity.title);
                    setModalOpen(true);
                  }}
                  className="btn btn-secondary btn-sm"
                >
                  <Sparkles size={14} /> Full Scoring Breakdown
                </button>
                <button
                  onClick={() => setApplyingOpp(rec.opportunity)}
                  className="btn btn-primary btn-sm"
                >
                  <Send size={14} /> 1-Click Apply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Breakdown Modal */}
      <MatchDetailModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        match={selectedMatch}
        opportunityTitle={selectedTitle}
      />

      {/* Apply Modal */}
      {applyingOpp && (
        <div className="modal-overlay" onClick={() => setApplyingOpp(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Apply for {applyingOpp.title}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Your profile will be shared with {applyingOpp.organization?.name}.
            </p>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Note to Organization:
              </label>
              <textarea
                className="textarea"
                rows={4}
                placeholder="Briefly state your motivation..."
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button onClick={() => setApplyingOpp(null)} className="btn btn-secondary btn-sm">Cancel</button>
              <button onClick={handleApply} disabled={submitting} className="btn btn-primary btn-sm">
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
