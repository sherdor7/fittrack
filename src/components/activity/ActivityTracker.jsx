import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { totalCaloriesOut, uid } from '../../utils/calculations';
import Modal, { ModalField } from '../shared/Modal';

const ACTIVITY_PRESETS = [
  { name: 'Walking',   icon: '🚶', calPerMin: 4,  color: '#00e5a0' },
  { name: 'Running',   icon: '🏃', calPerMin: 11, color: '#00c4ff' },
  { name: 'Cycling',   icon: '🚴', calPerMin: 8,  color: '#a78bfa' },
  { name: 'Swimming',  icon: '🏊', calPerMin: 9,  color: '#3b82f6' },
  { name: 'Gym',       icon: '🏋️', calPerMin: 7,  color: '#ff6b6b' },
  { name: 'Yoga',      icon: '🧘', calPerMin: 3,  color: '#ffb347' },
  { name: 'Hiking',    icon: '🥾', calPerMin: 6,  color: '#22c55e' },
  { name: 'Dancing',   icon: '💃', calPerMin: 5,  color: '#f472b6' },
  { name: 'Jump Rope', icon: '🪢', calPerMin: 12, color: '#f59e0b' },
];

export default function ActivityTracker({ showToast }) {
  const { state, dispatch } = useApp();
  const { todayLog } = state;

  const [showModal, setShowModal] = useState(false);
  const [durationModal, setDurationModal] = useState(null); // preset
  const [dur, setDur] = useState('30');
  const [form, setForm] = useState({ name: '', duration: '', kcal: '', icon: '🏃', color: '#00e5a0' });

  const totalBurned = useMemo(() => totalCaloriesOut(todayLog.activities), [todayLog.activities]);
  const totalMinutes = useMemo(
    () => todayLog.activities.reduce((s, a) => s + (a.duration || 0), 0),
    [todayLog.activities]
  );

  function logPreset(preset, minutes) {
    const kcal = Math.round(preset.calPerMin * minutes);
    dispatch({
      type: 'ADD_ACTIVITY',
      item: {
        id: uid(),
        name: preset.name,
        icon: preset.icon,
        kcal,
        duration: minutes,
        color: preset.color,
      },
    });
    showToast(`${preset.icon} ${preset.name} logged — ${kcal} kcal burned!`);
    setDurationModal(null);
  }

  function logManual() {
    const { name, duration, kcal, icon, color } = form;
    if (!name.trim() || !duration || !kcal) { showToast('Fill all required fields'); return; }
    dispatch({
      type: 'ADD_ACTIVITY',
      item: {
        id: uid(),
        name: name.trim(),
        icon: icon || '🏃',
        kcal: parseInt(kcal),
        duration: parseInt(duration),
        color: color || '#00e5a0',
      },
    });
    showToast(`${name} logged!`);
    setForm({ name: '', duration: '', kcal: '', icon: '🏃', color: '#00e5a0' });
    setShowModal(false);
  }

  function removeActivity(id) {
    dispatch({ type: 'REMOVE_ACTIVITY', id });
    showToast('Activity removed');
  }

  return (
    <div className="screen-scroll fade-in">
      <div className="page-header">
        <h2>Activity Tracker</h2>
        <div className="page-sub">{totalBurned} kcal burned today</div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Calories Burned</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>
            {totalBurned}<span className="stat-unit">kcal</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Time</div>
          <div className="stat-value">
            {totalMinutes}<span className="stat-unit">min</span>
          </div>
        </div>
      </div>

      {/* Today's Activities */}
      <div className="card">
        <div className="section-row">
          <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15 }}>
            Today's Activities
          </span>
          <span className="section-action" onClick={() => setShowModal(true)}>+ Add</span>
        </div>

        {todayLog.activities.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text3)', fontSize: 13, padding: '16px 0' }}>
            No activities yet — stay active! 💪
          </div>
        ) : (
          todayLog.activities.map(a => (
            <div
              key={a.id}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px', background: 'var(--bg3)',
                borderRadius: 'var(--radius-sm)', marginBottom: 8,
              }}
            >
              <div style={{
                width: 42, height: 42, borderRadius: 10,
                background: a.color + '20',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
              }}>
                {a.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{a.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>
                  {a.duration} min
                </div>
              </div>
              <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, color: 'var(--accent)' }}>
                {a.kcal} kcal
              </div>
              <button
                className="btn-icon"
                style={{ color: 'var(--accent3)', borderColor: 'transparent', fontSize: 14 }}
                onClick={() => removeActivity(a.id)}
              >✕</button>
            </div>
          ))
        )}
      </div>

      {/* Activity presets */}
      <div className="card">
        <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15, marginBottom: 14 }}>
          Log Activity
        </div>
        <div className="activity-grid">
          {ACTIVITY_PRESETS.map(p => (
            <div
              key={p.name}
              className="activity-tile"
              onClick={() => { setDurationModal(p); setDur('30'); }}
            >
              <div className="tile-icon">{p.icon}</div>
              <div className="tile-name">{p.name}</div>
              <div className="tile-meta">{p.calPerMin} kcal/min</div>
            </div>
          ))}
        </div>
      </div>

      {/* Apple Health banner */}
      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 24, marginBottom: 8 }}>🍎</div>
        <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, marginBottom: 4 }}>Apple Health</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14 }}>
          Sync steps and workouts automatically
        </div>
        <button
          className="btn btn-ghost"
          onClick={() => showToast('Apple Health requires native iOS app')}
        >
          Connect Apple Health
        </button>
      </div>

      {/* Duration picker modal */}
      <Modal
        show={!!durationModal}
        onClose={() => setDurationModal(null)}
        title={durationModal ? `Log ${durationModal.name}` : ''}
      >
        {durationModal && (
          <>
            <div style={{ textAlign: 'center', fontSize: 48, marginBottom: 8 }}>{durationModal.icon}</div>
            <ModalField label="Duration (minutes)">
              <input
                className="input-field"
                type="number"
                value={dur}
                onChange={e => setDur(e.target.value)}
                min={1} max={300}
              />
            </ModalField>
            <div style={{
              background: 'var(--bg3)', borderRadius: 'var(--radius-sm)',
              padding: '12px', textAlign: 'center', marginBottom: 16,
            }}>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 4 }}>Estimated burn</div>
              <div style={{ fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 800, color: 'var(--accent)' }}>
                {Math.round(durationModal.calPerMin * (parseInt(dur) || 0))} kcal
              </div>
            </div>
            <button
              className="btn btn-primary"
              style={{ marginBottom: 10 }}
              onClick={() => logPreset(durationModal, parseInt(dur) || 30)}
            >
              Log {durationModal.name}
            </button>
            <button className="btn btn-ghost" onClick={() => setDurationModal(null)}>Cancel</button>
          </>
        )}
      </Modal>

      {/* Manual add modal */}
      <Modal show={showModal} onClose={() => setShowModal(false)} title="Log Custom Activity">
        <ModalField label="Activity Name">
          <input className="input-field" type="text" placeholder="e.g. Evening Walk"
            value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </ModalField>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
          <div>
            <label className="field-label">Duration (min)</label>
            <input className="input-field" type="number" placeholder="30"
              value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
          </div>
          <div>
            <label className="field-label">Calories Burned</label>
            <input className="input-field" type="number" placeholder="200"
              value={form.kcal} onChange={e => setForm(f => ({ ...f, kcal: e.target.value }))} />
          </div>
        </div>
        <ModalField label="Icon">
          <input className="input-field" type="text" placeholder="🏃" maxLength={2}
            value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} />
        </ModalField>
        <button className="btn btn-primary" style={{ marginBottom: 10 }} onClick={logManual}>
          Log Activity
        </button>
        <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
      </Modal>
    </div>
  );
}
