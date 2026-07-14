import { useState, useEffect } from 'react';
import { api } from '../services/api';
import './VolunteerWorkspace.css';

export default function VolunteerWorkspace() {
  const [stadiums, setStadiums] = useState([]);
  const [selectedStadiumId, setSelectedStadiumId] = useState(null);
  const [checkedIn, setCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState(null);
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Verify ticket scanners at Gate B', zone: 'Gate B', status: 'completed' },
    { id: 2, title: 'Assist fan accessibility seating in Section 102', zone: 'Lower Bowl North', status: 'pending' },
    { id: 3, title: 'Check water station supply levels in Concourse A', zone: 'Main Concourse', status: 'pending' },
    { id: 4, title: 'Distribute spectator pamphlets at South entrance', zone: 'Gate D', status: 'pending' },
  ]);
  const [broadcasts, setBroadcasts] = useState([
    { id: 1, sender: 'Supervisor Sarah', time: '10 mins ago', message: 'Heavy crowd surge expected at Gate A in the next 15 minutes. Free staff please assist.' },
    { id: 2, sender: 'HQ Operations', time: '1 hour ago', message: 'All shift handovers must be completed in the workspace lounge. Keep up the great work!' },
  ]);
  const [newReport, setNewReport] = useState('');

  useEffect(() => {
    api.get('/stadiums')
      .then(data => {
        setStadiums(data);
        if (data.length > 0) setSelectedStadiumId(data[0].id);
      })
      .catch(err => console.error(err));
  }, []);

  const handleCheckIn = () => {
    if (!checkedIn) {
      setCheckedIn(true);
      setCheckInTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } else {
      setCheckedIn(false);
      setCheckInTime(null);
    }
  };

  const toggleTask = (taskId) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t));
  };

  const handleSendReport = (e) => {
    e.preventDefault();
    if (!newReport.trim()) return;

    setBroadcasts(prev => [
      {
        id: Date.now(),
        sender: 'You (Volunteer)',
        time: 'Just now',
        message: newReport.trim(),
      },
      ...prev
    ]);
    setNewReport('');
  };

  const activeStadium = stadiums.find(s => s.id === selectedStadiumId);

  return (
    <div className="volunteer-page animate-fade-in">
      <div className="volunteer-header-actions">
        <div className="stadium-selector-wrapper">
          <label htmlFor="stadium-select" className="label">Current Venue Assignment:</label>
          <select
            id="stadium-select"
            className="input"
            value={selectedStadiumId || ''}
            onChange={e => setSelectedStadiumId(Number(e.target.value))}
            aria-label="Select assignment stadium"
          >
            {stadiums.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <button
          className={`btn ${checkedIn ? 'btn-danger' : 'btn-primary'}`}
          onClick={handleCheckIn}
        >
          {checkedIn ? '🔴 Check Out of Shift' : '🟢 Check In to Shift'}
        </button>
      </div>

      <div className="volunteer-grid">
        {/* Shift Details */}
        <div className="card shift-details-card">
          <h3 className="card-title">⏰ Shift Information</h3>
          <div className="shift-info-grid">
            <div className="shift-info-item">
              <span className="info-label">Assigned Venue</span>
              <span className="info-value">{activeStadium?.name || 'MetLife Stadium'}</span>
            </div>
            <div className="shift-info-item">
              <span className="info-label">Shift Duration</span>
              <span className="info-value">13:00 - 21:00 (Local Time)</span>
            </div>
            <div className="shift-info-item">
              <span className="info-label">Role / Section</span>
              <span className="info-value">Spectator Services & Support</span>
            </div>
            <div className="shift-info-item">
              <span className="info-label">Shift Status</span>
              <span className={`badge ${checkedIn ? 'badge-success' : 'badge-neutral'}`}>
                {checkedIn ? `Active (In at ${checkInTime})` : 'Not Checked In'}
              </span>
            </div>
          </div>
        </div>

        {/* Tasks List */}
        <div className="card volunteer-tasks-card">
          <div className="card-header-flex">
            <h3 className="card-title">📋 Task Checklist</h3>
            <span className="badge badge-info">{tasks.filter(t => t.status === 'completed').length} / {tasks.length} Done</span>
          </div>
          <ul className="task-list">
            {tasks.map(task => (
              <li key={task.id} className={`task-item ${task.status === 'completed' ? 'completed' : ''}`}>
                <label className="task-checkbox-label">
                  <input
                    type="checkbox"
                    checked={task.status === 'completed'}
                    onChange={() => toggleTask(task.id)}
                    disabled={!checkedIn}
                  />
                  <div className="task-text-container">
                    <span className="task-title">{task.title}</span>
                    <span className="task-zone-badge">{task.zone}</span>
                  </div>
                </label>
              </li>
            ))}
          </ul>
          {!checkedIn && (
            <p className="status-notice">⚠️ You must check in to update task progress.</p>
          )}
        </div>

        {/* Communication Board */}
        <div className="card volunteer-comms-card" style={{ gridColumn: '1 / -1' }}>
          <h3 className="card-title">📢 Crew Communication Board</h3>
          <div className="broadcasts-container">
            {broadcasts.map(b => (
              <div key={b.id} className="broadcast-item">
                <div className="broadcast-header">
                  <span className="broadcast-sender">{b.sender}</span>
                  <span className="broadcast-time">{b.time}</span>
                </div>
                <p className="broadcast-message">{b.message}</p>
              </div>
            ))}
          </div>

          <form className="report-form" onSubmit={handleSendReport}>
            <input
              type="text"
              className="input report-input"
              value={newReport}
              onChange={e => setNewReport(e.target.value)}
              placeholder={checkedIn ? "Broadcast update to crew..." : "You must check in to post updates..."}
              disabled={!checkedIn}
              aria-label="New volunteer report"
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!checkedIn || !newReport.trim()}
            >
              Post
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
