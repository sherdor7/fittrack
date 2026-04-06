import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  totalCaloriesIn,
  totalCaloriesOut,
  totalMacros,
  greeting,
} from '../../utils/calculations';

const QUICK_FOODS = [
  { name: 'Banana',      cal: 89,  icon: '🍌', protein: 1,  carbs: 23, fat: 0 },
  { name: 'Coffee',      cal: 5,   icon: '☕', protein: 0,  carbs: 1,  fat: 0 },
  { name: 'Apple',       cal: 72,  icon: '🍎', protein: 0,  carbs: 19, fat: 0 },
  { name: 'Protein Bar', cal: 180, icon: '💪', protein: 20, carbs: 22, fat: 7 },
  { name: 'Egg',         cal: 78,  icon: '🥚', protein: 6,  carbs: 0,  fat: 5 },
  { name: 'Almonds 30g', cal: 173, icon: '🥜', protein: 6,  carbs: 6,  fat: 15 },
];

export default function Dashboard({ showToast }) {
  const { state, dispatch } = useApp();
  const { user, todayLog } = state;

  const calsIn  = useMemo(() => totalCaloriesIn(todayLog.meals), [todayLog.meals]);
  const calsOut = useMemo(() => totalCaloriesOut(todayLog.activities), [todayLog.activities]);
  const macros  = useMemo(() => totalMacros(todayLog.meals), [todayLog.meals]);

  const target    = user.dailyCalTarget || 2000;
  const net       = calsIn - calsOut;
  const remaining = target - net;
  const isDeficit = remaining >= 0;
  const pct       = Math.min(Math.max((net / target) * 100, 0), 100);

  // SVG ring
  const R   = 58;
  const circ = 2 * Math.PI * R;
  const dash = circ - (pct / 100) * circ;

  const firstName = user.name ? user.name.split(' ')[0] : 'there';
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  function quickAdd(food) {
    dispatch({
      type: 'ADD_FOOD',
      meal: 'snacks',
      item: { ...food, id: Date.now() },
    });
    showToast(`${food.icon} ${food.name} added!`);
  }

  function setWater(n) {
    dispatch({ type: 'SET_WATER', payload: n });
    showToast(`💧 ${n * 250}ml water tracked`);
  }

  return (
    <div className="screen-scroll fade-in">
      {/* Header */}
      <div className="page-header">
        <div className="page-greeting">{greeting()}, {firstName} 👋</div>
        <h1>Today's Summary</h1>
        <div className="page-sub">{today}</div>
      </div>

      {/* Calorie Ring */}
      <div className="card card-accent" style={{ textAlign: 'center' }}>
        <div style={{ position: 'relative', width: 160, height: 160, margin: '0 auto' }}>
          <svg width="160" height="160" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r={R} fill="none" stroke="var(--bg4)" strokeWidth="10" />
            <circle
              cx="80" cy="80" r={R}
              fill="none"
              stroke={isDeficit ? 'var(--accent)' : 'var(--amber)'}
              strokeWidth="10"
              strokeDasharray={circ}
              strokeDashoffset={dash}
              strokeLinecap="round"
              transform="rotate(-90 80 80)"
              style={{ transition: 'stroke-dashoffset 0.8s ease' }}
            />
          </svg>
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%,-50%)', textAlign: 'center'
          }}>
            <div style={{ fontFamily: 'var(--font-head)', fontSize: 28, fontWeight: 800 }}>
              {Math.abs(remaining)}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>
              {isDeficit ? 'kcal left' : 'kcal over'}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 10, display: 'flex', justifyContent: 'center', gap: 8 }}>
          <span className={`badge ${isDeficit ? 'badge-green' : 'badge-amber'}`}>
            {isDeficit
              ? `${remaining} kcal deficit`
              : `${Math.abs(remaining)} kcal surplus`}
          </span>
        </div>
      </div>

      {/* Stats row */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Calories In</div>
          <div className="stat-value">
            {calsIn}<span className="stat-unit">kcal</span>
          </div>
          <div className="stat-change" style={{ color: 'var(--text2)' }}>
            Goal: {target} kcal
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Calories Out</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>
            {calsOut}<span className="stat-unit">kcal</span>
          </div>
          <div className="stat-change" style={{ color: 'var(--accent)' }}>
            +{calsOut} burned
          </div>
        </div>
      </div>

      {/* Macros */}
      <div className="card">
        <div style={{ marginBottom: 12 }}>
          <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15 }}>
            Macros Today
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {[
            { name: 'Protein', val: macros.protein, goal: 150, color: 'var(--purple)' },
            { name: 'Carbs',   val: macros.carbs,   goal: 250, color: 'var(--accent2)' },
            { name: 'Fat',     val: macros.fat,     goal: 65,  color: 'var(--amber)' },
          ].map(m => (
            <div key={m.name} style={{
              flex: 1,
              background: 'var(--bg3)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 4 }}>
                {m.name}
              </div>
              <div style={{ fontFamily: 'var(--font-head)', fontSize: 16, fontWeight: 700, color: m.color }}>
                {m.val}g
              </div>
              <div style={{ height: 4, background: 'var(--bg4)', borderRadius: 2, marginTop: 6 }}>
                <div style={{
                  height: 4, borderRadius: 2, background: m.color,
                  width: `${Math.min((m.val / m.goal) * 100, 100)}%`,
                  transition: 'width 0.5s',
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Water */}
      <div className="card">
        <div className="section-row">
          <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15 }}>
            💧 Water Intake
          </span>
          <span style={{ fontSize: 12, color: 'var(--text2)' }}>
            {todayLog.water}/8 glasses
          </span>
        </div>
        <div className="water-grid">
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              className={`water-cup${i < todayLog.water ? ' filled' : ''}`}
              onClick={() => setWater(i < todayLog.water ? i : i + 1)}
            />
          ))}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 8 }}>
          {todayLog.water * 250}ml · {8 - todayLog.water} glasses to goal
        </div>
      </div>

      {/* Quick Add */}
      <div className="card">
        <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15, marginBottom: 12 }}>
          Quick Add
        </div>
        <div className="pill-scroll">
          {QUICK_FOODS.map(f => (
            <div key={f.name} className="pill" onClick={() => quickAdd(f)}>
              {f.icon} {f.name}
            </div>
          ))}
        </div>
      </div>

      {/* Today's Activities summary */}
      <div className="card">
        <div className="section-row">
          <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15 }}>
            Today's Activities
          </span>
          <span
            className="section-action"
            onClick={() => dispatch({ type: 'SET_TAB', payload: 'activity' })}
          >
            See all →
          </span>
        </div>
        {todayLog.activities.length === 0 ? (
          <div style={{ fontSize: 13, color: 'var(--text3)', textAlign: 'center', padding: '12px 0' }}>
            No activities logged yet
          </div>
        ) : (
          todayLog.activities.slice(0, 3).map(a => (
            <div key={a.id} className="row-item">
              <div className="row-icon" style={{ background: a.color + '20', fontSize: 20 }}>
                {a.icon}
              </div>
              <div className="row-body">
                <div className="row-title">{a.name}</div>
                <div className="row-sub">{a.duration} min</div>
              </div>
              <div className="row-right" style={{ color: 'var(--accent)' }}>
                {a.kcal} kcal
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
