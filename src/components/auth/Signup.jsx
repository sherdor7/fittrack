import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

export default function Signup({ showToast }) {
  const { dispatch } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleSignup() {
    if (!name.trim())  { showToast('Please enter your name'); return; }
    if (!email.trim()) { showToast('Please enter your email'); return; }
    if (password.length < 6) { showToast('Password must be at least 6 characters'); return; }
    dispatch({ type: 'SIGNUP', payload: { name: name.trim(), email: email.trim() } });
  }

  return (
    <div className="auth-wrap fade-in">
      <div style={{ textAlign: 'center' }}>
        <div className="auth-logo">⚡ FitTrack</div>
        <div className="auth-tagline">Start your transformation today</div>
      </div>

      <div className="auth-card">
        <div className="auth-card-title">Create account</div>
        <div className="auth-card-sub">It's free and takes 2 minutes</div>

        {[
          { label: 'Full Name',  type: 'text',     val: name,     set: setName,     ph: 'Alex Johnson' },
          { label: 'Email',      type: 'email',    val: email,    set: setEmail,    ph: 'you@example.com' },
          { label: 'Password',   type: 'password', val: password, set: setPassword, ph: 'Choose a strong password' },
        ].map(f => (
          <div className="auth-field" key={f.label}>
            <label className="field-label">{f.label}</label>
            <input
              className="input-field"
              type={f.type}
              placeholder={f.ph}
              value={f.val}
              onChange={e => f.set(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSignup()}
            />
          </div>
        ))}

        <button className="btn btn-primary" onClick={handleSignup}>
          Create Account →
        </button>
      </div>

      <div className="auth-link">
        Already have an account?{' '}
        <span onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'login' })}>
          Sign in
        </span>
      </div>
    </div>
  );
}
