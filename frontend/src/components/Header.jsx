import { useLocation } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useStadium } from '../contexts/StadiumContext';
import Logo from './Logo';
import './Header.css';

const FAN_TITLES = {
  '/': 'Fan Companion Hub',
  '/chat': 'AI Fan Companion',
  '/stadiums': 'Smart Seating Map',
  '/transport': 'My Journey Planner',
  '/gamification': 'My Fan Passport',
};

const OPS_TITLES = {
  '/': 'Operations Control Center',
  '/chat': 'AI Operations Copilot',
  '/stadiums': 'Venue Seating Monitor',
  '/crowd': 'Live Crowd Monitor',
  '/transport': 'Transport Control',
  '/volunteers': 'Volunteer Management',
  '/incidents': 'Incident Command Center',
  '/analytics': 'Predictive Analytics',
};

export default function Header() {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user, setRole, logout } = useAuth();
  const { stadiums, selectedStadiumId, setSelectedStadiumId } = useStadium();

  const isOps = user?.role === 'organizer';
  const title = isOps ? (OPS_TITLES[pathname] || 'Operations Platform') : (FAN_TITLES[pathname] || 'Fan Companion');

  const handleRoleToggle = () => {
    setRole(isOps ? 'fan' : 'organizer');
  };

  return (
    <header className="header" role="banner">
      <div className="header-left">
        <Logo size={36} className="header-logo-icon" />
        <div>
          <h1 className="header-title">{title}</h1>
          <span className="header-status-indicator">
            {isOps ? '🚨 Live Operations Room' : '⚽ Fan Experience Portal'}
          </span>
        </div>
      </div>

      <div className="header-right">
        {/* Fan XP Level Badge */}
        {!isOps && (
          <div className="header-xp-badge" title="Earn XP by scanning QR codes, playing trivia, and predicting matches!">
            <span className="xp-star">⭐</span>
            <span className="xp-text">Level 4 Fan (2,450 XP)</span>
          </div>
        )}

        {/* Stadium Selector Dropdown */}
        <div className="stadium-selector-container">
          <label htmlFor="header-stadium-select" className="sr-only">Select Venue</label>
          <select
            id="header-stadium-select"
            className="stadium-select"
            value={selectedStadiumId || ''}
            onChange={(e) => setSelectedStadiumId(Number(e.target.value))}
            aria-label="Select active host venue"
          >
            {stadiums.length === 0 ? (
              <option value="">Loading venues...</option>
            ) : (
              stadiums.map((s) => (
                <option key={s.id} value={s.id}>
                  🏟️ {s.name}
                </option>
              ))
            )}
          </select>
        </div>

        {/* Role Toggle Switch */}
        <div className="role-switch-container">
          <button
            className={`role-switch-btn ${!isOps ? 'active' : ''}`}
            onClick={() => setRole('fan')}
            aria-label="Switch to Fan Mode"
          >
            Fan ⚽
          </button>
          <button
            className={`role-switch-btn ${isOps ? 'active' : ''}`}
            onClick={() => setRole('organizer')}
            aria-label="Switch to Organizer Operations Mode"
          >
            Ops 📊
          </button>
        </div>

        {/* Theme Toggler */}
        <button
          className="btn btn-ghost header-theme-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {/* User Profile & Logout */}
        <div className="header-user">
          <div className="header-avatar" aria-hidden="true">
            {isOps ? '👮' : '🧑‍💻'}
          </div>
          <div className="header-user-info">
            <span className="header-user-name">{user?.name || 'User'}</span>
            <button className="btn-logout" onClick={logout} title="Log Out / Return to Landing Page">
              Logout 🚪
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
