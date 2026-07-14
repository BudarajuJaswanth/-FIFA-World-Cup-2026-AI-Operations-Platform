import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import './CrowdMonitor.css';

export default function CrowdMonitor() {
  const [stadiums, setStadiums] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [crowdData, setCrowdData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stadiums').then(data => {
      setStadiums(data);
      if (data.length > 0) { setSelectedId(data[0].id); }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    api.get(`/crowd/${selectedId}`).then(setCrowdData);
    const interval = setInterval(() => {
      api.get(`/crowd/${selectedId}`).then(setCrowdData);
    }, 15000);
    return () => clearInterval(interval);
  }, [selectedId]);

  const alertColor = (level) => level === 'critical' ? 'hsl(0,72%,51%)' : level === 'warning' ? 'hsl(38,92%,50%)' : 'hsl(152,69%,41%)';

  return (
    <div className="crowd-page animate-fade-in">
      <div className="crowd-controls">
        <select className="input" value={selectedId || ''} onChange={e => setSelectedId(Number(e.target.value))} aria-label="Select stadium" style={{maxWidth:300}}>
          {stadiums.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <span className="crowd-live-badge"><span className="status-dot"></span> Live Updates</span>
      </div>

      {crowdData && (
        <>
          <div className="kpi-grid stagger-children">
            <div className="kpi-card"><span className="kpi-icon">👥</span><span className="kpi-value">{crowdData.total_current.toLocaleString()}</span><span className="kpi-label">Current Attendance</span></div>
            <div className="kpi-card"><span className="kpi-icon">🏟️</span><span className="kpi-value">{crowdData.total_capacity.toLocaleString()}</span><span className="kpi-label">Total Capacity</span></div>
            <div className="kpi-card"><span className="kpi-icon">📊</span><span className="kpi-value">{crowdData.overall_density}%</span><span className="kpi-label">Overall Density</span></div>
            <div className="kpi-card"><span className="kpi-icon">⚠️</span><span className="kpi-value">{crowdData.zones.filter(z => z.alert_level !== 'normal').length}</span><span className="kpi-label">Active Alerts</span></div>
          </div>

          <div className="crowd-charts">
            <div className="card">
              <h3 className="chart-title">Zone Density Overview</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={crowdData.zones} margin={{top:10,right:10,bottom:10,left:0}}>
                  <XAxis dataKey="zone" tick={{fill:'var(--text-secondary)',fontSize:11}} />
                  <YAxis tick={{fill:'var(--text-secondary)',fontSize:11}} domain={[0,100]} />
                  <Tooltip contentStyle={{background:'var(--bg-elevated)',border:'1px solid var(--border-primary)',borderRadius:'8px',color:'var(--text-primary)'}} />
                  <Bar dataKey="density_percent" name="Density %" radius={[6,6,0,0]}>
                    {crowdData.zones.map((z, i) => <Cell key={i} fill={alertColor(z.alert_level)} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3 className="chart-title">Zone Details</h3>
              <table className="data-table">
                <thead><tr><th>Zone</th><th>Current</th><th>Capacity</th><th>Density</th><th>Trend</th><th>Status</th></tr></thead>
                <tbody>
                  {crowdData.zones.map((z, i) => (
                    <tr key={i}>
                      <td style={{fontWeight:600}}>{z.zone}</td>
                      <td>{z.current.toLocaleString()}</td>
                      <td>{z.capacity.toLocaleString()}</td>
                      <td>{z.density_percent}%</td>
                      <td>{z.trend === 'increasing' ? '📈' : z.trend === 'decreasing' ? '📉' : '➡️'} {z.trend}</td>
                      <td><span className={`badge ${z.alert_level === 'critical' ? 'badge-danger' : z.alert_level === 'warning' ? 'badge-warning' : 'badge-success'}`}>{z.alert_level}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
