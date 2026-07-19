import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useStadium } from '../contexts/StadiumContext';
import './IncidentCenter.css';

export default function IncidentCenter() {
  const [incidents, setIncidents] = useState([]);
  const { stadiums, selectedStadiumId, setSelectedStadiumId } = useStadium();
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [showReportModal, setShowReportModal] = useState(false);
  const [activeIncidentId, setActiveIncidentId] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [assignedTo, setAssignedTo] = useState('');

  // Report form state
  const [reportForm, setReportForm] = useState({
    stadium_id: '',
    incident_type: 'security',
    severity: 'medium',
    title: '',
    description: '',
    location_zone: '',
  });

  const loadIncidents = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedStadiumId) params.append('stadium_id', selectedStadiumId);
    if (filterStatus) params.append('status', filterStatus);

    api.get(`/incidents?${params.toString()}`)
      .then(data => {
        setIncidents(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (selectedStadiumId) {
      setReportForm(prev => ({ ...prev, stadium_id: selectedStadiumId }));
    } else if (stadiums.length > 0) {
      setReportForm(prev => ({ ...prev, stadium_id: stadiums[0].id }));
    }
  }, [stadiums, selectedStadiumId]);

  useEffect(() => {
    loadIncidents();
  }, [selectedStadiumId, filterStatus]);

  const handleReportSubmit = (e) => {
    e.preventDefault();
    api.post('/incidents', {
      ...reportForm,
      stadium_id: Number(reportForm.stadium_id),
    })
      .then(() => {
        setShowReportModal(false);
        setReportForm({
          stadium_id: stadiums[0]?.id || '',
          incident_type: 'security',
          severity: 'medium',
          title: '',
          description: '',
          location_zone: '',
        });
        loadIncidents();
      })
      .catch(err => alert(`Failed to report incident: ${err.message}`));
  };

  const handleUpdateStatus = (incidentId, newStatus) => {
    const data = { status: newStatus };
    if (newStatus === 'resolved' && resolutionNotes.trim()) {
      data.resolution_notes = resolutionNotes.trim();
    }
    if (assignedTo.trim()) {
      data.assigned_to = assignedTo.trim();
    }

    api.patch(`/incidents/${incidentId}`, data)
      .then(() => {
        setActiveIncidentId(null);
        setResolutionNotes('');
        setAssignedTo('');
        loadIncidents();
      })
      .catch(err => alert(`Failed to update incident: ${err.message}`));
  };

  const getSeverityBadge = (sev) => {
    switch (sev) {
      case 'critical': return 'badge-danger';
      case 'high': return 'badge-warning';
      case 'medium': return 'badge-info';
      default: return 'badge-neutral';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'resolved': return 'badge-success';
      case 'in_progress': return 'badge-warning';
      case 'acknowledged': return 'badge-info';
      default: return 'badge-neutral';
    }
  };

  return (
    <div className="incident-page animate-fade-in">
      <div className="incident-header">
        <div className="incident-filters">
          <select
            className="input select-filter"
            value={selectedStadiumId || ''}
            onChange={e => setSelectedStadiumId(e.target.value ? Number(e.target.value) : null)}
            aria-label="Filter by Stadium"
          >
            <option value="">All Stadiums</option>
            {stadiums.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>

          <select
            className="input select-filter"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            aria-label="Filter by Status"
          >
            <option value="">All Statuses</option>
            <option value="reported">Reported</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="escalated">Escalated</option>
          </select>
        </div>

        <button className="btn btn-primary" onClick={() => setShowReportModal(true)}>
          🚨 Report New Incident
        </button>
      </div>

      <div className="incident-list-container">
        {loading ? (
          <div className="skeleton-list">
            {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 100, marginBottom: 12 }}></div>)}
          </div>
        ) : incidents.length === 0 ? (
          <div className="card empty-card">
            <h3>No incidents logged</h3>
            <p>All venue operations running smoothly.</p>
          </div>
        ) : (
          <div className="incident-cards-grid">
            {incidents.map(inc => {
              const stadiumName = stadiums.find(s => s.id === inc.stadium_id)?.name || 'Unknown Stadium';
              const isActive = activeIncidentId === inc.id;

              return (
                <div key={inc.id} className="card incident-card animate-slide-up">
                  <div className="incident-card-header">
                    <div>
                      <h4 className="incident-title">{inc.title}</h4>
                      <span className="stadium-tag">{stadiumName} • {inc.location_zone || 'General Area'}</span>
                    </div>
                    <div className="badges-flex">
                      <span className={`badge ${getSeverityBadge(inc.severity)}`}>{inc.severity}</span>
                      <span className={`badge ${getStatusBadge(inc.status)}`}>{inc.status}</span>
                    </div>
                  </div>

                  <p className="incident-desc">{inc.description}</p>

                  <div className="incident-meta">
                    <span><strong>Type:</strong> {inc.incident_type}</span>
                    <span><strong>Assigned:</strong> {inc.assigned_to || 'Unassigned'}</span>
                    <span><strong>Reported:</strong> {new Date(inc.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  {inc.resolution_notes && (
                    <div className="resolution-block">
                      <strong>Resolution Notes:</strong>
                      <p>{inc.resolution_notes}</p>
                    </div>
                  )}

                  <div className="incident-actions">
                    {inc.status !== 'resolved' && !isActive && (
                      <button className="btn btn-secondary btn-sm" onClick={() => setActiveIncidentId(inc.id)}>
                        ⚡ Manage Incident
                      </button>
                    )}

                    {isActive && (
                      <div className="management-panel animate-fade-in">
                        <div className="form-group">
                          <label htmlFor={`assign-${inc.id}`}>Assign Crew Member:</label>
                          <input
                            id={`assign-${inc.id}`}
                            type="text"
                            className="input"
                            placeholder="e.g. John Doe"
                            value={assignedTo}
                            onChange={e => setAssignedTo(e.target.value)}
                          />
                        </div>

                        {inc.status !== 'in_progress' && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleUpdateStatus(inc.id, 'in_progress')}
                          >
                            Set In Progress
                          </button>
                        )}

                        <div className="form-group">
                          <label htmlFor={`notes-${inc.id}`}>Resolution Notes (for resolving):</label>
                          <textarea
                            id={`notes-${inc.id}`}
                            className="input"
                            rows="2"
                            placeholder="Describe how the incident was handled..."
                            value={resolutionNotes}
                            onChange={e => setResolutionNotes(e.target.value)}
                          />
                        </div>

                        <div className="panel-buttons">
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleUpdateStatus(inc.id, 'resolved')}
                            disabled={!resolutionNotes.trim()}
                          >
                            Resolve Incident
                          </button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setActiveIncidentId(null)}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Report Modal */}
      {showReportModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-content card animate-slide-up">
            <div className="modal-header">
              <h3>Report Operations Incident</h3>
              <button className="btn-close" onClick={() => setShowReportModal(false)} aria-label="Close modal">×</button>
            </div>
            <form onSubmit={handleReportSubmit}>
              <div className="form-group">
                <label htmlFor="modal-stadium">Target Venue:</label>
                <select
                  id="modal-stadium"
                  className="input"
                  value={reportForm.stadium_id}
                  onChange={e => setReportForm(prev => ({ ...prev, stadium_id: e.target.value }))}
                  required
                >
                  {stadiums.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modal-type">Incident Type:</label>
                <select
                  id="modal-type"
                  className="input"
                  value={reportForm.incident_type}
                  onChange={e => setReportForm(prev => ({ ...prev, incident_type: e.target.value }))}
                >
                  <option value="medical">Medical Emergency</option>
                  <option value="security">Security / Crowd Altercation</option>
                  <option value="fire">Fire Hazard</option>
                  <option value="crowd_crush">Crowd Overcrowding</option>
                  <option value="structural">Structural Issue</option>
                  <option value="weather">Severe Weather</option>
                  <option value="other">Other Operations Issue</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modal-severity">Severity Level:</label>
                <select
                  id="modal-severity"
                  className="input"
                  value={reportForm.severity}
                  onChange={e => setReportForm(prev => ({ ...prev, severity: e.target.value }))}
                >
                  <option value="low">Low (Info only)</option>
                  <option value="medium">Medium (Requires attention)</option>
                  <option value="high">High (Urgent action needed)</option>
                  <option value="critical">Critical (Life threatening / Major evacuation)</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modal-title">Brief Summary:</label>
                <input
                  id="modal-title"
                  type="text"
                  className="input"
                  placeholder="e.g. Broken ticket scanner at gate B"
                  value={reportForm.title}
                  onChange={e => setReportForm(prev => ({ ...prev, title: e.target.value }))}
                  required
                  maxLength={300}
                />
              </div>

              <div className="form-group">
                <label htmlFor="modal-zone">Specific Zone / Location:</label>
                <input
                  id="modal-zone"
                  type="text"
                  className="input"
                  placeholder="e.g. Section 104, Gate D"
                  value={reportForm.location_zone}
                  onChange={e => setReportForm(prev => ({ ...prev, location_zone: e.target.value }))}
                  maxLength={100}
                />
              </div>

              <div className="form-group">
                <label htmlFor="modal-desc">Detailed Description:</label>
                <textarea
                  id="modal-desc"
                  className="input"
                  rows="3"
                  placeholder="Describe the situation in detail..."
                  value={reportForm.description}
                  onChange={e => setReportForm(prev => ({ ...prev, description: e.target.value }))}
                  maxLength={2000}
                />
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">Submit Report</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowReportModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
