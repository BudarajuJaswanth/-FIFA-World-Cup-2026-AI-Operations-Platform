import React from 'react';

export default function Logo({ size = 32, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`fifa-logo ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="logoGlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--fifa-green-accent, #10b981)" />
          <stop offset="50%" stopColor="var(--fifa-blue, #3b82f6)" />
          <stop offset="100%" stopColor="var(--fifa-gold, #fbbf24)" />
        </linearGradient>
        <filter id="logoShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="var(--fifa-blue)" floodOpacity="0.25" />
        </filter>
      </defs>

      {/* Outer Stadium Shield Outline */}
      <path
        d="M50 5 C75 5, 90 20, 90 45 C90 75, 50 95, 50 95 C50 95, 10 75, 10 45 C10 20, 25 5, 50 5 Z"
        stroke="url(#logoGlow)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#logoShadow)"
        fill="var(--bg-secondary)"
      />

      {/* Stadium Inner Rings (Lanes) */}
      <path
        d="M50 15 C68 15, 78 26, 78 45 C78 66, 50 82, 50 82 C50 82, 22 66, 22 45 C22 26, 32 15, 50 15 Z"
        stroke="var(--text-muted)"
        strokeWidth="1"
        strokeDasharray="4 3"
        opacity="0.5"
      />

      {/* AI Network Football Structure */}
      <g className="football-network">
        {/* Core nodes of the football shapes */}
        <circle cx="50" cy="45" r="8" stroke="url(#logoGlow)" strokeWidth="2" fill="var(--bg-elevated)" />
        
        {/* Surrounding Nodes */}
        <circle cx="50" cy="25" r="4" fill="var(--fifa-gold)" />
        <circle cx="30" cy="38" r="4" fill="var(--fifa-blue)" />
        <circle cx="70" cy="38" r="4" fill="var(--fifa-green-accent)" />
        <circle cx="38" cy="60" r="4" fill="var(--fifa-green-accent)" />
        <circle cx="62" cy="60" r="4" fill="var(--fifa-blue)" />
        <circle cx="50" cy="68" r="4" fill="var(--fifa-gold)" />

        {/* Neural Network Connections */}
        <line x1="50" y1="25" x2="50" y2="37" stroke="var(--text-secondary)" strokeWidth="1.5" opacity="0.6" />
        <line x1="50" y1="45" x2="30" y2="38" stroke="var(--text-secondary)" strokeWidth="1.5" opacity="0.6" />
        <line x1="50" y1="45" x2="70" y2="38" stroke="var(--text-secondary)" strokeWidth="1.5" opacity="0.6" />
        <line x1="50" y1="45" x2="38" y2="60" stroke="var(--text-secondary)" strokeWidth="1.5" opacity="0.6" />
        <line x1="50" y1="45" x2="62" y2="60" stroke="var(--text-secondary)" strokeWidth="1.5" opacity="0.6" />
        
        <line x1="30" y1="38" x2="50" y2="25" stroke="var(--text-muted)" strokeWidth="1" strokeDasharray="2 2" />
        <line x1="70" y1="38" x2="50" y2="25" stroke="var(--text-muted)" strokeWidth="1" strokeDasharray="2 2" />
        <line x1="30" y1="38" x2="38" y2="60" stroke="var(--text-muted)" strokeWidth="1" strokeDasharray="2 2" />
        <line x1="70" y1="38" x2="62" y2="60" stroke="var(--text-muted)" strokeWidth="1" strokeDasharray="2 2" />
        <line x1="38" y1="60" x2="50" y2="68" stroke="var(--text-muted)" strokeWidth="1" strokeDasharray="2 2" />
        <line x1="62" y1="60" x2="50" y2="68" stroke="var(--text-muted)" strokeWidth="1" strokeDasharray="2 2" />
        
        {/* Subtle Pitch Center Circle */}
        <ellipse cx="50" cy="45" rx="18" ry="10" stroke="var(--fifa-green-accent)" strokeWidth="1" fill="none" opacity="0.3" />
      </g>
    </svg>
  );
}
