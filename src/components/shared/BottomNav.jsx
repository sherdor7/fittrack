import React from 'react';
import { useApp } from '../../context/AppContext';

const TABS = [
  { id: 'dashboard', icon: '📊', label: 'Home'     },
  { id: 'food',      icon: '🍎', label: 'Food'     },
  { id: 'activity',  icon: '⚡', label: 'Activity'  },
  { id: 'progress',  icon: '📈', label: 'Progress'  },
  { id: 'profile',   icon: '👤', label: 'Profile'   },
];

export default function BottomNav() {
  const { state, dispatch } = useApp();
  const active = state.appTab;

  return (
    <div className="bottom-nav">
      {TABS.map(t => (
        <div
          key={t.id}
          className={`nav-item${active === t.id ? ' active' : ''}`}
          onClick={() => dispatch({ type: 'SET_TAB', payload: t.id })}
        >
          <div className="nav-icon">{t.icon}</div>
          <div className="nav-label">{t.label}</div>
        </div>
      ))}
    </div>
  );
}
