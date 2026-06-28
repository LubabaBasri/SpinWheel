import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Landing.css';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing">
      <div className="noise" />

      <nav className="land-nav">
        <div className="land-logo">Split<span>Easy</span></div>
        <button className="btn btn-primary" onClick={() => navigate('/app')}>
          Launch App →
        </button>
      </nav>

      <section className="hero">
        <div className="hero-badge">✨ No more awkward bill moments</div>
        <h1 className="hero-title">
          Split Bills.<br />
          <span className="hero-highlight">Spin the Wheel.</span><br />
          Zero Drama.
        </h1>
        <p className="hero-sub">
          Add your squad, pick a place, list every item — then let the wheel of fate
          decide who covers the whole bill. Fair? Maybe not. Fun? Absolutely.
        </p>
        <div className="hero-btns">
          <button className="btn btn-primary hero-cta" onClick={() => navigate('/app')}>
            Start Splitting 🎡
          </button>
          <a href="#how" className="btn btn-ghost">See How it Works</a>
        </div>
        <div className="hero-wheel-preview">
          <div className="wheel-demo">
            {['Ali', 'Zara', 'Usman'].map((name, i) => (
              <div key={name} className={`wheel-seg seg-${i}`}>
                <span>{name}</span>
              </div>
            ))}
            <div className="wheel-center">🎡</div>
          </div>
          <div className="wheel-result-demo">🎉 Ali pays Rs. 1,250!</div>
        </div>
      </section>

      <section id="how" className="how">
        <h2 className="section-title">How It Works</h2>
        <div className="steps-grid">
          {[
            { icon: '👥', step: '01', title: 'Add 3 Friends', desc: 'Add your crew — at least 3 friends who are dining out with you.' },
            { icon: '📍', step: '02', title: 'Pick a Place', desc: 'Name the restaurant or café you are visiting.' },
            { icon: '🛒', step: '03', title: 'List the Items', desc: 'Add every item ordered with its price. The total is auto-calculated.' },
            { icon: '🎡', step: '04', title: 'Spin & Pay!', desc: 'The wheel picks one unlucky friend who pays the whole bill!' },
          ].map(({ icon, step, title, desc }) => (
            <div className="step-card" key={step}>
              <div className="step-num">{step}</div>
              <div className="step-icon">{icon}</div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="features">
        <h2 className="section-title">Full CRUD. Real Database.</h2>
        <div className="features-grid">
          {[
            { op: 'CREATE', color: '#22c55e', desc: 'Add friends, places, items & spin results' },
            { op: 'READ', color: '#3b82f6', desc: 'View everything live from PostgreSQL' },
            { op: 'UPDATE', color: '#f97316', desc: 'Edit names, prices, dates anytime' },
            { op: 'DELETE', color: '#ef4444', desc: 'Remove anything you no longer need' },
          ].map(({ op, color, desc }) => (
            <div className="feature-card" key={op} style={{ '--fc': color }}>
              <div className="feature-op">{op}</div>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="land-cta">
        <h2>Ready to find out who pays? 😈</h2>
        <button className="btn btn-primary hero-cta" onClick={() => navigate('/app')}>
          Open the App →
        </button>
      </section>

      <footer className="land-footer">
        Built with PERN Stack · PostgreSQL · Express · React · Node.js
      </footer>
    </div>
  );
}
