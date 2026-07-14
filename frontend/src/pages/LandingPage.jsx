import React, { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Logo from '../components/Logo';
import './LandingPage.css';

export default function LandingPage() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const { login } = useAuth();
  const [activeFaq, setActiveFaq] = useState(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0, targetX: 0, targetY: 0 });

  // Handle simulated login
  const handleLaunch = (role) => {
    // Generate a mock token
    const mockUser = {
      id: 1,
      username: 'fan_explorer_2026',
      name: role === 'fan' ? 'Alex Morgan' : 'Operations Manager',
      role: role,
    };
    login({
      access_token: 'mock-jwt-token-2026',
      user: mockUser,
    });
    localStorage.setItem('fifa2026-role', role);
    navigate('/');
  };

  // Canvas Animation Logic (Rotating 3D-like Stadium & Football + Moving Lights)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    // Track mouse move for parallax/interaction
    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left - width / 2;
      const y = e.clientY - rect.top - height / 2;
      setMouse((prev) => ({ ...prev, targetX: x, targetY: y }));
    };
    containerRef.current?.addEventListener('mousemove', handleMouseMove);

    // 3D math & state
    let angleX = 0.3; // pitch angle
    let angleY = 0;   // rotation angle
    let ballX = 0;
    let ballY = -50;
    let ballZ = 0;
    let ballVelocityY = 0.5;
    let particles = [];

    // Initialize grass particles
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.5 + 0.1,
        opacity: Math.random() * 0.5 + 0.2,
      });
    }

    const drawStadium = (cx, cy, scale, rotation) => {
      ctx.save();
      ctx.translate(cx, cy);

      // Draw Stadium outline ring 3 (Outer Rim)
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.2)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, scale * 1.8, scale * 1.0, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Draw Stadium seating ring 2 (Mid tier)
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
      ctx.beginPath();
      ctx.ellipse(0, 0, scale * 1.5, scale * 0.8, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Draw Pitch Outline (Inner Rim)
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#10b981';
      ctx.beginPath();
      ctx.ellipse(0, 0, scale * 1.1, scale * 0.6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset shadow

      // Seating partition grid lines (radiating outwards)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 16; i++) {
        const rad = (i * Math.PI) / 8 + rotation;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        ctx.beginPath();
        ctx.moveTo(cos * scale * 1.1, sin * scale * 0.6);
        ctx.lineTo(cos * scale * 1.8, sin * scale * 1.0);
        ctx.stroke();
      }

      // Draw central field markings
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      ctx.ellipse(0, 0, scale * 0.3, scale * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-scale * 1.1, 0);
      ctx.lineTo(scale * 1.1, 0);
      ctx.stroke();

      ctx.restore();
    };

    const drawLaserLights = (cx, cy, scale, frame) => {
      ctx.save();
      ctx.translate(cx, cy);

      const lights = [
        { x: -scale * 1.6, y: -scale * 0.7, color: 'rgba(59, 130, 246, 0.25)', angleOffset: 0 },
        { x: scale * 1.6, y: -scale * 0.7, color: 'rgba(251, 191, 36, 0.25)', angleOffset: Math.PI / 2 },
        { x: -scale * 1.6, y: scale * 0.7, color: 'rgba(16, 185, 129, 0.25)', angleOffset: Math.PI },
        { x: scale * 1.6, y: scale * 0.7, color: 'rgba(59, 130, 246, 0.25)', angleOffset: (3 * Math.PI) / 2 },
      ];

      lights.forEach((light) => {
        const sweepAngle = Math.sin(frame * 0.015 + light.angleOffset) * 0.4;
        const targetX = light.x + Math.sin(sweepAngle) * 300;
        const targetY = -height / 2;

        ctx.strokeStyle = light.color;
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(light.x, light.y);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();

        // Beam center core
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(light.x, light.y);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();
      });

      ctx.restore();
    };

    const drawFootball3D = (bx, by, size, rotationX, rotationY) => {
      ctx.save();
      ctx.translate(bx, by);

      // Glow behind ball
      const radialGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 1.5);
      radialGlow.addColorStop(0, 'rgba(59, 130, 246, 0.25)');
      radialGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = radialGlow;
      ctx.beginPath();
      ctx.arc(0, 0, size * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Shadow overlay
      ctx.shadowBlur = 20;
      ctx.shadowColor = 'rgba(16, 185, 129, 0.4)';

      // Draw ball body
      ctx.fillStyle = 'var(--bg-elevated)';
      ctx.strokeStyle = 'var(--text-secondary)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0; // reset

      // Draw simulated 3D stitching seams
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1.5;

      // Draw curved latitude/longitude lines that rotate
      for (let i = -2; i <= 2; i++) {
        const offset = (i * size) / 3;
        const curAngle = rotationY + (i * Math.PI) / 6;

        ctx.strokeStyle = 'var(--border-secondary)';
        ctx.beginPath();
        ctx.ellipse(0, 0, size, Math.abs(Math.sin(curAngle) * size), rotationX, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(0, 0, Math.abs(Math.sin(curAngle) * size), size, rotationX, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Dynamic Pentagon nodes
      ctx.fillStyle = 'var(--fifa-green-accent)';
      const nodeAngles = [0, 72, 144, 216, 288];
      nodeAngles.forEach((ang) => {
        const rad = ((ang + rotationY * 45) * Math.PI) / 180;
        const nx = Math.cos(rad) * size * 0.55;
        const ny = Math.sin(rad) * size * 0.55;

        ctx.beginPath();
        ctx.arc(nx, ny, size * 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Highlight/Shading overlays (semi-transparent gradients)
      const gradientShade = ctx.createRadialGradient(-size / 3, -size / 3, 5, 0, 0, size);
      gradientShade.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
      gradientShade.addColorStop(0.7, 'rgba(0, 0, 0, 0.2)');
      gradientShade.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
      ctx.fillStyle = gradientShade;
      ctx.beginPath();
      ctx.arc(0, 0, size, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    let frame = 0;
    const loop = () => {
      frame++;
      ctx.fillStyle = '#080c14'; // Dark theme space color
      ctx.fillRect(0, 0, width, height);

      // Smooth mouse coordinates interpolation
      setMouse((prev) => {
        const dx = prev.targetX - prev.x;
        const dy = prev.targetY - prev.y;
        return {
          ...prev,
          x: prev.x + dx * 0.08,
          y: prev.y + dy * 0.08,
        };
      });

      // Render grass particles
      particles.forEach((p) => {
        p.y -= p.speed;
        if (p.y < 0) {
          p.y = height;
          p.x = Math.random() * width;
        }
        ctx.fillStyle = `rgba(16, 185, 129, ${p.opacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      const centerX = width / 2;
      const centerY = height / 2 + 60;
      const stadiumScale = Math.min(width * 0.22, 170);

      // Rotate stadium slowly, tilt on mouse y, rotate slightly on mouse x
      const stadiumRotation = frame * 0.003 + mouse.x * 0.0005;
      drawStadium(centerX, centerY, stadiumScale, stadiumRotation);
      drawLaserLights(centerX, centerY, stadiumScale, frame);

      // Animate 3D Football bouncing and drifting
      ballVelocityY += 0.05; // gravity
      ballY += ballVelocityY;

      // Bounce on pitch plane
      const pitchPlaneY = centerY - 10;
      if (ballY > pitchPlaneY - 30) {
        ballY = pitchPlaneY - 30;
        ballVelocityY = -2.8; // bounce energy
      }

      // Move football toward mouse position slightly
      const targetBallX = centerX + mouse.x * 0.4;
      ballX += (targetBallX - ballX) * 0.05;

      const ballSize = stadiumScale * 0.22;
      const ballRotationX = frame * 0.005;
      const ballRotationY = frame * 0.01;
      drawFootball3D(ballX, ballY, ballSize, ballRotationX, ballRotationY);

      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [mouse.targetX, mouse.targetY]);

  // Faq sample questions
  const faqs = [
    {
      q: 'What is the FIFA 2026 Companion Platform?',
      a: 'It is a smart stadium ecosystem and operations platform for the 2026 World Cup, offering customized itineraries, crowd metrics, food suggestions, wheelchair routes, and operations reporting.',
    },
    {
      q: 'How does the Live Queue Predictor work?',
      a: 'Using aggregate anonymous sensor feedback and stadium exit gates, our AI models predict wait times for food stalls and restrooms so fans can skip queues.',
    },
    {
      q: 'Is there accessibility support built in?',
      a: 'Yes, the app supports WCAG accessibility compliance, screen reader capabilities, keyboard navigation, and a specialized accessibility navigation route highlights map.',
    },
    {
      q: 'Can volunteers communicate or report incidents?',
      a: 'Absolutely. Toggling into Operations/Volunteer mode reveals shift timelines, crowd densities, task boards, and emergency logs.',
    },
  ];

  return (
    <div className="landing-container" ref={containerRef}>
      {/* Dynamic Background Grid */}
      <div className="bg-grid-overlay" />

      {/* Header */}
      <header className="landing-header">
        <div className="landing-brand">
          <Logo size={42} />
          <div className="landing-brand-text">
            <span className="landing-title gradient-text">FIFA 2026</span>
            <span className="landing-subtitle">SMART ECOSYSTEM</span>
          </div>
        </div>
        <div className="landing-header-actions">
          <button className="btn btn-secondary" onClick={() => handleLaunch('fan')}>
            Fan Companion
          </button>
          <button className="btn btn-primary" onClick={() => handleLaunch('organizer')}>
            Operations Room
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero-section">
        <div className="canvas-wrapper">
          <canvas ref={canvasRef} className="hero-canvas" />
        </div>

        <div className="hero-content-overlay animate-fade-in-up">
          <div className="badge badge-success mb-4 animate-pulse">🏟️ WORLD CUP 2026 OFFICIAL COMPANION</div>
          <h1 className="hero-main-title">
            The Smartest Way To Experience <span className="gradient-text">World Cup 2026</span>
          </h1>
          <p className="hero-desc">
            Navigate host stadiums, avoid queues with AI predictions, sync ticket details, participate in predictions, and coordinate operations. Feel the energy of FIFA in real-time.
          </p>

          <div className="hero-cta-group">
            <button className="btn btn-primary btn-lg btn-glow" onClick={() => handleLaunch('fan')}>
              Enter Fan Portal ⚽
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => handleLaunch('organizer')}>
              Operations Dashboard 📊
            </button>
          </div>
        </div>
      </section>

      {/* Feature Cards Showcase */}
      <section className="landing-features-section content-max-width">
        <div className="section-header">
          <span className="badge badge-info">INNOVATIVE SUITE</span>
          <h2>Platform Features at a Glance</h2>
          <p>Cutting edge modules developed for fans, stadium staff, and managers.</p>
        </div>

        <div className="features-grid stagger-children">
          <div className="card feature-card-premium">
            <div className="feature-icon">💬</div>
            <h3>Intelligent Chat Assistant</h3>
            <p>A smart virtual copilot that streams queue times, directions, translation sheets, and itinerary guides.</p>
          </div>

          <div className="card feature-card-premium">
            <div className="feature-icon">🗺️</div>
            <h3>Seating & Path Map</h3>
            <p>Locate food vendors, restrooms, medical rooms, and ATM. Plots the absolute shortest wheelchair and general path.</p>
          </div>

          <div className="card feature-card-premium">
            <div className="feature-icon">📈</div>
            <h3>Operations Dashboard</h3>
            <p>Empowers organizers with live crowd densities, exit times, energy efficiency tracking, and volunteer shift sheets.</p>
          </div>

          <div className="card feature-card-premium">
            <div className="feature-icon">🏆</div>
            <h3>Gamified Passport</h3>
            <p>Earn XP by checking into stadium gates, completing daily quizzes, and making match result predictions.</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="landing-testimonials content-max-width">
        <div className="section-header">
          <span className="badge badge-neutral">FAN REVIEWS</span>
          <h2>Loved by Millions Worldwide</h2>
        </div>
        <div className="testimonials-grid">
          <div className="card testimonial-card">
            <p>"The food queue predictor was a game changer! It guided me to Section 104 where wait time was under 2 minutes."</p>
            <div className="test-user">
              <span className="user-icon">🇺🇸</span>
              <div>
                <strong>Jordan K.</strong>
                <span>New York Fan</span>
              </div>
            </div>
          </div>
          <div className="card testimonial-card">
            <p>"I was volunteering in Toronto, and this dashboard managed our shift assignments, reported minor incidents, and let us coordinate routes."</p>
            <div className="test-user">
              <span className="user-icon">🇨🇦</span>
              <div>
                <strong>Sophie L.</strong>
                <span>Host Volunteer</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="landing-faq-section content-max-width">
        <div className="section-header">
          <h2>Frequently Asked Questions</h2>
        </div>
        <div className="faq-list">
          {faqs.map((faq, idx) => (
            <div key={idx} className={`faq-item card ${activeFaq === idx ? 'open' : ''}`}>
              <button className="faq-question" onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}>
                <span>{faq.q}</span>
                <span className="faq-toggle-icon">{activeFaq === idx ? '−' : '+'}</span>
              </button>
              {activeFaq === idx && (
                <div className="faq-answer animate-fade-in">
                  <p>{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="content-max-width footer-grid">
          <div className="footer-brand">
            <Logo size={32} />
            <strong>FIFA 2026</strong>
          </div>
          <p>© 2026 FIFA World Cup. Developed in collaboration with Google DeepMind. For simulation purposes only.</p>
        </div>
      </footer>
    </div>
  );
}
