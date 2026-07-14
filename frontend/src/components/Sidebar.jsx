import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Logo from './Logo';
import './Sidebar.css';

const FAN_NAV = [
  { path: '/', icon: '🏠', label: 'Fan Hub' },
  { path: '/chat', icon: '💬', label: 'AI Fan Companion' },
  { path: '/stadiums', icon: '🏟️', label: 'Smart Stadium' },
  { path: '/transport', icon: '🚆', label: 'Journey Planner' },
  { path: '/gamification', icon: '🏆', label: 'Fan Passport' },
];

const OPS_NAV = [
  { path: '/', icon: '📊', label: 'Operations Hub' },
  { path: '/chat', icon: '💬', label: 'Operations AI' },
  { path: '/stadiums', icon: '🏟️', label: 'Venues Control' },
  { path: '/crowd', icon: '👥', label: 'Crowd Monitor' },
  { path: '/transport', icon: '🚆', label: 'Transit Hub' },
  { path: '/volunteers', icon: '🤝', label: 'Volunteers' },
  { path: '/incidents', icon: '🚨', label: 'Incidents' },
  { path: '/analytics', icon: '📈', label: 'Analytics' },
];

export default function Sidebar() {
  const location = useLocation();
  const { user } = useAuth();

  const isOps = user?.role === 'organizer';
  const navItems = isOps ? OPS_NAV : FAN_NAV;

  return (
    <aside className="sidebar" role="navigation" aria-label="Main navigation">
      <div className="sidebar-brand">
        <Logo size={36} className="sidebar-logo-anim" />
        <div className="sidebar-brand-text">
          <span className="sidebar-title gradient-text">FIFA 2026</span>
          <span className="sidebar-subtitle">{isOps ? 'AI Operations' : 'Smart Companion'}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            end={item.path === '/'}
            aria-current={location.pathname === item.path ? 'page' : undefined}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-status">
          <span className="status-dot"></span>
          <span className="status-text">{isOps ? 'Operational Center' : 'Companion Active'}</span>
        </div>
      </div>
    </aside>
  );
}
