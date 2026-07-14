import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import './Analytics.css';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/overview')
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="analytics-page text-center" style={{ padding: 'var(--space-12)' }}>
        <div className="spinner spinner-lg" style={{ margin: '0 auto' }}></div>
        <p style={{ marginTop: 'var(--space-4)', color: 'var(--text-secondary)' }}>Calculating tournament analytics...</p>
      </div>
    );
  }

  const overview = data?.overview || {};
  const crowdData = data?.crowd_by_stadium || [];
  const transportData = data?.transport_metrics || [];

  // Simulated daily trend data for line charts
  const trendData = [
    { day: 'Day 1', crowd: 62, transport: 45, incidents: 4 },
    { day: 'Day 2', crowd: 68, transport: 52, incidents: 3 },
    { day: 'Day 3', crowd: 74, transport: 61, incidents: 6 },
    { day: 'Day 4', crowd: 71, transport: 58, incidents: 2 },
    { day: 'Day 5', crowd: 79, transport: 70, incidents: 5 },
    { day: 'Day 6', crowd: 85, transport: 78, incidents: 8 },
    { day: 'Day 7', crowd: 82, transport: 74, incidents: 3 },
  ];

  return (
    <div className="analytics-page animate-fade-in">
      {/* Analytics KPI grid */}
      <div className="kpi-grid stagger-children">
        <div className="kpi-card">
          <span className="kpi-icon">🚌</span>
          <span className="kpi-value">
            {transportData.length > 0
              ? `${(transportData.reduce((acc, curr) => acc + curr.transit_load, 0) / transportData.length).toFixed(1)}%`
              : '68.5%'}
          </span>
          <span className="kpi-label">Avg. Transit Load</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-icon">🚗</span>
          <span className="kpi-value">
            {transportData.length > 0
              ? `${(transportData.reduce((acc, curr) => acc + curr.parking_utilization, 0) / transportData.length).toFixed(1)}%`
              : '73.2%'}
          </span>
          <span className="kpi-label">Avg. Parking Utilization</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-icon">⏱️</span>
          <span className="kpi-value">
            {transportData.length > 0
              ? `${(transportData.reduce((acc, curr) => acc + curr.avg_arrival_time_min, 0) / transportData.length).toFixed(0)} min`
              : '34 min'}
          </span>
          <span className="kpi-label">Avg. Spectator Transit Time</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-icon">🔔</span>
          <span className="kpi-value">{overview.total_notifications || 12}</span>
          <span className="kpi-label">System Notifications Issued</span>
        </div>
      </div>

      <div className="analytics-charts-grid">
        {/* Daily Trend Line Chart */}
        <div className="card chart-card">
          <h3 className="chart-title">Daily Operations Load Trends</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                <XAxis dataKey="day" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-primary)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                  }}
                />
                <Legend wrapperStyle={{ color: 'var(--text-primary)', paddingTop: 10 }} />
                <Line type="monotone" dataKey="crowd" name="Crowd Density %" stroke="var(--fifa-crimson)" strokeWidth={3} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="transport" name="Transit Load %" stroke="var(--fifa-teal)" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transport Breakdown per Venue Bar Chart */}
        <div className="card chart-card">
          <h3 className="chart-title">Transport Load breakdown (Top Stadiums)</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={transportData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} angle={-15} textAnchor="end" />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-primary)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                  }}
                />
                <Legend wrapperStyle={{ color: 'var(--text-primary)', paddingTop: 10 }} />
                <Bar dataKey="parking_utilization" name="Parking Util %" fill="var(--fifa-gold)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="transit_load" name="Transit Load %" fill="var(--color-info)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Comparative Stadium Data Table */}
      <div className="card comparative-table-card">
        <h3 className="chart-title">Venue Operations Summary (All Active)</h3>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Venue Name</th>
                <th>City</th>
                <th>Max Capacity</th>
                <th>Estimated Attendance</th>
                <th>Live Occupancy %</th>
              </tr>
            </thead>
            <tbody>
              {crowdData.map((venue, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{venue.name}</td>
                  <td>{venue.city}</td>
                  <td>{venue.capacity.toLocaleString()}</td>
                  <td>{venue.current_occupancy.toLocaleString()}</td>
                  <td>
                    <div className="occupancy-cell">
                      <span className="occupancy-percent">{venue.density_pct}%</span>
                      <div className="mini-progress-bar">
                        <div
                          className="mini-progress-fill"
                          style={{
                            width: `${venue.density_pct}%`,
                            background: venue.density_pct > 80 ? 'var(--color-danger)' : venue.density_pct > 60 ? 'var(--color-warning)' : 'var(--color-success)'
                          }}
                        ></div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
