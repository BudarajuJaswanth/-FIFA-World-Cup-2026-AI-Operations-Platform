import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import Header from '../components/Header';
import { ThemeProvider } from '../contexts/ThemeContext';
import { AuthProvider } from '../contexts/AuthContext';

// Mock contexts and router
const mockNavigate = vi.fn();
vi.mock('react-router-dom', () => ({
  useLocation: () => ({ pathname: '/' }),
  useNavigate: () => mockNavigate,
}));

const mockUseTheme = {
  theme: 'dark',
  toggleTheme: vi.fn(),
};
vi.mock('../contexts/ThemeContext', () => ({
  useTheme: () => mockUseTheme,
  ThemeProvider: ({ children }) => <div>{children}</div>,
}));

const mockUseAuth = {
  user: { name: 'Jaswanth', role: 'fan' },
  setRole: vi.fn(),
  logout: vi.fn(),
};
vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth,
  AuthProvider: ({ children }) => <div>{children}</div>,
}));

const mockUseStadium = {
  stadiums: [
    { id: 1, name: 'MetLife Stadium', city: 'New York', country: 'United States' },
    { id: 2, name: 'SoFi Stadium', city: 'Los Angeles', country: 'United States' }
  ],
  selectedStadiumId: 1,
  selectedStadium: { id: 1, name: 'MetLife Stadium', city: 'New York', country: 'United States' },
  setSelectedStadiumId: vi.fn(),
  loading: false,
};
vi.mock('../contexts/StadiumContext', () => ({
  useStadium: () => mockUseStadium,
  StadiumProvider: ({ children }) => <div>{children}</div>,
}));

describe('Header Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders header titles correctly in Fan mode', () => {
    render(<Header />);
    expect(screen.getByText('Fan Companion Hub')).toBeDefined();
    expect(screen.getByText('⚽ Fan Experience Portal')).toBeDefined();
    expect(screen.getByText('Level 4 Fan (2,450 XP)')).toBeDefined();
    expect(screen.getByText('Jaswanth')).toBeDefined();
  });

  test('role switches correctly when clicked', () => {
    render(<Header />);
    const opsBtn = screen.getByText('Ops 📊');
    
    act(() => {
      opsBtn.click();
    });
    
    expect(mockUseAuth.setRole).toHaveBeenCalledWith('organizer');
  });

  test('trigger logout handler', () => {
    render(<Header />);
    const logoutBtn = screen.getByText('Logout 🚪');
    
    act(() => {
      logoutBtn.click();
    });
    
    expect(mockUseAuth.logout).toHaveBeenCalledTimes(1);
  });
});
