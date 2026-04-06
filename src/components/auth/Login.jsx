import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

export default function Login({ showToast }) {
  const { dispatch } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleLogin() {
    if (!email.trim()) { showToast('Please enter your email'); return; }
    if (!password) { showToast('Please enter your password'); return; }
    dispatch({ type: 'LOGIN', payload: { email } });
  }

  return (
    <div className="auth-wrap fade-in">
      <div style={{ textAlign: 'center' }}>
        <div className="auth-logo">⚡ FitTrack</div>
        <div className="auth-tagline">Your personal calorie & weight coach</div>
      </div>

      <div className="auth-card">
        <div className="auth-card-title">Welcome back</div>
        <div className="auth-card-sub">Sign in to continue your journey</div>

        <div className="auth-field">
          <label className="field-label">Email</label>
          <input
            className="input-field"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
        </div>
        <div className="auth-field">
          <label className="field-label">Password</label>
          <input
            className="input-field"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
        </div>

        <button className="btn btn-primary" onClick={handleLogin}>
          Sign In →
        </button>

        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <span
            className="auth-link"
            style={{ cursor: 'pointer', color: 'var(--text2)' }}
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'forgot' })}
          >
            <span style={{ color: 'var(--accent)' }}>Forgot password?</span>
          </span>
        </div>
      </div>

      <div className="auth-link">
        Don't have an account?{' '}
        <span onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'signup' })}>
          Create one
        </span>
      </div>
    </div>
  );
}
