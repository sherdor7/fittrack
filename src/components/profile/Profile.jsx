import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { bmiCategory, activityLabel } from '../../utils/calculations';
import Modal, { ModalField } from '../shared/Modal';

export default function Profile({ showToast }) {
  const { state, dispatch } = useApp();
  const { user } = state;

  const [editModal, setEditModal] = useState(false);
  const [form, setForm] = useState({ ...user });

  const bmiC = bmiCategory(user.bmi);

  function openEdit() {
    setForm({ ...user });
    setEditModal(true);
  }

  function saveProfile() {
    const updated = {
      name:         form.name?.trim() || user.name,
      age:          parseInt(form.age) || user.age,
      height:       parseFloat(form.height) || user.height,
      weight:       parseFloat(form.weight) || user.weight,
      goalWeight:   parseFloat(form.goalWeight) || user.goalWeight,
      activityLevel: form.activityLevel || user.activityLevel,
      gender:       form.gender || user.gender,
    };
    dispatch({ type: 'UPDATE_USER', payload: updated });
    showToast('Profile updated ✓');
    setEditModal(false);
  }

  function toggleSetting(key) {
    dispatch({ type: 'UPDATE_USER', payload: { [key]: !user[key] } });
  }

  const infoRows = [
    { icon: '🎂', label: 'Age',            val: `${user.age} years` },
    { icon: '👤', label: 'Gender',         val: user.gender?.charAt(0).toUpperCase() + user.gender?.slice(1) || '—' },
    { icon: '📏', label: 'Height',         val: `${user.height} cm` },
    { icon: '⚖️', label: 'Current Weight', val: `${user.weight} kg` },
    { icon: '🎯', label: 'Goal Weight',    val: `${user.goalWeight} kg` },
    { icon: '🏃', label: 'Activity Level', val: activityLabel(user.activityLevel) },
  ];

  return (
    <div className="screen-scroll fade-in">
      <div className="page-header">
        <h2>Profile & Settings</h2>
      </div>

      {/* Avatar + name */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 800,
          color: '#080b0f', flexShrink: 0,
        }}>
          {user.name ? user.name[0].toUpperCase() : '?'}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--font-head)', fontSize: 18, fontWeight: 700 }}>
            {user.name || 'Your Name'}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text2)' }}>{user.email || '—'}</div>
          <div style={{ marginTop: 6 }}>
            <span className="badge badge-green">{activityLabel(user.activityLevel)}</span>
          </div>
        </div>
        <button className="btn-icon" onClick={openEdit}>✏️</button>
      </div>

      {/* Body metrics */}
      <div className="card">
        <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15, marginBottom: 14 }}>
          Body Metrics
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">BMR</div>
            <div className="stat-value">{user.bmr}<span className="stat-unit">kcal</span></div>
            <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 3 }}>Basal metabolic rate</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">TDEE</div>
            <div className="stat-value">{user.tdee}<span className="stat-unit">kcal</span></div>
            <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 3 }}>Total daily energy</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">BMI</div>
            <div className="stat-value" style={{ color: bmiC.color }}>{user.bmi}</div>
            <div style={{ fontSize: 10, color: bmiC.color, marginTop: 3 }}>{bmiC.label}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Daily Goal</div>
            <div className="stat-value">{user.dailyCalTarget}<span className="stat-unit">kcal</span></div>
            <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 3 }}>500 kcal deficit</div>
          </div>
        </div>
      </div>

      {/* Personal info */}
      <div className="card">
        <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
          Personal Information
        </div>
        {infoRows.map(r => (
          <div key={r.label} className="profile-row" onClick={openEdit}>
            <div className="profile-row-icon">{r.icon}</div>
            <div className="profile-row-label">{r.label}</div>
            <div className="profile-row-val">{r.val}</div>
            <div className="profile-row-arrow">›</div>
          </div>
        ))}
      </div>

      {/* Settings */}
      <div className="card">
        <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
          Settings
        </div>

        {[
          { icon: '🔔', label: 'Notifications', key: 'notifications' },
          { icon: '🌙', label: 'Dark Mode',      key: 'darkMode' },
        ].map(s => (
          <div key={s.key} className="profile-row" style={{ cursor: 'default' }}>
            <div className="profile-row-icon">{s.icon}</div>
            <div className="profile-row-label">{s.label}</div>
            <div
              className={`toggle${user[s.key] ? ' on' : ''}`}
              onClick={() => toggleSetting(s.key)}
            >
              <div className="toggle-knob" />
            </div>
          </div>
        ))}

        <div className="profile-row" onClick={() => showToast('Privacy settings coming soon')}>
          <div className="profile-row-icon">🔒</div>
          <div className="profile-row-label">Privacy Settings</div>
          <div className="profile-row-arrow">›</div>
        </div>

        <div className="profile-row" onClick={() => showToast('Units: kg/cm (imperial coming soon)')}>
          <div className="profile-row-icon">📐</div>
          <div className="profile-row-label">Units</div>
          <div className="profile-row-val">kg / cm</div>
          <div className="profile-row-arrow">›</div>
        </div>
      </div>

      {/* Logout */}
      <div style={{ padding: '4px 0 8px' }}>
        <button
          className="btn btn-danger"
          onClick={() => {
            if (window.confirm('Sign out?')) dispatch({ type: 'LOGOUT' });
          }}
        >
          Sign Out
        </button>
      </div>

      {/* Edit Profile Modal */}
      <Modal show={editModal} onClose={() => setEditModal(false)} title="Edit Profile">
        <ModalField label="Name">
          <input className="input-field" type="text" value={form.name || ''}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </ModalField>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
          <div>
            <label className="field-label">Age</label>
            <input className="input-field" type="number" value={form.age || ''}
              onChange={e => setForm(f => ({ ...f, age: e.target.value }))} />
          </div>
          <div>
            <label className="field-label">Gender</label>
            <select className="input-field" value={form.gender || 'male'}
              onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
          <div>
            <label className="field-label">Height (cm)</label>
            <input className="input-field" type="number" value={form.height || ''}
              onChange={e => setForm(f => ({ ...f, height: e.target.value }))} />
          </div>
          <div>
            <label className="field-label">Weight (kg)</label>
            <input className="input-field" type="number" step="0.1" value={form.weight || ''}
              onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} />
          </div>
        </div>
        <ModalField label="Goal Weight (kg)">
          <input className="input-field" type="number" step="0.1" value={form.goalWeight || ''}
            onChange={e => setForm(f => ({ ...f, goalWeight: e.target.value }))} />
        </ModalField>
        <ModalField label="Activity Level">
          <select className="input-field" value={form.activityLevel || 'moderate'}
            onChange={e => setForm(f => ({ ...f, activityLevel: e.target.value }))}>
            <option value="sedentary">Sedentary</option>
            <option value="light">Lightly Active</option>
            <option value="moderate">Moderately Active</option>
            <option value="active">Very Active</option>
            <option value="veryActive">Extra Active</option>
          </select>
        </ModalField>
        <button className="btn btn-primary" style={{ marginBottom: 10 }} onClick={saveProfile}>
          Save Changes
        </button>
        <button className="btn btn-ghost" onClick={() => setEditModal(false)}>Cancel</button>
      </Modal>
    </div>
  );
}
