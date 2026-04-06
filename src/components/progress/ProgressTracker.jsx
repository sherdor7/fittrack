import React, { useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { formatDate } from '../../utils/calculations';
import Modal, { ModalField } from '../shared/Modal';

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg3)', border: '1px solid var(--border2)',
      borderRadius: 8, padding: '8px 12px', fontSize: 12,
    }}>
      <div style={{ color: 'var(--text2)', marginBottom: 3 }}>{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ color: p.color, fontWeight: 600 }}>
          {p.value} {unit || ''}
        </div>
      ))}
    </div>
  );
};

export default function ProgressTracker({ showToast }) {
  const { state, dispatch } = useApp();
  const { user, weightLog, weeklyData } = state;

  const [weightModal, setWeightModal] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [view, setView] = useState('weekly'); // weekly | monthly

  const current  = user.weight;
  const goal     = user.goalWeight;
  const startWt  = weightLog.length > 0 ? weightLog[weightLog.length - 1].weight : current;
  const lostSoFar = Math.max(0, startWt - current).toFixed(1);
  const remaining = Math.max(0, current - goal).toFixed(1);
  const goalPct  = startWt > goal
    ? Math.min(100, Math.max(0, ((startWt - current) / (startWt - goal)) * 100))
    : 0;

  // Chart data: reverse so oldest first
  const weightChartData = [...weightLog]
    .reverse()
    .map(e => ({ date: formatDate(e.date), weight: e.weight }));

  function logWeight() {
    const w = parseFloat(newWeight);
    if (!w || w < 20 || w > 500) { showToast('Enter a valid weight'); return; }
    dispatch({ type: 'LOG_WEIGHT', payload: w });
    showToast(`⚖️ Weight logged: ${w} kg`);
    setNewWeight('');
    setWeightModal(false);
  }

  return (
    <div className="screen-scroll fade-in">
      <div className="page-header">
        <h2>Progress</h2>
        <div className="page-sub">Track your transformation</div>
      </div>

      {/* Weight stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Current Weight</div>
          <div className="stat-value">{current}<span className="stat-unit">kg</span></div>
          <div className="stat-change" style={{ color: 'var(--accent)' }}>
            -{lostSoFar} kg lost
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Goal Weight</div>
          <div className="stat-value">{goal}<span className="stat-unit">kg</span></div>
          <div className="stat-change" style={{ color: 'var(--text2)' }}>
            {remaining} kg to go
          </div>
        </div>
      </div>

      {/* Goal progress */}
      <div className="card">
        <div className="section-row">
          <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15 }}>
            Goal Progress
          </span>
          <span className="badge badge-green">{goalPct.toFixed(0)}% complete</span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${goalPct}%`,
              background: 'linear-gradient(90deg, var(--accent), var(--accent2))',
            }}
          />
        </div>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          fontSize: 11, color: 'var(--text3)', marginTop: 6,
        }}>
          <span>Start: {startWt} kg</span>
          <span>Goal: {goal} kg</span>
        </div>
      </div>

      {/* Weight Trend Chart */}
      <div className="card">
        <div className="section-row">
          <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15 }}>
            Weight Trend
          </span>
        </div>
        {weightChartData.length >= 2 ? (
          <div className="chart-wrap" style={{ height: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightChartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)' }} />
                <YAxis
                  domain={['auto', 'auto']}
                  tick={{ fontSize: 10, fill: 'var(--text3)' }}
                />
                <Tooltip content={<CustomTooltip unit="kg" />} />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  dot={{ fill: 'var(--accent)', r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--text3)', fontSize: 13, padding: '20px 0' }}>
            Log more weight entries to see trend
          </div>
        )}
      </div>

      {/* Weekly Calorie Chart */}
      <div className="card">
        <div className="section-row">
          <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15 }}>
            Weekly Calories
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            {['weekly', 'monthly'].map(v => (
              <span
                key={v}
                className={`badge ${view === v ? 'badge-green' : ''}`}
                style={{ cursor: 'pointer', fontSize: 11 }}
                onClick={() => setView(v)}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </span>
            ))}
          </div>
        </div>
        <div className="chart-wrap" style={{ height: 160 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'var(--text3)' }} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} />
              <Tooltip content={<CustomTooltip unit="kcal" />} />
              <Bar dataKey="in"  fill="var(--accent2)" radius={[3,3,0,0]} name="Consumed" />
              <Bar dataKey="out" fill="var(--accent)"  radius={[3,3,0,0]} name="Burned" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 8 }}>
          {[
            { color: 'var(--accent2)', label: 'Consumed' },
            { color: 'var(--accent)',  label: 'Burned' },
          ].map(l => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text2)' }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: l.color }} />
              {l.label}
            </div>
          ))}
        </div>
      </div>

      {/* Weight Log */}
      <div className="card">
        <div className="section-row">
          <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15 }}>
            Weight Log
          </span>
          <span className="section-action" onClick={() => setWeightModal(true)}>+ Log</span>
        </div>
        {weightLog.map((entry, i) => {
          const prev = weightLog[i + 1];
          const diff = prev ? (entry.weight - prev.weight).toFixed(1) : null;
          const isDown = diff && parseFloat(diff) < 0;
          return (
            <div key={entry.date} className="weight-entry">
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{entry.weight} kg</div>
                <div style={{ fontSize: 12, color: 'var(--text2)' }}>{formatDate(entry.date)}</div>
              </div>
              {diff !== null ? (
                <span style={{ fontSize: 13, fontWeight: 600, color: isDown ? 'var(--accent)' : 'var(--accent3)' }}>
                  {parseFloat(diff) > 0 ? '+' : ''}{diff} kg
                </span>
              ) : (
                <span className="badge badge-purple" style={{ fontSize: 10 }}>Start</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Log Weight Modal */}
      <Modal show={weightModal} onClose={() => setWeightModal(false)} title="Log Weight">
        <ModalField label="Weight (kg)">
          <input
            className="input-field"
            type="number"
            step="0.1"
            placeholder={`Current: ${user.weight} kg`}
            value={newWeight}
            onChange={e => setNewWeight(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && logWeight()}
            autoFocus
          />
        </ModalField>
        <button className="btn btn-primary" style={{ marginBottom: 10 }} onClick={logWeight}>
          Save Entry
        </button>
        <button className="btn btn-ghost" onClick={() => setWeightModal(false)}>Cancel</button>
      </Modal>
    </div>
  );
}
