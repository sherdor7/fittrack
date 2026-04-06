import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { calcBMR, calcTDEE, calcBMI, todayStr } from '../utils/calculations';

const AppContext = createContext(null);

const SAMPLE_WEIGHT_LOG = [
  { date: '2024-04-04', weight: 80.0 },
  { date: '2024-04-01', weight: 80.4 },
  { date: '2024-03-29', weight: 80.8 },
  { date: '2024-03-26', weight: 81.2 },
  { date: '2024-03-22', weight: 81.6 },
  { date: '2024-03-18', weight: 82.1 },
  { date: '2024-03-15', weight: 82.5 },
];

const SAMPLE_WEEKLY = [
  { day: 'Mon', in: 1850, out: 320 },
  { day: 'Tue', in: 2100, out: 480 },
  { day: 'Wed', in: 1650, out: 600 },
  { day: 'Thu', in: 1900, out: 280 },
  { day: 'Fri', in: 2200, out: 420 },
  { day: 'Sat', in: 1750, out: 520 },
  { day: 'Sun', in: 1240, out: 380 },
];

const makeTodayLog = () => ({
  date: todayStr(),
  meals: {
    breakfast: [
      { id: 1, name: 'Oatmeal', cal: 290, protein: 8, carbs: 54, fat: 5, icon: '🥣' },
      { id: 2, name: 'Banana', cal: 89, protein: 1, carbs: 23, fat: 0, icon: '🍌' },
    ],
    lunch: [
      { id: 3, name: 'Chicken & Rice', cal: 520, protein: 42, carbs: 58, fat: 10, icon: '🍗' },
    ],
    dinner: [],
    snacks: [
      { id: 4, name: 'Greek Yogurt', cal: 130, protein: 15, carbs: 9, fat: 3, icon: '🥛' },
    ],
  },
  activities: [
    { id: 1, name: 'Morning Run', icon: '🏃', kcal: 220, duration: 28, color: '#00e5a0' },
    { id: 2, name: 'Gym Workout', icon: '🏋️', kcal: 160, duration: 45, color: '#a78bfa' },
  ],
  water: 5,
});

const defaultUser = {
  name: '',
  email: '',
  age: 25,
  gender: 'male',
  height: 175,
  weight: 80,
  goalWeight: 70,
  activityLevel: 'moderate',
  dailyCalTarget: 1600,
  bmr: 0,
  tdee: 0,
  bmi: 0,
  units: { weight: 'kg', height: 'cm' },
  notifications: true,
  darkMode: true,
};

const initialState = {
  screen: 'login',       // login | signup | forgot | onboard | app
  appTab: 'dashboard',
  user: { ...defaultUser },
  onboardStep: 0,
  onboardData: {},
  loggedIn: false,
  todayLog: makeTodayLog(),
  weightLog: SAMPLE_WEIGHT_LOG,
  weeklyData: SAMPLE_WEEKLY,
  modal: null,           // null | 'addFood' | 'addActivity' | 'logWeight' | 'editProfile' | 'activityDetail'
  modalData: {},
  openMeal: 'breakfast',
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, screen: action.payload };

    case 'SET_TAB':
      return { ...state, appTab: action.payload };

    case 'LOGIN':
      return { ...state, screen: 'app', loggedIn: true, user: { ...state.user, ...action.payload } };

    case 'LOGOUT':
      return { ...initialState, screen: 'login' };

    case 'SIGNUP':
      return { ...state, screen: 'onboard', user: { ...state.user, ...action.payload }, onboardStep: 0, onboardData: {} };

    case 'ONBOARD_STEP':
      return { ...state, onboardStep: action.payload };

    case 'ONBOARD_DATA':
      return { ...state, onboardData: { ...state.onboardData, ...action.payload } };

    case 'ONBOARD_COMPLETE': {
      const u = { ...state.user, ...state.onboardData };
      u.bmr = calcBMR(u);
      u.tdee = calcTDEE(u.bmr, u.activityLevel);
      u.dailyCalTarget = u.tdee - 500;
      u.bmi = parseFloat(calcBMI(u.weight, u.height));
      return { ...state, user: u, screen: 'app', loggedIn: true };
    }

    case 'UPDATE_USER': {
      const u = { ...state.user, ...action.payload };
      u.bmr = calcBMR(u);
      u.tdee = calcTDEE(u.bmr, u.activityLevel);
      u.dailyCalTarget = u.tdee - 500;
      u.bmi = parseFloat(calcBMI(u.weight, u.height));
      return { ...state, user: u };
    }

    case 'ADD_FOOD': {
      const meals = { ...state.todayLog.meals };
      meals[action.meal] = [...meals[action.meal], action.item];
      const todayLog = { ...state.todayLog, meals };
      return { ...state, todayLog };
    }

    case 'REMOVE_FOOD': {
      const meals = { ...state.todayLog.meals };
      meals[action.meal] = meals[action.meal].filter(i => i.id !== action.id);
      const todayLog = { ...state.todayLog, meals };
      return { ...state, todayLog };
    }

    case 'ADD_ACTIVITY': {
      const activities = [...state.todayLog.activities, action.item];
      const todayLog = { ...state.todayLog, activities };
      return { ...state, todayLog };
    }

    case 'REMOVE_ACTIVITY': {
      const activities = state.todayLog.activities.filter(a => a.id !== action.id);
      const todayLog = { ...state.todayLog, activities };
      return { ...state, todayLog };
    }

    case 'SET_WATER':
      return { ...state, todayLog: { ...state.todayLog, water: action.payload } };

    case 'LOG_WEIGHT': {
      const entry = { date: todayStr(), weight: action.payload };
      const weightLog = [entry, ...state.weightLog.filter(e => e.date !== entry.date)];
      return { ...state, weightLog, user: { ...state.user, weight: action.payload } };
    }

    case 'SET_MODAL':
      return { ...state, modal: action.payload, modalData: action.data || {} };

    case 'CLOSE_MODAL':
      return { ...state, modal: null, modalData: {} };

    case 'TOGGLE_MEAL':
      return { ...state, openMeal: state.openMeal === action.payload ? null : action.payload };

    default:
      return state;
  }
}

const STORAGE_KEY = 'fittrack_v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const saved = JSON.parse(raw);
    return {
      ...initialState,
      user: { ...defaultUser, ...saved.user },
      loggedIn: saved.loggedIn || false,
      screen: saved.loggedIn ? 'app' : 'login',
      weightLog: saved.weightLog || SAMPLE_WEIGHT_LOG,
      weeklyData: SAMPLE_WEEKLY,
      todayLog: saved.todayLog?.date === todayStr()
        ? saved.todayLog
        : makeTodayLog(),
    };
  } catch {
    return initialState;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        user: state.user,
        loggedIn: state.loggedIn,
        weightLog: state.weightLog,
        todayLog: state.todayLog,
      }));
    } catch {}
  }, [state.user, state.loggedIn, state.weightLog, state.todayLog]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
