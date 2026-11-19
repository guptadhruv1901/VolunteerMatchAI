import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  Sparkles, 
  TrendingUp, 
  Users, 
  Award, 
  Target, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  BarChart3, 
  Sliders, 
  ThumbsUp, 
  ThumbsDown,
  Info
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar,
  Legend
} from 'recharts';

export default function MatchIntelligenceDashboard() {
  const [kpis, setKpis] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sample Interactive Detailed Inspection
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [opportunities, setOpportunities] = useState([]);
  const [matchedCandidates, setMatchedCandidates] = useState([]);
  const [inspectingMatch, setInspectingMatch] = useState(null);

  // Comparison State
  const [comparisonData, setComparisonData] = useState(null);
  const [comparing, setComparing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [kpiRes, analyticsRes, oppsRes] = await Promise.all([
        api.get('/match-intelligence/overview'),
        api.get('/match-intelligence/analytics'),
        api.get('/opportunities?limit=10'),
      ]);

      if (kpiRes.data.success) setKpis(kpiRes.data.kpis);
      if (analyticsRes.data.success) setAnalytics(analyticsRes.data);
      if (oppsRes.data.success && oppsRes.data.opportunities.length > 0) {
        setOpportunities(oppsRes.data.opportunities);
        const firstOpp = oppsRes.data.opportunities[0];
        setSelectedOpportunity(firstOpp);
        loadCandidatesForOpportunity(firstOpp._id);
      }
    } catch (err) {
      console.error('Failed to load match intelligence data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadCandidatesForOpportunity = async (oppId) => {
    try {
      const res = await api.get(`/matches/recommendations/volunteers/${oppId}`);
      if (res.data.success && res.data.recommendations.length > 0) {
        setMatchedCandidates(res.data.recommendations);
        setInspectingMatch(res.data.recommendations[0]);
      } else {
        setMatchedCandidates([]);
        setInspectingMatch(null);
      }
    } catch (err) {
      console.error('Failed to load candidate matches:', err);
    }
  };

  const handleSelectOpportunity = (opp) => {
    setSelectedOpportunity(opp);
    loadCandidatesForOpportunity(opp._id);
    setComparisonData(null);
  };

  const handleCompareTopCandidates = async () => {
    if (!selectedOpportunity || matchedCandidates.length < 2) return;
    try {
      setComparing(true);
      const topIds = matchedCandidates.slice(0, 3).map(c => c.volunteer.id);
      const res = await api.post('/match-intelligence/compare', {
        opportunityId: selectedOpportunity._id,
        volunteerIds: topIds,
      });
      if (res.data.success) {
        setComparisonData(res.data.comparison);
      }
    } catch (err) {
      console.error('Comparison failed:', err);
    } finally {
      setComparing(false);
    }
  };

  const handleFeedbackAction = async (action) => {
    if (!inspectingMatch || !selectedOpportunity) return;
    try {
      await api.post('/match-intelligence/feedback', {
        volunteerId: inspectingMatch.volunteer.id,
        opportunityId: selectedOpportunity._id,
        action,
      });
      alert(`Action '${action}' recorded in Recommendation Feedback Loop!`);
      // Refresh KPIs
      const kpiRes = await api.get('/match-intelligence/overview');
      if (kpiRes.data.success) setKpis(kpiRes.data.kpis);
    } catch (err) {
      console.error('Feedback recording failed:', err);
    }
  };

  // Prepare radar chart data for inspectingMatch
  const radarData = inspectingMatch ? [
    { subject: 'Skills (30%)', A: inspectingMatch.breakdown?.skillsScore || 0, fullMark: 100 },
    { subject: 'Interest (20%)', A: inspectingMatch.breakdown?.interestScore || 0, fullMark: 100 },
    { subject: 'Availability (15%)', A: inspectingMatch.breakdown?.availabilityScore || 0, fullMark: 100 },
    { subject: 'Experience (10%)', A: inspectingMatch.breakdown?.experienceScore || 0, fullMark: 100 },
    { subject: 'Location (10%)', A: inspectingMatch.breakdown?.locationScore || 0, fullMark: 100 },
    { subject: 'Mode (10%)', A: inspectingMatch.breakdown?.workingModeScore || 0, fullMark: 100 },
    { subject: 'Preferences (5%)', A: inspectingMatch.breakdown?.preferencesScore || 0, fullMark: 100 },
  ] : [];

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <Sparkles size={32} className="animate-spin" style={{ color: 'var(--primary)', margin: '0 auto 1rem' }} />
        <h2>Loading AI Match Intelligence Engine...</h2>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <span className="badge badge-blue">
            <Sparkles size={14} /> Flagship AI Module
          </span>
          <span className="badge badge-gray">
            Python Weighted Matching Microservice
          </span>
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>AI Match Intelligence Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Transparent, data-driven visualization of how the Python matching engine evaluates volunteers against NGO opportunities.
        </p>
      </div>

      {/* Section A: Match Intelligence Overview KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>
            <Target size={24} />
          </div>
          <div>
            <div className="kpi-value">{kpis?.totalMatchingOperations || 0}</div>
            <div className="kpi-label">Total Match Operations</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#ecfdf5', color: '#10b981' }}>
            <Award size={24} />
          </div>
          <div>
            <div className="kpi-value">{kpis?.averageCompatibilityScore || 0}%</div>
            <div className="kpi-label">Avg Compatibility Fit</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#f0fdf4', color: '#16a34a' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div className="kpi-value">{kpis?.highCompatibilityMatches || 0}</div>
            <div className="kpi-label">High Matches (≥80%)</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#eef2ff', color: '#6366f1' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="kpi-value">{kpis?.recommendationAcceptanceRate || 0}%</div>
            <div className="kpi-label">Acceptance Conversion</div>
          </div>
        </div>
      </div>

      {/* Section F: Performance Analytics Charts */}
      <div className="grid-2" style={{ marginBottom: '2.5rem' }}>
        {/* Score Distribution Chart */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart3 size={18} color="var(--primary)" /> Compatibility Score Distribution
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Distribution of volunteer matches calculated across platform opportunities.
          </p>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={analytics?.distribution || []}>
                <XAxis dataKey="range" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Match Performance */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Layers size={18} color="var(--secondary)" /> Match Fit by Initiative Category
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Average compatibility score achieved across active civic domains.
          </p>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={analytics?.categoryPerformance || []} layout="vertical">
                <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                <YAxis type="category" dataKey="category" stroke="#94a3b8" fontSize={11} width={120} />
                <Tooltip />
                <Bar dataKey="averageScore" fill="#10b981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Section B & C: Deep-Dive Opportunity Match Analysis */}
      <div className="card" style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Volunteer-Opportunity Compatibility Analysis</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Inspect candidate compatibility vectors calculated by the Python matching engine.
            </p>
          </div>

          {/* Select Opportunity Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Opportunity:</span>
            <select
              className="select"
              style={{ width: 'auto', minWidth: '240px' }}
              value={selectedOpportunity?._id || ''}
              onChange={(e) => {
                const opp = opportunities.find(o => o._id === e.target.value);
                if (opp) handleSelectOpportunity(opp);
              }}
            >
              {opportunities.map(o => (
                <option key={o._id} value={o._id}>{o.title}</option>
              ))}
            </select>
          </div>
        </div>

        {matchedCandidates.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No candidate calculations found for this opportunity.
          </p>
        ) : (
          <div>
            {/* Candidate Selector Tabs */}
            <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
              {matchedCandidates.map((cand) => (
                <button
                  key={cand.volunteer.id}
                  onClick={() => setInspectingMatch(cand)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.625rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    border: inspectingMatch?.volunteer?.id === cand.volunteer.id ? '2px solid var(--primary)' : '1px solid var(--border-light)',
                    backgroundColor: inspectingMatch?.volunteer?.id === cand.volunteer.id ? 'var(--primary-light)' : '#ffffff',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{cand.volunteer.name}</div>
                  <span className={`badge ${cand.compatibilityScore >= 80 ? 'badge-green' : 'badge-blue'}`}>
                    {cand.compatibilityScore}%
                  </span>
                </button>
              ))}
            </div>

            {inspectingMatch && (
              <div>
                {/* Score & Explanation Header */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '1.5rem',
                  backgroundColor: '#f8fafc',
                  padding: '1.5rem',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-light)',
                  marginBottom: '1.5rem'
                }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '0.25rem' }}>
                      Selected Candidate Fit
                    </div>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{inspectingMatch.volunteer.name}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                      {inspectingMatch.volunteer.headline || 'Registered Volunteer'}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ fontSize: '2.2rem', fontWeight: 800, color: inspectingMatch.compatibilityScore >= 80 ? '#059669' : '#2563eb' }}>
                        {inspectingMatch.compatibilityScore}
                        <span style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>/100</span>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>Data Confidence</div>
                        <div style={{ fontSize: '0.9rem', color: '#4338ca', fontWeight: 800 }}>{inspectingMatch.confidence}%</div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                      AI Recommendation Narrative
                    </div>
                    <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: 'var(--text-main)', backgroundColor: '#ffffff', padding: '1rem', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--primary)' }}>
                      "{inspectingMatch.aiExplanation}"
                    </p>

                    {/* Section H: Recommendation Feedback Loop Buttons */}
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                      <button onClick={() => handleFeedbackAction('shortlisted')} className="btn btn-secondary btn-sm">
                        <ThumbsUp size={14} /> Shortlist Candidate
                      </button>
                      <button onClick={() => handleFeedbackAction('hired')} className="btn btn-primary btn-sm">
                        <CheckCircle2 size={14} /> Approve for Opportunity
                      </button>
                    </div>
                  </div>
                </div>

                {/* Radar Chart & Breakdown Table Side-by-Side */}
                <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
                  {/* Radar Chart */}
                  <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', textAlign: 'center' }}>
                      Compatibility Vector Radar
                    </h4>
                    <div style={{ width: '100%', height: 280 }}>
                      <ResponsiveContainer>
                        <RadarChart data={radarData}>
                          <PolarGrid stroke="#e2e8f0" />
                          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748b' }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#cbd5e1" />
                          <Radar name="Candidate Score" dataKey="A" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.4} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Exact Parameter Breakdown Table */}
                  <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                      Deterministic Parameter Table
                    </h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid var(--border-light)', textAlign: 'left', color: 'var(--text-muted)' }}>
                          <th style={{ padding: '0.5rem' }}>Matching Parameter</th>
                          <th style={{ padding: '0.5rem', textAlign: 'center' }}>Weight</th>
                          <th style={{ padding: '0.5rem', textAlign: 'right' }}>Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid var(--bg-subtle)' }}>
                          <td style={{ padding: '0.5rem', fontWeight: 600 }}>Skills Compatibility</td>
                          <td style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>30%</td>
                          <td style={{ padding: '0.5rem', textAlign: 'right', fontWeight: 700 }}>{inspectingMatch.breakdown?.skillsScore}/100</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid var(--bg-subtle)' }}>
                          <td style={{ padding: '0.5rem', fontWeight: 600 }}>Interest Compatibility</td>
                          <td style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>20%</td>
                          <td style={{ padding: '0.5rem', textAlign: 'right', fontWeight: 700 }}>{inspectingMatch.breakdown?.interestScore}/100</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid var(--bg-subtle)' }}>
                          <td style={{ padding: '0.5rem', fontWeight: 600 }}>Availability Alignment</td>
                          <td style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>15%</td>
                          <td style={{ padding: '0.5rem', textAlign: 'right', fontWeight: 700 }}>{inspectingMatch.breakdown?.availabilityScore}/100</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid var(--bg-subtle)' }}>
                          <td style={{ padding: '0.5rem', fontWeight: 600 }}>Experience Level</td>
                          <td style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>10%</td>
                          <td style={{ padding: '0.5rem', textAlign: 'right', fontWeight: 700 }}>{inspectingMatch.breakdown?.experienceScore}/100</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid var(--bg-subtle)' }}>
                          <td style={{ padding: '0.5rem', fontWeight: 600 }}>Location Proximity</td>
                          <td style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>10%</td>
                          <td style={{ padding: '0.5rem', textAlign: 'right', fontWeight: 700 }}>{inspectingMatch.breakdown?.locationScore}/100</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid var(--bg-subtle)' }}>
                          <td style={{ padding: '0.5rem', fontWeight: 600 }}>Working Mode</td>
                          <td style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>10%</td>
                          <td style={{ padding: '0.5rem', textAlign: 'right', fontWeight: 700 }}>{inspectingMatch.breakdown?.workingModeScore}/100</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '0.5rem', fontWeight: 600 }}>Preferences Fit</td>
                          <td style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>5%</td>
                          <td style={{ padding: '0.5rem', textAlign: 'right', fontWeight: 700 }}>{inspectingMatch.breakdown?.preferencesScore}/100</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Section D: Skill Gap Intelligence */}
                <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '1.25rem', marginBottom: '1.5rem' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                    Skill Gap & Pedagogical Recommendations
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                    <div style={{ backgroundColor: '#f0fdf4', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid #bbf7d0' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#166534', marginBottom: '0.4rem' }}>Matched Skills</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {(inspectingMatch.skillGap?.matchedSkills || []).map((s, i) => (
                          <span key={i} className="badge badge-green">{s}</span>
                        ))}
                      </div>
                    </div>

                    <div style={{ backgroundColor: '#fef2f2', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid #fecaca' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#991b1b', marginBottom: '0.4rem' }}>Missing Mandatory Skills</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {(inspectingMatch.skillGap?.missingMandatorySkills || []).length > 0 ? (
                          inspectingMatch.skillGap.missingMandatorySkills.map((s, i) => (
                            <span key={i} className="badge badge-red">{s}</span>
                          ))
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#166534' }}>All mandatory skills matched!</span>
                        )}
                      </div>
                    </div>

                    <div style={{ backgroundColor: '#fffbeb', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid #fde68a' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#92400e', marginBottom: '0.4rem' }}>Recommended Skill Development</div>
                      <ul style={{ paddingLeft: '1rem', fontSize: '0.75rem', color: '#78350f' }}>
                        {(inspectingMatch.skillGap?.recommendedSkills || []).map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Section G: AI Match Multi-Candidate Comparison */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>AI Multi-Candidate Comparison</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Compare top candidate fits side-by-side for '{selectedOpportunity?.title || 'Selected Opportunity'}'.
            </p>
          </div>
          <button 
            onClick={handleCompareTopCandidates} 
            disabled={comparing || matchedCandidates.length < 2}
            className="btn btn-primary btn-sm"
          >
            <Sliders size={16} />
            <span>{comparing ? 'Generating Comparison...' : 'Compare Top Candidates'}</span>
          </button>
        </div>

        {comparisonData ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
            {comparisonData.map((cand) => (
              <div key={cand.volunteerId} style={{
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
                backgroundColor: '#ffffff'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{cand.volunteerName}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cand.experienceYears} yrs experience</span>
                  </div>
                  <span className={`compatibility-meter ${cand.compatibilityScore >= 80 ? 'match-high' : 'match-med'}`}>
                    {cand.compatibilityScore}%
                  </span>
                </div>

                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  <strong>Availability:</strong> {cand.availabilitySummary}
                </div>

                <div style={{ marginBottom: '0.75rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>Matched Skills:</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                    {cand.matchedSkills.map((s, i) => (
                      <span key={i} className="badge badge-green" style={{ fontSize: '0.65rem' }}>{s}</span>
                    ))}
                  </div>
                </div>

                <p style={{ fontSize: '0.75rem', color: 'var(--text-main)', backgroundColor: 'var(--bg-subtle)', padding: '0.5rem', borderRadius: '4px', lineHeight: 1.5 }}>
                  "{cand.explanation}"
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Click "Compare Top Candidates" to run side-by-side algorithmic evaluation.
          </div>
        )}
      </div>
    </div>
  );
}
