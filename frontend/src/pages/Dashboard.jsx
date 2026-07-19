import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useStadium } from '../contexts/StadiumContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './Dashboard.css';

const CHART_COLORS = ['hsl(142,72%,29%)', 'hsl(43,96%,56%)', 'hsl(217,91%,60%)', 'hsl(174,62%,47%)', 'hsl(152,69%,41%)', 'hsl(280,67%,55%)'];

export default function Dashboard() {
  const { user } = useAuth();
  const { selectedStadium } = useStadium();
  const navigate = useNavigate();
  const isOps = user?.role === 'organizer';

  // State for Organizer Dashboard
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // State for Fan Dashboard (Simulated)
  const [scoreTime, setScoreTime] = useState(72);
  const [matchScore, setMatchScore] = useState('2 - 1');
  const [chatInput, setChatInput] = useState('');

  // Fetch Operations Analytics (only if in Organizer mode)
  useEffect(() => {
    if (!isOps) return;
    setLoading(true);
    api.get('/analytics/overview')
      .then(data => { setAnalytics(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [isOps]);

  // Live Score Timer interval (Simulated)
  useEffect(() => {
    if (isOps) return;
    const interval = setInterval(() => {
      setScoreTime(prev => {
        if (prev >= 90) return 90;
        // Random chance to score
        if (Math.random() > 0.85) {
          const scores = matchScore.split(' - ').map(Number);
          // random team scores
          if (Math.random() > 0.5) scores[0]++;
          else scores[1]++;
          setMatchScore(`${scores[0]} - ${scores[1]}`);
        }
        return prev + 1;
      });
    }, 10000);
    return () => clearInterval(interval);
  }, [isOps, matchScore]);

  // Quick chat launcher
  const handleQuickChat = () => {
    if (!chatInput.trim()) return;
    navigate('/chat', { state: { prefilledQuery: chatInput.trim() } });
  };

  // Render Loader for Ops Dashboard
  if (isOps && loading) {
    return (
      <div className="dashboard">
        <div className="kpi-grid stagger-children">
          {[1,2,3,4].map(i => (
            <div key={i} className="kpi-card"><div className="skeleton" style={{height:'80px'}}></div></div>
          ))}
        </div>
      </div>
    );
  }

  // Render Fan Dashboard
  if (!isOps) {
    return (
      <div className="dashboard animate-fade-in">
        {/* Welcome message */}
        <div className="welcome-banner">
          <span className="welcome-badge">⭐ PREMIUM FAN PLATINUM</span>
          <h2>Hello, {user?.name || 'World Cup Fan'}!</h2>
          <p>Your match day itinerary is active. {selectedStadium?.name || 'MetLife Stadium'} is online and ready for kick-off.</p>
        </div>

        {/* Fan Interactive Widgets Grid */}
        <div className="fan-dashboard-grid">
          {/* Main Column */}
          <div className="fan-main-column">
            {/* Live Score Ticker */}
            <div className="live-match-card card">
              <div className="live-pulse-badge">
                <span className="pulse-dot"></span> LIVE TICKER
              </div>
              <h3 className="chart-title">⚽ Today's Host Match</h3>
              <div className="match-teams">
                <div className="team-vs">
                  <span className="team-flag">🇺🇸</span>
                  <span className="team-name">United States</span>
                </div>
                <div className="match-score">{matchScore}</div>
                <div className="team-vs">
                  <span className="team-flag">🇲🇽</span>
                  <span className="team-name">Mexico</span>
                </div>
              </div>
              <div className="match-ticker">
                Match Minute: {scoreTime}' | Stadium Temp: 74°F | Wind: 6mph NNE
              </div>
            </div>

            {/* Smart Fan Journey Plan */}
            <div className="card">
              <h3 className="chart-title">🚆 Smart Fan Journey Planner</h3>
              <p style={{fontSize:'var(--font-size-sm)', color:'var(--text-secondary)', marginBottom:'var(--space-2)'}}>
                Your itinerary based on current train schedules and stadium gate queues:
              </p>
              <div className="timeline-list">
                <div className="timeline-item completed">
                  <div className="timeline-node"></div>
                  <div className="timeline-time">14:00</div>
                  <div className="timeline-desc"><strong>Depart Residence</strong> - Walk to Penn Station (New York)</div>
                </div>
                <div className="timeline-item completed">
                  <div className="timeline-node"></div>
                  <div className="timeline-time">14:35</div>
                  <div className="timeline-desc"><strong>Board NJ Transit</strong> - Train #3824 towards Secaucus Junction</div>
                </div>
                <div className="timeline-item active">
                  <div className="timeline-node"></div>
                  <div className="timeline-time">15:15</div>
                  <div className="timeline-desc"><strong>Arrive Secaucus</strong> - Transfer to MetLife Stadium Shuttle Express</div>
                </div>
                <div className="timeline-item">
                  <div className="timeline-node"></div>
                  <div className="timeline-time">15:50</div>
                  <div className="timeline-desc"><strong>Enter Stadium Gate B</strong> - Estimated security line queue: 4 minutes</div>
                </div>
                <div className="timeline-item">
                  <div className="timeline-node"></div>
                  <div className="timeline-time">17:00</div>
                  <div className="timeline-desc"><strong>Match Kick-off</strong> - Seat: Section 114, Row F, Seat 12</div>
                </div>
              </div>
            </div>

            {/* Live Queue Predictor & Food Suggestions */}
            <div className="card">
              <h3 className="chart-title">🍔 AI Food & Wait Time Predictor</h3>
              <div className="queue-status-grid">
                <div className="queue-status-card">
                  <span>Section 114 - Restrooms</span>
                  <strong>2 mins wait</strong>
                </div>
                <div className="queue-status-card warning">
                  <span>Gate B - Security Check</span>
                  <strong>9 mins wait</strong>
                </div>
                <div className="queue-status-card">
                  <span>Gridiron Burger (Sec 104)</span>
                  <strong>3 mins wait</strong>
                </div>
                <div className="queue-status-card">
                  <span>Jersey Tacos (Sec 122)</span>
                  <strong>1 min wait</strong>
                </div>
              </div>
              <div className="match-ticker mt-4">
                💡 <em>AI Recommendation:</em> Gridiron Burger queue is unusually low. Head there now to save 12 mins.
              </div>
            </div>
          </div>

          {/* Side Column */}
          <div className="fan-side-column">
            {/* Flippable Ticket */}
            <div className="ticket-wrapper">
              <div className="ticket-card-inner">
                {/* Front */}
                <div className="ticket-face ticket-face-front">
                  <div className="ticket-header-logo">
                    <span style={{fontSize:'var(--font-size-xs)', fontWeight:'bold', letterSpacing:'0.1em'}}>METLIFE STADIUM</span>
                    <span>🎫</span>
                  </div>
                  <div>
                    <span style={{fontSize:'0.65rem', color:'var(--text-muted)'}}>MATCH 12</span>
                    <h4 style={{color:'#fff', fontSize:'1.1rem', margin:'2px 0'}}>USA vs MEXICO</h4>
                    <span style={{fontSize:'0.7rem', color:'var(--fifa-gold)'}}>July 8, 2026 • 17:00</span>
                  </div>
                  <div className="ticket-dashed-line"></div>
                  <div className="ticket-seats">
                    <div>
                      <div className="ticket-seat-lbl">SEC</div>
                      <div className="ticket-seat-val">114</div>
                    </div>
                    <div>
                      <div className="ticket-seat-lbl">ROW</div>
                      <div className="ticket-seat-val">F</div>
                    </div>
                    <div>
                      <div className="ticket-seat-lbl">SEAT</div>
                      <div className="ticket-seat-val">12</div>
                    </div>
                  </div>
                  <span style={{fontSize:'0.65rem', color:'var(--text-muted)'}}>Hover to Flip / Scan QR Code</span>
                </div>

                {/* Back */}
                <div className="ticket-face ticket-face-back">
                  <strong>Digital Match Ticket</strong>
                  <div className="ticket-qr-container">
                    <svg className="ticket-qr-img" viewBox="0 0 100 100">
                      {/* Simple mock QR code */}
                      <rect x="10" y="10" width="80" height="80" fill="none" stroke="#000" strokeWidth="2" />
                      <rect x="15" y="15" width="20" height="20" fill="#000" />
                      <rect x="65" y="15" width="20" height="20" fill="#000" />
                      <rect x="15" y="65" width="20" height="20" fill="#000" />
                      <rect x="40" y="30" width="10" height="40" fill="#000" />
                      <rect x="30" y="40" width="40" height="10" fill="#000" />
                      <rect x="55" y="55" width="15" height="15" fill="#000" />
                    </svg>
                  </div>
                  <span style={{fontSize:'0.65rem', color:'var(--text-muted)'}}>Scan at Turnstile Gate B</span>
                </div>
              </div>
            </div>

            {/* Smart Parking Assistant */}
            <div className="card">
              <h3 className="chart-title">🅿️ Smart Parking Assistant</h3>
              <p style={{fontSize:'var(--font-size-sm)', marginBottom:'var(--space-2)'}}>
                Location saved: <strong>Lot D, Row 4</strong>
              </p>
              <div style={{height:100, background:'var(--bg-tertiary)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.75rem', color:'var(--text-secondary)', border:'1px dashed var(--border-primary)'}}>
                📍 Secure lot marker active
              </div>
              <button className="btn btn-secondary btn-sm" style={{width:'100%', marginTop:'var(--space-2)'}} onClick={() => navigate('/stadiums')}>
                View Route to Car
              </button>
            </div>

            {/* Quick AI chat widget */}
            <div className="card">
              <h3 className="chart-title">💬 Ask AI Assistant</h3>
              <div style={{display:'flex', gap:'var(--space-2)'}}>
                <input
                  type="text"
                  className="input"
                  placeholder="Where is the restroom?"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleQuickChat()}
                />
                <button className="btn btn-primary" onClick={handleQuickChat}>Ask</button>
              </div>
            </div>

            {/* Fan Achievements Timeline */}
            <div className="card">
              <h3 className="chart-title">🏆 Match Memories</h3>
              <div className="achievements-timeline">
                <div className="achievement-row">
                  <span className="achievement-badge-icon">🇺🇸</span>
                  <div className="achievement-info">
                    <span className="achievement-title">First Stadium Scan</span>
                    <span className="achievement-desc">Arrived at MetLife Stadium</span>
                  </div>
                </div>
                <div className="achievement-row">
                  <span className="achievement-badge-icon">🗳️</span>
                  <div className="achievement-info">
                    <span className="achievement-title">Predictor League</span>
                    <span className="achievement-desc">Voted USA win against Mexico</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Organizer / Operations Dashboard
  const overview = analytics?.overview || {};
  const crowdData = (analytics?.crowd_by_stadium || []).slice(0, 8);
  const incidents = analytics?.recent_incidents || [];

  const severityData = [
    { name: 'Low', value: incidents.filter(i => i.severity === 'low').length || 1 },
    { name: 'Medium', value: incidents.filter(i => i.severity === 'medium').length || 2 },
    { name: 'High', value: incidents.filter(i => i.severity === 'high').length || 1 },
    { name: 'Critical', value: incidents.filter(i => i.severity === 'critical').length || 0 },
  ].filter(d => d.value > 0);

  return (
    <div className="dashboard animate-fade-in">
      {/* Welcome Banner */}
      <div className="welcome-banner" style={{ background: 'linear-gradient(135deg, var(--fifa-crimson), var(--fifa-navy))' }}>
        <span className="welcome-badge" style={{ background: 'rgba(255, 255, 255, 0.15)', color: '#fff' }}>🛡️ OPERATIONS ROOM ACTIVE</span>
        <h2>Operations Dashboard</h2>
        <p>AI models are active. Monitoring 16 host stadiums, crowd flow trends, and active logs.</p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid stagger-children">
        <div className="kpi-card">
          <span className="kpi-icon">🏟️</span>
          <span className="kpi-value">{overview.total_stadiums || 16}</span>
          <span className="kpi-label">Venues Active</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-icon">⚽</span>
          <span className="kpi-value">{overview.total_events || 0}</span>
          <span className="kpi-label">Matches Scheduled</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-icon">👥</span>
          <span className="kpi-value">{overview.avg_crowd_density || 0}%</span>
          <span className="kpi-label">Avg. Crowd Density</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-icon">🚨</span>
          <span className="kpi-value">{overview.active_incidents || 0}</span>
          <span className="kpi-label">Active Incidents</span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="dashboard-charts">
        <div className="card chart-card">
          <h3 className="chart-title">👥 Crowd Density by Stadium</h3>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={crowdData} margin={{ top: 10, right: 10, bottom: 40, left: 0 }}>
                <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} angle={-25} textAnchor="end" />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-primary)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                  }}
                />
                <Bar dataKey="density_pct" name="Density %" radius={[6, 6, 0, 0]}>
                  {crowdData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card chart-card">
          <h3 className="chart-title">🚨 Incident Severity distribution</h3>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={severityData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {severityData.map((_, i) => (
                    <Cell key={i} fill={['hsl(217,91%,60%)', 'hsl(43,96%,56%)', 'hsl(30,80%,55%)', 'hsl(0,72%,51%)'][i]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)', borderRadius: '8px', color: 'var(--text-primary)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Incidents Table */}
      <div className="card">
        <h3 className="chart-title">📋 Recent Operational Incidents</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Severity</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {incidents.length === 0 ? (
              <tr><td colSpan="4" style={{textAlign:'center', color:'var(--text-muted)', padding:'var(--space-8)'}}>No incidents reported</td></tr>
            ) : incidents.map(inc => (
              <tr key={inc.id}>
                <td>{inc.title}</td>
                <td><span className="badge badge-neutral">{inc.type}</span></td>
                <td>
                  <span className={`badge ${inc.severity === 'critical' ? 'badge-danger' : inc.severity === 'high' ? 'badge-warning' : inc.severity === 'medium' ? 'badge-info' : 'badge-neutral'}`}>
                    {inc.severity}
                  </span>
                </td>
                <td>
                  <span className={`badge ${inc.status === 'resolved' ? 'badge-success' : inc.status === 'in_progress' ? 'badge-warning' : 'badge-info'}`}>
                    {inc.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
