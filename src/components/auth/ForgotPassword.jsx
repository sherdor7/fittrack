import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

export default function ForgotPassword({ showToast }) {
  const { dispatch } = useApp();
  const [email, setEmail] = useState('');

  function handleReset() {
    if (!email.trim()) { showToast('Please enter your email'); return; }
    showToast('Reset link sent! Check your email ✓');
    setTimeout(() => dispatch({ type: 'SET_SCREEN', payload: 'login' }), 1800);
  }

  return (
    <div className="auth-wrap fade-in">
      <div style={{ textAlign: 'center' }}>
        <div className="auth-logo">⚡ FitTrack</div>
      </div>

      <div className="auth-card">
        <div className="auth-card-title">Reset password</div>
        <div className="auth-card-sub">Enter your email — we'll send a reset link</div>

        <div className="auth-field">
          <label className="field-label">Email</label>
          <input
            className="input-field"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleReset()}
          />
        </div>

        <button className="btn btn-primary" onClick={handleReset} style={{ marginBottom: 10 }}>
          Send Reset Link
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'login' })}
        >
          ← Back to Login
        </button>
      </div>
    </div>
  );
}
