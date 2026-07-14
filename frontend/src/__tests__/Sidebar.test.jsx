import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import Sidebar from '../components/Sidebar';
import { AuthProvider } from '../contexts/AuthContext';

// Mock router and auth
vi.mock('react-router-dom', () => ({
  NavLink: ({ children, to, className }) => {
    const classStr = typeof className === 'function' ? className({ isActive: to === '/' }) : className;
    return <a href={to} className={classStr}>{children}</a>;
  },
  useLocation: () => ({ pathname: '/' }),
}));

const mockUseAuth = {
  user: { name: 'Jaswanth', role: 'fan' },
};
vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth,
  AuthProvider: ({ children }) => <div>{children}</div>,
}));

describe('Sidebar Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders fan navigation items correctly in Fan Mode', () => {
    mockUseAuth.user = { name: 'Jaswanth', role: 'fan' };
    render(<Sidebar />);
    
    expect(screen.getByText('FIFA 2026')).toBeDefined();
    expect(screen.getByText('Smart Companion')).toBeDefined();
    expect(screen.getByText('Fan Hub')).toBeDefined();
    expect(screen.getByText('AI Fan Companion')).toBeDefined();
    expect(screen.getByText('Journey Planner')).toBeDefined();
    expect(screen.getByText('Companion Active')).toBeDefined();
  });

  test('renders operations navigation items correctly in Ops Mode', () => {
    mockUseAuth.user = { name: 'Jaswanth', role: 'organizer' };
    render(<Sidebar />);
    
    expect(screen.getByText('AI Operations')).toBeDefined();
    expect(screen.getByText('Operations Hub')).toBeDefined();
    expect(screen.getByText('Crowd Monitor')).toBeDefined();
    expect(screen.getByText('Incidents')).toBeDefined();
    expect(screen.getByText('Operational Center')).toBeDefined();
  });
});
