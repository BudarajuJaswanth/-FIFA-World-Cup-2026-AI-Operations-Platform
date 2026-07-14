import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Logo from '../components/Logo';

describe('Logo Component', () => {
  test('renders SVG with default properties', () => {
    const { container } = render(<Logo />);
    const svgEl = container.querySelector('svg');
    expect(svgEl).toBeDefined();
    expect(svgEl.getAttribute('width')).toBe('32');
    expect(svgEl.getAttribute('height')).toBe('32');
    expect(svgEl.classList.contains('fifa-logo')).toBe(true);
  });

  test('applies custom size and class names', () => {
    const { container } = render(<Logo size={64} className="custom-animation-class" />);
    const svgEl = container.querySelector('svg');
    expect(svgEl.getAttribute('width')).toBe('64');
    expect(svgEl.getAttribute('height')).toBe('64');
    expect(svgEl.classList.contains('custom-animation-class')).toBe(true);
  });
});
