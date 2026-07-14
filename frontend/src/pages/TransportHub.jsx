import { useState, useEffect } from 'react';
import { api } from '../services/api';
import './TransportHub.css';

export default function TransportHub() {
  const [stadiums, setStadiums] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [routes, setRoutes] = useState(null);
  const [parking, setParking] = useState(null);

  useEffect(() => {
    api.get('/stadiums').then(data => { setStadiums(data); if (data.length) setSelectedId(data[0].id); });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    api.get(`/transportation/routes/${selectedId}`).then(setRoutes);
    api.get(`/transportation/parking/${selectedId}`).then(setParking);
  }, [selectedId]);

  return (
    <div className="transport-page animate-fade-in">
      <div className="transport-controls">
        <select className="input" value={selectedId || ''} onChange={e => setSelectedId(Number(e.target.value))} aria-label="Select stadium" style={{maxWidth:300}}>
          {stadiums.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="transport-grid">
        {/* Transit Options */}
        <div className="card">
          <h3 className="chart-title">🚆 Transit Options</h3>
          <div className="transit-list">
            {routes?.transit_options?.map((t, i) => (
              <div key={i} className="transit-item">
                <span className="transit-icon">{t.type === 'metro' ? '🚇' : t.type === 'rail' ? '🚆' : t.type === 'bus' ? '🚌' : '🚐'}</span>
                <div className="transit-info">
                  <span className="transit-name">{t.name}</span>
                  <span className="transit-detail">{t.distance_km}km away {t.line ? `• Line ${t.line}` : ''}</span>
                </div>
              </div>
            ))}
            {(!routes?.transit_options?.length) && <p className="empty-text">No transit data available</p>}
          </div>
        </div>

        {/* Shuttle Services */}
        <div className="card">
          <h3 className="chart-title">🚐 Shuttle Services</h3>
          <div className="transit-list">
            {routes?.shuttle?.routes?.map((s, i) => (
              <div key={i} className="transit-item">
                <span className="transit-icon">🚐</span>
                <div className="transit-info">
                  <span className="transit-name">{s.name}</span>
                  <span className="transit-detail">Every {s.frequency_min} min • {s.travel_time_min} min ride</span>
                </div>
              </div>
            ))}
          </div>
          {routes?.rideshare && (
            <div className="rideshare-info">
              <h4>🚗 Rideshare</h4>
              <p>Surge: {routes.rideshare.estimated_surge} • Wait: {routes.rideshare.estimated_wait}</p>
            </div>
          )}
        </div>

        {/* Parking */}
        <div className="card" style={{gridColumn:'1 / -1'}}>
          <h3 className="chart-title">🅿️ Parking Availability</h3>
          {parking && (
            <>
              <div className="parking-summary">
                <span className="kpi-value" style={{fontSize:'var(--font-size-2xl)'}}>{parking.total_available.toLocaleString()}</span>
                <span className="kpi-label">spots available of {parking.total_capacity.toLocaleString()}</span>
              </div>
              <div className="parking-grid">
                {parking.lots?.map((lot, i) => (
                  <div key={i} className={`parking-lot ${lot.status === 'full' ? 'lot-full' : lot.status === 'filling' ? 'lot-filling' : 'lot-available'}`}>
                    <div className="lot-header">
                      <span className="lot-name">{lot.name}</span>
                      <span className={`badge ${lot.status === 'full' ? 'badge-danger' : lot.status === 'filling' ? 'badge-warning' : 'badge-success'}`}>{lot.status}</span>
                    </div>
                    <div className="lot-bar">
                      <div className="lot-bar-fill" style={{width:`${lot.utilization_pct}%`}}></div>
                    </div>
                    <div className="lot-stats">
                      <span>{lot.available} available</span>
                      <span>{lot.utilization_pct}% full</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
