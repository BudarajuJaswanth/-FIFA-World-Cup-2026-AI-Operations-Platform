import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import NotificationToast from '../components/NotificationToast';

const mockUseNotifications = {
  toasts: [],
  removeToast: vi.fn(),
};
vi.mock('../contexts/NotificationContext', () => ({
  useNotifications: () => mockUseNotifications,
}));

describe('NotificationToast Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('returns null when there are no toasts', () => {
    mockUseNotifications.toasts = [];
    const { container } = render(<NotificationToast />);
    expect(container.firstChild).toBeNull();
  });

  test('renders toasts with correct icons and messages', () => {
    mockUseNotifications.toasts = [
      { id: '1', message: 'Task Completed Successfully', type: 'success' },
      { id: '2', message: 'System warning alert', type: 'warning' },
    ];

    render(<NotificationToast />);

    expect(screen.getByText('Task Completed Successfully')).toBeDefined();
    expect(screen.getByText('System warning alert')).toBeDefined();
    expect(screen.getByText('✅')).toBeDefined();
    expect(screen.getByText('⚠️')).toBeDefined();
  });

  test('dismisses toast on close button click', () => {
    mockUseNotifications.toasts = [
      { id: '101', message: 'Press close to remove', type: 'info' }
    ];

    render(<NotificationToast />);

    const closeBtn = screen.getByLabelText('Close notification');
    act(() => {
      closeBtn.click();
    });

    expect(mockUseNotifications.removeToast).toHaveBeenCalledWith('101');
  });
});
