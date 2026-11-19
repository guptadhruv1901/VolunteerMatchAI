import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import MatchDetailModal from '../components/MatchDetailModal';
import { 
  Search, 
  Filter, 
  MapPin, 
  Calendar, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  Building2,
  Clock,
  Send
} from 'lucide-react';

export default function BrowseOpportunitiesPage() {
  const { user, isVolunteer } = useAuth();

  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [workingMode, setWorkingMode] = useState('');

  // AI Match Recommendations for logged in volunteer
  const [recommendationsMap, setRecommendationsMap] = useState({});

  // Match details modal
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [selectedOppTitle, setSelectedOppTitle] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // Application modal
  const [applyingOpp, setApplyingOpp] = useState(null);
  const [personalStatement, setPersonalStatement] = useState('');
  const [submittingApp, setSubmittingApp] = useState(false);

  useEffect(() => {
    fetchOpportunities();
    if (isVolunteer) {
      fetchVolunteerRecommendations();
    }
  }, [category, workingMode, isVolunteer]);

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      let query = `/opportunities?status=active`;
      if (category) query += `&category=${encodeURIComponent(category)}`;
      if (workingMode) query += `&workingMode=${encodeURIComponent(workingMode)}`;
      if (search) query += `&search=${encodeURIComponent(search)}`;

      const res = await api.get(query);
      if (res.data.success) {
        setOpportunities(res.data.opportunities);
      }
    } catch (err) {
      console.error('Failed to fetch opportunities:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVolunteerRecommendations = async () => {
    try {
      const res = await api.get('/matches/recommendations/opportunities');
      if (res.data.success) {
        const map = {};
        res.data.recommendations.forEach(r => {
          map[r.opportunity._id] = r;
        });
        setRecommendationsMap(map);
      }
    } catch (err) {
      console.error('Failed to fetch recommendations:', err);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOpportunities();
  };

  const handleOpenMatchDetails = (opp) => {
    const rec = recommendationsMap[opp._id];
    if (rec) {
      setSelectedMatch(rec);
      setSelectedOppTitle(opp.title);
      setModalOpen(true);
    } else {
      // Calculate single match on the fly if not cached
      api.post('/matches/calculate', {
        volunteerId: user.id,
        opportunityId: opp._id,
      }).then(res => {
        if (res.data.success) {
          setSelectedMatch(res.data.match);
          setSelectedOppTitle(opp.title);
          setModalOpen(true);
        }
      }).catch(err => {
        console.error('Match calculation error:', err);
      });
    }
  };

  const handleApply = async () => {
    if (!applyingOpp) return;
    try {
      setSubmittingApp(true);
      const res = await api.post('/applications', {
        opportunityId: applyingOpp._id,
        personalStatement,
      });

      if (res.data.success) {
        alert('Application submitted successfully!');
        setApplyingOpp(null);
        setPersonalStatement('');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmittingApp(false);
    }
  };

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Browse Volunteering Opportunities
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Discover community campaigns looking for your skills. Personalized AI compatibility scores are computed for each drive.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'center' }}>
          {/* Search Input */}
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: '2.2rem' }}
              placeholder="Search by keyword, skill, title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Category Filter */}
          <div>
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              <option value="Environmental Conservation">Environmental Conservation</option>
              <option value="Education & Literacy">Education & Literacy</option>
              <option value="Hunger & Poverty Relief">Hunger & Poverty Relief</option>
              <option value="Healthcare & Wellness">Healthcare & Wellness</option>
            </select>
          </div>

          {/* Working Mode Filter */}
          <div>
            <select className="select" value={workingMode} onChange={(e) => setWorkingMode(e.target.value)}>
              <option value="">All Working Modes</option>
              <option value="remote">Remote Only</option>
              <option value="on-site">On-Site Only</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>

          <div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              <Filter size={16} /> Filter Drives
            </button>
          </div>
        </form>
      </div>

      {/* Opportunity Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <Sparkles size={28} className="animate-spin" style={{ color: 'var(--primary)', margin: '0 auto 1rem' }} />
          <p>Finding matching opportunities...</p>
        </div>
      ) : opportunities.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No matching drives found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Try clearing filters or searching for different keywords.</p>
        </div>
      ) : (
        <div className="grid-2">
          {opportunities.map((opp) => {
            const rec = recommendationsMap[opp._id];
            const score = rec ? rec.compatibilityScore : null;

            return (
              <div key={opp._id} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                {/* Top Badges */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-blue">{opp.category}</span>
                    <span className="badge badge-gray">{opp.workingMode}</span>
                  </div>

                  {/* AI Compatibility Meter Badge if Volunteer */}
                  {isVolunteer && score !== null && (
                    <button
                      onClick={() => handleOpenMatchDetails(opp)}
                      className={`compatibility-meter ${score >= 80 ? 'match-high' : 'match-med'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      title="Click to view explainable mathematical breakdown"
                    >
                      <Sparkles size={14} /> {score}% Match
                    </button>
                  )}
                </div>

                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                  {opp.title}
                </h3>

                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1rem', flex: 1 }}>
                  {opp.description}
                </p>

                {/* Details Meta */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Building2 size={14} /> {opp.organization?.name || 'Community Organization'}
                  </div>
                  {opp.location?.city && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <MapPin size={14} /> {opp.location.city}, {opp.location.state || 'India'}
                    </div>
                  )}
                  {opp.scheduleTime && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Clock size={14} /> {opp.scheduleTime}
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Users size={14} /> Capacity: {opp.enrolledCount || 0} / {opp.capacity} volunteers enrolled
                  </div>
                </div>

                {/* Required Skills */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                    Required Capabilities:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    {(opp.requiredSkills || []).map((skill, idx) => (
                      <span key={idx} className="badge badge-gray" style={{ fontSize: '0.7rem' }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Footer */}
                <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '0.875rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {isVolunteer && (
                    <button onClick={() => handleOpenMatchDetails(opp)} className="btn btn-outline btn-sm">
                      <Sparkles size={14} /> Explain Fit
                    </button>
                  )}

                  {isVolunteer ? (
                    <button onClick={() => setApplyingOpp(opp)} className="btn btn-primary btn-sm">
                      Apply Now
                    </button>
                  ) : (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Log in as volunteer to apply
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Match Detail Modal */}
      <MatchDetailModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        match={selectedMatch}
        opportunityTitle={selectedOppTitle}
      />

      {/* 1-Click Application Modal */}
      {applyingOpp && (
        <div className="modal-overlay" onClick={() => setApplyingOpp(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Apply for {applyingOpp.title}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Your verified skills profile and availability slots will be automatically shared with {applyingOpp.organization?.name}.
            </p>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Personal Statement or Availability Notes (Optional):
              </label>
              <textarea
                className="textarea"
                rows={4}
                placeholder="Share why you are enthusiastic about this civic initiative..."
                value={personalStatement}
                onChange={(e) => setPersonalStatement(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button onClick={() => setApplyingOpp(null)} className="btn btn-secondary btn-sm">
                Cancel
              </button>
              <button onClick={handleApply} disabled={submittingApp} className="btn btn-primary btn-sm">
                <Send size={14} /> {submittingApp ? 'Submitting...' : 'Confirm Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
