import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../services/api';
import MatchDetailModal from '../../components/MatchDetailModal';
import { Sparkles, Users, Award, MapPin, CheckCircle2, ChevronRight } from 'lucide-react';

export default function NgoCandidates() {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialOppId = queryParams.get('opportunityId');

  const [opportunities, setOpportunities] = useState([]);
  const [selectedOppId, setSelectedOppId] = useState(initialOppId || '');
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);

  // Match Modal
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [selectedTitle, setSelectedTitle] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchOpportunities();
  }, []);

  useEffect(() => {
    if (selectedOppId) {
      fetchCandidates(selectedOppId);
    }
  }, [selectedOppId]);

  const fetchOpportunities = async () => {
    try {
      const res = await api.get('/opportunities/my-opportunities');
      if (res.data.success && res.data.opportunities.length > 0) {
        setOpportunities(res.data.opportunities);
        if (!selectedOppId) {
          setSelectedOppId(res.data.opportunities[0]._id);
        }
      }
    } catch (err) {
      console.error('Failed to load opportunities:', err);
    }
  };

  const fetchCandidates = async (oppId) => {
    try {
      setLoading(true);
      const res = await api.get(`/matches/recommendations/volunteers/${oppId}`);
      if (res.data.success) {
        setCandidates(res.data.recommendations);
      }
    } catch (err) {
      console.error('Failed to load candidate recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentOpp = opportunities.find(o => o._id === selectedOppId);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>AI Volunteer Candidate Finder</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Discover and evaluate qualified volunteers scored by the Python recommendation engine.
          </p>
        </div>

        {/* Opportunity Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Select Campaign:</span>
          <select
            className="select"
            style={{ width: 'auto', minWidth: '220px' }}
            value={selectedOppId}
            onChange={(e) => setSelectedOppId(e.target.value)}
          >
            {opportunities.map(o => (
              <option key={o._id} value={o._id}>{o.title}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <Sparkles size={28} className="animate-spin" style={{ color: 'var(--primary)', margin: '0 auto 1rem' }} />
          <p>Analyzing volunteer database against opportunity requirements...</p>
        </div>
      ) : candidates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No candidate matches found</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {candidates.map((cand) => (
            <div key={cand.volunteer.id} className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{cand.volunteer.name}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {cand.volunteer.headline || 'Community Volunteer'} • {cand.volunteer.location?.city || 'Location flexible'}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <button
                    onClick={() => {
                      setSelectedMatch(cand);
                      setSelectedTitle(currentOpp?.title || '');
                      setModalOpen(true);
                    }}
                    className={`compatibility-meter ${cand.compatibilityScore >= 80 ? 'match-high' : 'match-med'}`}
                    style={{ border: 'none', cursor: 'pointer' }}
                  >
                    <Sparkles size={16} /> {cand.compatibilityScore}% Compatibility
                  </button>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Data Confidence: {cand.confidence}%
                  </div>
                </div>
              </div>

              {cand.volunteer.bio && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                  {cand.volunteer.bio}
                </p>
              )}

              {/* AI Narrative */}
              <div style={{
                backgroundColor: '#f8fafc',
                borderLeft: '4px solid var(--primary)',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem',
                lineHeight: 1.5,
                marginBottom: '1rem'
              }}>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>AI Match Rationale: </span>
                "{cand.aiExplanation}"
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', fontSize: '0.8rem', borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <strong>Matched Skills:</strong>{' '}
                  <span style={{ color: '#166534' }}>
                    {cand.skillGap?.matchedSkills?.length > 0 ? cand.skillGap.matchedSkills.join(', ') : 'General fit'}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setSelectedMatch(cand);
                    setSelectedTitle(currentOpp?.title || '');
                    setModalOpen(true);
                  }}
                  className="btn btn-secondary btn-sm"
                >
                  <Sparkles size={14} /> View Compatibility Matrix
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Match Detail Modal */}
      <MatchDetailModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        match={selectedMatch}
        opportunityTitle={selectedTitle}
      />
    </div>
  );
}
