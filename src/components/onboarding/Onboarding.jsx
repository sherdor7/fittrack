import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { calcBMR, calcTDEE } from '../../utils/calculations';

const STEPS = [
  {
    key: 'name',
    question: "What's your name?",
    hint: "We'll personalize your experience",
    type: 'text',
    placeholder: 'Your full name',
    inputType: 'text',
  },
  {
    key: 'age',
    question: 'How old are you?',
    hint: 'Used to calculate your metabolic rate',
    type: 'number',
    placeholder: '25',
    inputType: 'number',
    min: 10, max: 100,
  },
  {
    key: 'gender',
    question: "What's your gender?",
    hint: 'Used for accurate BMR calculation',
    type: 'options',
    options: [
      { val: 'male',   title: 'Male',             desc: '' },
      { val: 'female', title: 'Female',           desc: '' },
      { val: 'other',  title: 'Prefer not to say', desc: '' },
    ],
  },
  {
    key: 'height',
    question: "What's your height?",
    hint: 'In centimeters (cm)',
    type: 'number',
    placeholder: '175',
    inputType: 'number',
    min: 100, max: 250,
  },
  {
    key: 'weight',
    question: "What's your current weight?",
    hint: 'In kilograms (kg)',
    type: 'number',
    placeholder: '80',
    inputType: 'number',
    min: 30, max: 300,
  },
  {
    key: 'goalWeight',
    question: "What's your goal weight?",
    hint: 'Your target weight in kilograms',
    type: 'number',
    placeholder: '70',
    inputType: 'number',
    min: 30, max: 300,
  },
  {
    key: 'activityLevel',
    question: "What's your activity level?",
    hint: 'Be honest — it directly affects your calorie target',
    type: 'options',
    options: [
      { val: 'sedentary',  title: 'Sedentary',         desc: 'Little or no exercise' },
      { val: 'light',      title: 'Lightly Active',    desc: 'Exercise 1–3 days/week' },
      { val: 'moderate',   title: 'Moderately Active', desc: 'Exercise 3–5 days/week' },
      { val: 'active',     title: 'Very Active',       desc: 'Exercise 6–7 days/week' },
      { val: 'veryActive', title: 'Extra Active',      desc: 'Very hard exercise & physical job' },
    ],
  },
];

export default function Onboarding({ showToast }) {
  const { state, dispatch } = useApp();
  const step = state.onboardStep;
  const total = STEPS.length;
  const s = STEPS[step];
  const inputRef = useRef(null);

  const currentVal = state.onboardData[s.key] || '';

  function next() {
    let val = currentVal;

    if (s.type === 'text' || s.type === 'number') {
      val = inputRef.current?.value?.trim();
      if (!val) { showToast('Please fill in this field'); return; }
      if (s.type === 'number') {
        val = parseFloat(val);
        if (isNaN(val)) { showToast('Please enter a valid number'); return; }
        if (s.min && val < s.min) { showToast(`Minimum value is ${s.min}`); return; }
        if (s.max && val > s.max) { showToast(`Maximum value is ${s.max}`); return; }
      }
      dispatch({ type: 'ONBOARD_DATA', payload: { [s.key]: val } });
    } else {
      if (!val) { showToast('Please select an option'); return; }
    }

    if (step < total - 1) {
      dispatch({ type: 'ONBOARD_STEP', payload: step + 1 });
    } else {
      // Complete
      const merged = { ...state.user, ...state.onboardData };
      const bmr = calcBMR(merged);
      const tdee = calcTDEE(bmr, merged.activityLevel);
      showToast(`Daily target: ${tdee - 500} kcal 🎯`);
      setTimeout(() => dispatch({ type: 'ONBOARD_COMPLETE' }), 700);
    }
  }

  function back() {
    if (step > 0) dispatch({ type: 'ONBOARD_STEP', payload: step - 1 });
    else dispatch({ type: 'SET_SCREEN', payload: 'login' });
  }

  return (
    <div className="onboard-wrap slide-in" style={{ height: '100vh', overflowY: 'auto' }}>
      {/* Progress dots */}
      <div className="onboard-progress">
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            className={`onboard-step-dot${i <= step ? ' active' : ''}`}
          />
        ))}
      </div>

      <div className="onboard-q">{s.question}</div>
      <div className="onboard-hint">{s.hint}</div>

      {/* Input or options */}
      {(s.type === 'text' || s.type === 'number') ? (
        <div style={{ marginBottom: 'auto' }}>
          <input
            ref={inputRef}
            className="input-field"
            type={s.inputType}
            placeholder={s.placeholder}
            defaultValue={currentVal}
            style={{ fontSize: 20, padding: '16px 18px' }}
            onKeyDown={e => e.key === 'Enter' && next()}
            autoFocus
          />
        </div>
      ) : (
        <div className="onboard-options">
          {s.options.map(opt => (
            <div
              key={opt.val}
              className={`onboard-option${currentVal === opt.val ? ' selected' : ''}`}
              onClick={() => dispatch({ type: 'ONBOARD_DATA', payload: { [s.key]: opt.val } })}
            >
              <div className="onboard-option-title">{opt.title}</div>
              {opt.desc && <div className="onboard-option-desc">{opt.desc}</div>}
            </div>
          ))}
        </div>
      )}

      <div className="onboard-actions">
        {step > 0 && (
          <button className="btn btn-ghost" onClick={back}>← Back</button>
        )}
        <button className="btn btn-primary" onClick={next}>
          {step === total - 1 ? 'Calculate My Target 🎯' : 'Continue →'}
        </button>
      </div>
    </div>
  );
}
