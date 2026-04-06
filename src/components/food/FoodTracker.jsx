import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { totalCaloriesIn, uid } from '../../utils/calculations';
import Modal, { ModalField } from '../shared/Modal';
import AIFoodAssistant from './AIFoodAssistant';

const FOOD_DATABASE = [
  { name: 'Chicken Breast (100g)', cal: 165, protein: 31, carbs: 0,  fat: 4,  icon: '🍗' },
  { name: 'Brown Rice (100g)',     cal: 216, protein: 5,  carbs: 45, fat: 2,  icon: '🍚' },
  { name: 'Broccoli (100g)',       cal: 34,  protein: 3,  carbs: 7,  fat: 0,  icon: '🥦' },
  { name: 'Egg (1 large)',         cal: 78,  protein: 6,  carbs: 0,  fat: 5,  icon: '🥚' },
  { name: 'Salmon (100g)',         cal: 208, protein: 20, carbs: 0,  fat: 13, icon: '🐟' },
  { name: 'Greek Yogurt (150g)',   cal: 130, protein: 15, carbs: 9,  fat: 3,  icon: '🥛' },
  { name: 'Almonds (30g)',         cal: 173, protein: 6,  carbs: 6,  fat: 15, icon: '🥜' },
  { name: 'Banana',               cal: 89,  protein: 1,  carbs: 23, fat: 0,  icon: '🍌' },
  { name: 'Avocado (half)',        cal: 120, protein: 2,  carbs: 6,  fat: 11, icon: '🥑' },
  { name: 'Oatmeal (50g)',         cal: 190, protein: 6,  carbs: 34, fat: 3,  icon: '🥣' },
  { name: 'Whole Milk (250ml)',    cal: 150, protein: 8,  carbs: 12, fat: 8,  icon: '🥛' },
  { name: 'Olive Oil (1 tbsp)',    cal: 119, protein: 0,  carbs: 0,  fat: 14, icon: '🫙' },
  { name: 'Sweet Potato (100g)',   cal: 86,  protein: 2,  carbs: 20, fat: 0,  icon: '🍠' },
  { name: 'Tuna (100g)',           cal: 132, protein: 28, carbs: 0,  fat: 1,  icon: '🥫' },
  { name: 'White Bread (1 slice)', cal: 75,  protein: 3,  carbs: 14, fat: 1,  icon: '🍞' },
];

const SAVED_MEALS = [
  { name: 'My Protein Shake', cal: 280, protein: 30, carbs: 20, fat: 5, icon: '🥤' },
  { name: 'Post-Workout Bowl', cal: 520, protein: 40, carbs: 55, fat: 12, icon: '🥗' },
  { name: 'Morning Oats',     cal: 380, protein: 12, carbs: 62, fat: 8,  icon: '🥣' },
];

const MEAL_DEFS = [
  { key: 'breakfast', label: 'Breakfast', icon: '🌅', target: 500 },
  { key: 'lunch',     label: 'Lunch',     icon: '☀️',  target: 700 },
  { key: 'dinner',    label: 'Dinner',    icon: '🌙',  target: 600 },
  { key: 'snacks',    label: 'Snacks',    icon: '🍿',  target: 200 },
];

export default function FoodTracker({ showToast }) {
  const { state, dispatch } = useApp();
  const { todayLog, openMeal } = state;

  const [tab, setTab] = useState('log'); // 'log' | 'ai'
  const [search, setSearch] = useState('');
  const [addModal, setAddModal] = useState(null); // meal key
  const [manualForm, setManualForm] = useState({ name: '', cal: '', protein: '', carbs: '', fat: '', icon: '🍽️' });

  const totalIn = useMemo(() => totalCaloriesIn(todayLog.meals), [todayLog.meals]);

  function handleAIAddFood(item, meal) {
    dispatch({ type: 'ADD_FOOD', meal, item });
  }

  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    return FOOD_DATABASE.filter(f =>
      f.name.toLowerCase().includes(search.toLowerCase())
    ).slice(0, 6);
  }, [search]);

  function addFromDb(food, meal) {
    dispatch({ type: 'ADD_FOOD', meal, item: { ...food, id: uid() } });
    showToast(`${food.icon} ${food.name} added!`);
    setSearch('');
  }

  function addManual(meal) {
    const { name, cal, protein, carbs, fat, icon } = manualForm;
    if (!name.trim() || !cal) { showToast('Name and calories are required'); return; }
    dispatch({
      type: 'ADD_FOOD',
      meal,
      item: {
        id: uid(),
        name: name.trim(),
        cal: parseInt(cal),
        protein: parseInt(protein) || 0,
        carbs: parseInt(carbs) || 0,
        fat: parseInt(fat) || 0,
        icon: icon || '🍽️',
      },
    });
    showToast(`${name} added to ${meal}!`);
    setManualForm({ name: '', cal: '', protein: '', carbs: '', fat: '', icon: '🍽️' });
    setAddModal(null);
  }

  function removeFood(meal, id) {
    dispatch({ type: 'REMOVE_FOOD', meal, id });
    showToast('Item removed');
  }

  return (
    <div className="screen-scroll fade-in">
      <div className="page-header">
        <h2>Food Tracker</h2>
        <div className="page-sub">{totalIn} kcal consumed today</div>
      </div>

      {/* Tab switcher */}
      <div style={{
        display: 'flex', gap: 6, marginBottom: 16,
        background: 'var(--bg3)', borderRadius: 'var(--radius-sm)',
        padding: 4,
      }}>
        {[
          { key: 'log', label: '📋 Meal Log' },
          { key: 'ai',  label: '🤖 AI Assistant' },
        ].map(t => (
          <div
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              flex: 1, textAlign: 'center', padding: '9px 0',
              borderRadius: 'var(--radius-xs)',
              background: tab === t.key ? 'var(--bg2)' : 'transparent',
              border: tab === t.key ? '1px solid var(--border2)' : '1px solid transparent',
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
              color: tab === t.key ? 'var(--text)' : 'var(--text2)',
              transition: 'all 0.2s',
            }}
          >
            {t.label}
          </div>
        ))}
      </div>

      {/* AI Assistant tab */}
      {tab === 'ai' && (
        <div style={{
          background: 'var(--bg2)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          padding: 16,
          height: 'calc(100vh - 220px)',
          display: 'flex', flexDirection: 'column',
        }}>
          <AIFoodAssistant showToast={showToast} onAddFood={handleAIAddFood} />
        </div>
      )}

      {/* Meal Log tab */}
      {tab === 'log' && (<>
      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input
          className="input-field"
          type="text"
          placeholder="Search food database…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 }}>
            Search Results
          </div>
          {searchResults.map(f => (
            <div key={f.name} className="row-item">
              <div className="row-icon">{f.icon}</div>
              <div className="row-body">
                <div className="row-title">{f.name}</div>
                <div className="row-sub">P:{f.protein}g · C:{f.carbs}g · F:{f.fat}g</div>
              </div>
              <div className="row-right" style={{ color: 'var(--accent2)' }}>{f.cal}</div>
              <button className="btn-icon" style={{ marginLeft: 8 }}
                onClick={() => addFromDb(f, openMeal || 'snacks')}>+</button>
            </div>
          ))}
        </div>
      )}

      {/* Meal sections */}
      {MEAL_DEFS.map(m => {
        const items = todayLog.meals[m.key] || [];
        const mealCals = items.reduce((s, i) => s + i.cal, 0);
        const isOpen = openMeal === m.key;

        return (
          <div key={m.key} style={{ marginBottom: 10 }}>
            <div
              className="meal-header"
              onClick={() => dispatch({ type: 'TOGGLE_MEAL', payload: m.key })}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>{m.icon}</span>
                <span style={{ fontWeight: 700, fontSize: 14, fontFamily: 'var(--font-head)' }}>
                  {m.label}
                </span>
                <span className="badge badge-purple" style={{ fontSize: 10 }}>
                  {items.length} items
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, color: 'var(--text2)' }}>{mealCals} kcal</span>
                <span style={{ color: 'var(--text3)' }}>{isOpen ? '▲' : '▼'}</span>
              </div>
            </div>

            <div className={`meal-body${isOpen ? ' open' : ''}`}>
              {items.map(item => (
                <div key={item.id} className="row-item">
                  <div className="row-icon">{item.icon}</div>
                  <div className="row-body">
                    <div className="row-title">{item.name}</div>
                    <div className="row-sub">P:{item.protein}g · C:{item.carbs}g · F:{item.fat}g</div>
                  </div>
                  <div className="row-right" style={{ color: 'var(--accent2)' }}>{item.cal} kcal</div>
                  <button
                    className="btn-icon"
                    style={{ marginLeft: 8, color: 'var(--accent3)', borderColor: 'transparent' }}
                    onClick={() => removeFood(m.key, item.id)}
                  >✕</button>
                </div>
              ))}
              <div
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  padding: '10px', borderRadius: 'var(--radius-sm)',
                  border: '1px dashed var(--border2)', cursor: 'pointer',
                  fontSize: 13, color: 'var(--text2)', marginTop: 8,
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border2)'}
                onClick={() => setAddModal(m.key)}
              >
                + Add food to {m.label}
              </div>
            </div>
          </div>
        );
      })}

      {/* Saved Meals */}
      <div className="card" style={{ marginTop: 8 }}>
        <div className="section-row">
          <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15 }}>
            Saved Meals
          </span>
        </div>
        {SAVED_MEALS.map(m => (
          <div key={m.name} className="row-item">
            <div className="row-icon">{m.icon}</div>
            <div className="row-body">
              <div className="row-title">{m.name}</div>
              <div className="row-sub">P:{m.protein}g · C:{m.carbs}g · F:{m.fat}g</div>
            </div>
            <div className="row-right" style={{ color: 'var(--accent2)' }}>{m.cal} kcal</div>
            <button
              className="btn-icon"
              style={{ marginLeft: 8 }}
              onClick={() => {
                dispatch({ type: 'ADD_FOOD', meal: 'snacks', item: { ...m, id: uid() } });
                showToast(`${m.name} added!`);
              }}
            >+</button>
          </div>
        ))}
      </div>

      {/* Add Food Modal */}
      <Modal
        show={!!addModal}
        onClose={() => setAddModal(null)}
        title={`Add to ${addModal?.charAt(0).toUpperCase() + addModal?.slice(1) || ''}`}
      >
        <ModalField label="Food Name">
          <input
            className="input-field"
            type="text"
            placeholder="e.g. Chicken breast"
            value={manualForm.name}
            onChange={e => setManualForm(f => ({ ...f, name: e.target.value }))}
          />
        </ModalField>
        <ModalField label="Calories (kcal)">
          <input
            className="input-field"
            type="number"
            placeholder="300"
            value={manualForm.cal}
            onChange={e => setManualForm(f => ({ ...f, cal: e.target.value }))}
          />
        </ModalField>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 14 }}>
          {['protein', 'carbs', 'fat'].map(macro => (
            <div key={macro}>
              <label className="field-label">{macro} (g)</label>
              <input
                className="input-field"
                type="number"
                placeholder="0"
                value={manualForm[macro]}
                onChange={e => setManualForm(f => ({ ...f, [macro]: e.target.value }))}
              />
            </div>
          ))}
        </div>
        <ModalField label="Emoji Icon">
          <input
            className="input-field"
            type="text"
            placeholder="🍽️"
            maxLength={2}
            value={manualForm.icon}
            onChange={e => setManualForm(f => ({ ...f, icon: e.target.value }))}
          />
        </ModalField>
        <button
          className="btn btn-primary"
          onClick={() => addManual(addModal)}
          style={{ marginBottom: 10 }}
        >
          Add Food
        </button>
        <button className="btn btn-ghost" onClick={() => setAddModal(null)}>Cancel</button>
      </Modal>
      </>)}
    </div>
  );
}
