import { describe, test, expect, beforeEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';

function TestComponent() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-val">{theme}</span>
      <button onClick={toggleTheme} data-testid="theme-btn">Toggle</button>
    </div>
  );
}

describe('ThemeContext & ThemeProvider', () => {
  beforeEach(() => {
    localStorage.clear();
    // Mock system prefers-color-scheme to dark by default
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query.includes('dark'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  test('defaults to dark theme when no localStorage is set and system is dark', () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-val').textContent).toBe('dark');
  });

  test('toggles the theme between dark and light', () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    const btn = screen.getByTestId('theme-btn');
    const val = screen.getByTestId('theme-val');

    expect(val.textContent).toBe('dark');

    act(() => {
      btn.click();
    });
    expect(val.textContent).toBe('light');

    act(() => {
      btn.click();
    });
    expect(val.textContent).toBe('dark');
  });

  test('loads initial theme from localStorage if available', () => {
    localStorage.setItem('fifa2026-theme', 'light');

    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-val').textContent).toBe('light');
  });
});
