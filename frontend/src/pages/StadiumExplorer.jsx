import { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import './StadiumExplorer.css';

export default function StadiumExplorer() {
  const [stadiums, setStadiums] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  // Overlay filter toggles
  const [activeFilters, setActiveFilters] = useState({
    restrooms: false,
    food: false,
    exits: false,
    wheelchair: false,
    heatmap: false,
  });

  // Shortest Path Finder
  const [routeStart, setRouteStart] = useState('Gate B');
  const [routeEnd, setRouteEnd] = useState('Seat 12');
  const [showNavPath, setShowNavPath] = useState(false);

  // Sector selected on interactive SVG
  const [selectedSector, setSelectedSector] = useState(null);

  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef([]);

  // Fetch host cities/venues
  useEffect(() => {
    api.get('/stadiums').then(data => {
      setStadiums(data);
      setLoading(false);
      // Auto select first stadium for rich visual state
      if (data.length > 0) {
        api.get(`/stadiums/${data[0].id}`).then(setSelected);
      }
    }).catch(() => setLoading(false));
  }, []);

  // Leaflet Map Initialization
  useEffect(() => {
    if (!mapRef.current || stadiums.length === 0 || mapInstance.current) return;

    const L = window.L;
    if (!L) return;

    const map = L.map(mapRef.current, {
      center: [39.5, -98.35],
      zoom: 4,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    stadiums.forEach(stadium => {
      const marker = L.marker([stadium.latitude, stadium.longitude])
        .addTo(map)
        .bindPopup(`
          <div style="font-family:Inter,sans-serif;min-width:180px">
            <strong style="font-size:14px;color:var(--text-primary)">${stadium.name}</strong><br/>
            <span style="color:#666">${stadium.city}, ${stadium.country}</span><br/>
            <span style="font-weight:bold;color:var(--fifa-teal)">Capacity: ${stadium.capacity.toLocaleString()}</span>
          </div>
        `);
      marker.on('click', () => {
        api.get(`/stadiums/${stadium.id}`).then(setSelected);
      });
      markersRef.current.push(marker);
    });

    mapInstance.current = map;

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, [stadiums]);

  const selectStadium = (stadium) => {
    api.get(`/stadiums/${stadium.id}`).then(setSelected);
    setShowNavPath(false);
    setSelectedSector(null);
    if (mapInstance.current) {
      mapInstance.current.flyTo([stadium.latitude, stadium.longitude], 12, { duration: 1.5 });
    }
  };

  const toggleFilter = (key) => {
    setActiveFilters(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFindPath = (e) => {
    e.preventDefault();
    setShowNavPath(true);
    setSelectedSector('Sec 114'); // Auto select section 114 on route drawing
  };

  return (
    <div className="stadium-page animate-fade-in">
      <div className="stadium-layout">
        
        {/* Left Venue Selector */}
        <div className="stadium-list">
          <h3 className="section-title">⚽ Host Venues Directory</h3>
          {loading ? (
            Array.from({length: 6}).map((_, i) => (
              <div key={i} className="skeleton" style={{height:60, marginBottom:8, borderRadius:12}}></div>
            ))
          ) : (
            stadiums.map(s => (
              <button
                key={s.id}
                className={`stadium-item ${selected?.id === s.id ? 'active' : ''}`}
                onClick={() => selectStadium(s)}
              >
                <div className="stadium-item-info">
                  <span className="stadium-item-name">{s.name}</span>
                  <span className="stadium-item-city">{s.city}, {s.country}</span>
                </div>
                <span className="stadium-item-cap">{(s.capacity/1000).toFixed(0)}K</span>
              </button>
            ))
          )}
        </div>

        {/* Center Map Workstation */}
        <div className="stadium-map-area">
          <div ref={mapRef} className="stadium-map" id="stadium-map"></div>

          {/* Seating blueprint SVG */}
          {selected && (
            <div className="blueprint-card">
              <div className="blueprint-header">
                <h4 style={{fontSize:'var(--font-size-md)'}}>Tactical Stadium Seating Blueprint</h4>
                <span style={{fontSize:'var(--font-size-xs)', color:'var(--text-muted)'}}>
                  Click stands to inspect sections
                </span>
              </div>

              {/* Toggles filters row */}
              <div className="map-controls-grid">
                <button className={`control-pill-btn ${activeFilters.restrooms ? 'active' : ''}`} onClick={() => toggleFilter('restrooms')}>
                  🚻 Restrooms
                </button>
                <button className={`control-pill-btn ${activeFilters.food ? 'active' : ''}`} onClick={() => toggleFilter('food')}>
                  🍔 Food Court
                </button>
                <button className={`control-pill-btn ${activeFilters.exits ? 'active' : ''}`} onClick={() => toggleFilter('exits')}>
                  🚨 Emergency Exits
                </button>
                <button className={`control-pill-btn ${activeFilters.wheelchair ? 'active' : ''}`} onClick={() => toggleFilter('wheelchair')}>
                  ♿ Accessible Ramps
                </button>
                <button className={`control-pill-btn ${activeFilters.heatmap ? 'active' : ''}`} onClick={() => toggleFilter('heatmap')}>
                  🔥 Crowd Density
                </button>
              </div>

              {/* Interactive SVG Layout */}
              <svg className="svg-layout-viewport" viewBox="0 0 400 200">
                {/* Center Pitch */}
                <rect x="140" y="70" width="120" height="60" fill="#14532d" stroke="#fff" strokeWidth="1" />
                <ellipse cx="200" cy="100" rx="20" ry="15" fill="none" stroke="#fff" strokeWidth="1" />
                <line x1="200" y1="70" x2="200" y2="130" stroke="#fff" />
                <text x="200" y="103" fill="rgba(255,255,255,0.4)" fontSize="10" textAnchor="middle">FIELD</text>

                {/* Seating Stand arcs */}
                {/* North Stand */}
                <path
                  d="M130 50 A 150 150 0 0 1 270 50 L 290 30 A 180 180 0 0 0 110 30 Z"
                  fill={activeFilters.heatmap ? 'rgba(239, 68, 68, 0.7)' : 'rgba(59, 130, 246, 0.15)'}
                  stroke="var(--border-secondary)"
                  className={`stadium-sector-arc ${selectedSector === 'North' ? 'selected' : ''}`}
                  onClick={() => setSelectedSector('North')}
                />
                <text x="200" y="42" fill="#fff" fontSize="8" textAnchor="middle" pointerEvents="none">NORTH STAND</text>

                {/* South Stand */}
                <path
                  d="M130 150 A 150 150 0 0 0 270 150 L 290 170 A 180 180 0 0 1 110 170 Z"
                  fill={activeFilters.heatmap ? 'rgba(16, 185, 129, 0.7)' : 'rgba(59, 130, 246, 0.15)'}
                  stroke="var(--border-secondary)"
                  className={`stadium-sector-arc ${selectedSector === 'South' ? 'selected' : ''}`}
                  onClick={() => setSelectedSector('South')}
                />
                <text x="200" y="165" fill="#fff" fontSize="8" textAnchor="middle" pointerEvents="none">SOUTH STAND (Sec 204)</text>

                {/* West Stand */}
                <path
                  d="M110 60 A 120 120 0 0 0 110 140 L 90 150 A 150 150 0 0 1 90 50 Z"
                  fill={activeFilters.heatmap ? 'rgba(251, 191, 36, 0.7)' : 'rgba(59, 130, 246, 0.15)'}
                  stroke="var(--border-secondary)"
                  className={`stadium-sector-arc ${selectedSector === 'West' ? 'selected' : ''}`}
                  onClick={() => setSelectedSector('West')}
                />
                <text x="75" y="103" fill="#fff" fontSize="8" textAnchor="middle" transform="rotate(-90 75 103)" pointerEvents="none">WEST STAND (Sec 215)</text>

                {/* East Stand */}
                <path
                  d="M290 60 A 120 120 0 0 1 290 140 L 310 150 A 150 150 0 0 0 310 50 Z"
                  fill={activeFilters.heatmap ? 'rgba(239, 68, 68, 0.8)' : 'rgba(59, 130, 246, 0.15)'}
                  stroke="var(--border-secondary)"
                  className={`stadium-sector-arc ${selectedSector === 'Sec 114' ? 'selected' : ''}`}
                  onClick={() => setSelectedSector('Sec 114')}
                />
                <text x="325" y="103" fill="#fff" fontSize="8" textAnchor="middle" transform="rotate(90 325 103)" pointerEvents="none">EAST STAND (Sec 114)</text>

                {/* Restroom Indicators Overlay */}
                {activeFilters.restrooms && (
                  <g fill="var(--fifa-blue)" stroke="#fff" strokeWidth="1">
                    <circle cx="120" cy="40" r="4" />
                    <circle cx="280" cy="40" r="4" />
                    <circle cx="120" cy="160" r="4" />
                    <circle cx="280" cy="160" r="4" />
                  </g>
                )}

                {/* Food Court Indicators Overlay */}
                {activeFilters.food && (
                  <g fill="var(--fifa-gold)" stroke="#fff" strokeWidth="1">
                    <circle cx="200" cy="20" r="4" />
                    <circle cx="200" cy="180" r="4" />
                    <circle cx="70" cy="100" r="4" />
                    <circle cx="330" cy="100" r="4" />
                  </g>
                )}

                {/* Emergency Exits Indicators Overlay */}
                {activeFilters.exits && (
                  <g fill="var(--color-danger)" stroke="#fff" strokeWidth="1">
                    <circle cx="85" cy="40" r="5" className="pulsing-target-pin" />
                    <circle cx="315" cy="40" r="5" className="pulsing-target-pin" />
                    <circle cx="85" cy="160" r="5" className="pulsing-target-pin" />
                    <circle cx="315" cy="160" r="5" className="pulsing-target-pin" />
                  </g>
                )}

                {/* Wheelchair Paths Overlay */}
                {activeFilters.wheelchair && (
                  <g fill="none" stroke="var(--fifa-green-accent)" strokeWidth="3">
                    {/* Glowing outer wheelchair loop */}
                    <ellipse cx="200" cy="100" rx="165" ry="85" strokeDasharray="5 3" />
                  </g>
                )}

                {/* Shortest Path Navigation Layer */}
                {showNavPath && (
                  <g>
                    {/* Glowing Route path from Gate B (bottom left exit) to East Stand (Sec 114) */}
                    <path
                      d="M 85 160 L 200 185 A 170 170 0 0 0 300 100"
                      fill="none"
                      stroke="var(--fifa-blue)"
                      strokeWidth="3.5"
                      className="glowing-route-path"
                      filter="drop-shadow(0 0 4px var(--fifa-blue))"
                    />
                    <circle cx="85" cy="160" r="6" fill="var(--fifa-blue)" />
                    <text x="85" y="150" fill="var(--fifa-blue)" fontSize="8" fontWeight="bold" textAnchor="middle">Gate B</text>

                    <circle cx="300" cy="100" r="6" fill="var(--fifa-gold)" className="pulsing-target-pin" />
                    <text x="320" y="90" fill="var(--fifa-gold)" fontSize="8" fontWeight="bold" textAnchor="middle">Seat 12</text>
                  </g>
                )}
              </svg>

              {/* Shortest Path Finder form */}
              <form onSubmit={handleFindPath} style={{display:'flex', gap:'var(--space-2)', flexWrap:'wrap'}}>
                <div style={{display:'flex', flexDirection:'column', flex:1, minWidth:100}}>
                  <label style={{fontSize:10, color:'var(--text-secondary)'}}>Start Gate</label>
                  <select className="input" style={{padding:'4px 8px', fontSize:12, height:32}} value={routeStart} onChange={e => setRouteStart(e.target.value)}>
                    <option value="Gate A">Turnstile Gate A</option>
                    <option value="Gate B">Turnstile Gate B</option>
                    <option value="Gate C">Turnstile Gate C</option>
                  </select>
                </div>

                <div style={{display:'flex', flexDirection:'column', flex:1, minWidth:100}}>
                  <label style={{fontSize:10, color:'var(--text-secondary)'}}>Destination</label>
                  <select className="input" style={{padding:'4px 8px', fontSize:12, height:32}} value={routeEnd} onChange={e => setRouteEnd(e.target.value)}>
                    <option value="Seat 12">Sec 114, Row F, Seat 12</option>
                    <option value="Seat 24">Sec 204, Row G, Seat 24</option>
                    <option value="Seat 8">Sec 215, Row A, Seat 8</option>
                  </select>
                </div>

                <button className="btn btn-primary" style={{alignSelf:'flex-end', height:32}} type="submit">
                  Find Shortest Path 🧭
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Details Drawer */}
        <div className="stadium-detail card animate-slide-up">
          {selected ? (
            <>
              <h3>{selected.name}</h3>
              <p className="stadium-detail-city">{selected.city}, {selected.country}</p>
              <p className="stadium-detail-desc">{selected.description}</p>
              
              <div className="detail-stats">
                <div className="detail-stat">
                  <span className="detail-stat-value">{(selected.capacity / 1000).toFixed(0)}K</span>
                  <span className="detail-stat-label">Capacity</span>
                </div>
                <div className="detail-stat">
                  <span className="detail-stat-value">{selected.zones?.length || 4}</span>
                  <span className="detail-stat-label">Main Zones</span>
                </div>
                <div className="detail-stat">
                  <span className="detail-stat-value">{selected.gates?.length || 6}</span>
                  <span className="detail-stat-label">Entrances</span>
                </div>
                <div className="detail-stat">
                  <span className="detail-stat-value">{selected.amenities?.length || 12}</span>
                  <span className="detail-stat-label">Services</span>
                </div>
              </div>

              {selectedSector && (
                <div className="detail-section card" style={{background:'var(--bg-tertiary)', border:'1px solid var(--border-primary)', padding:12, marginBottom:16}}>
                  <h4 style={{margin:0, color:'var(--fifa-gold)', fontSize:'var(--font-size-sm)'}}>Selected: {selectedSector}</h4>
                  <p style={{fontSize:12, color:'var(--text-secondary)', marginTop:4}}>
                    {selectedSector === 'Sec 114' && 'Occupancy: 92% (High). Features: ADA Ramp access, 4 Jersey Taco stands, 2 family restrooms.'}
                    {selectedSector === 'South' && 'Occupancy: 34% (Low). Features: Close to parking Gate C, Gridiron Burgers stall.'}
                    {selectedSector === 'West' && 'Occupancy: 61% (Medium). Features: Direct VIP suites entry lanes, ATM machines nearby.'}
                    {selectedSector === 'North' && 'Occupancy: 88% (High). Features: Home fan block seating, merchandise megastore access.'}
                  </p>
                </div>
              )}

              {selected.zones?.length > 0 && (
                <div className="detail-section">
                  <h4>Zones Breakdown</h4>
                  <div className="detail-tags">
                    {selected.zones.map((z, i) => (
                      <span key={i} className="badge badge-info">{z.name} ({(z.capacity/1000).toFixed(0)}K)</span>
                    ))}
                  </div>
                </div>
              )}

              {selected.transit?.length > 0 && (
                <div className="detail-section">
                  <h4>Transit Access</h4>
                  <div className="detail-tags">
                    {selected.transit.map((t, i) => (
                      <span key={i} className="badge badge-success">{t.type}: {t.name}</span>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div style={{textAlign:'center', color:'var(--text-muted)', padding:'var(--space-8)'}}>
              Select a host venue to examine seating and route analytics
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
