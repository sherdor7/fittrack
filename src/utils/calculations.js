// BMR using Mifflin-St Jeor equation
export function calcBMR({ weight, height, age, gender }) {
  const base = 10 * weight + 6.25 * height - 5 * age;
  return Math.round(gender === 'male' ? base + 5 : base - 161);
}

// TDEE from BMR × activity multiplier
export function calcTDEE(bmr, activityLevel) {
  const multipliers = {
    sedentary:  1.2,
    light:      1.375,
    moderate:   1.55,
    active:     1.725,
    veryActive: 1.9,
  };
  return Math.round(bmr * (multipliers[activityLevel] || 1.55));
}

// BMI
export function calcBMI(weight, height) {
  return (weight / Math.pow(height / 100, 2)).toFixed(1);
}

export function bmiCategory(bmi) {
  const b = parseFloat(bmi);
  if (b < 18.5) return { label: 'Underweight', color: 'var(--accent2)' };
  if (b < 25)   return { label: 'Normal',      color: 'var(--accent)' };
  if (b < 30)   return { label: 'Overweight',  color: 'var(--amber)' };
  return              { label: 'Obese',         color: 'var(--accent3)' };
}

// Today as YYYY-MM-DD
export function todayStr() {
  return new Date().toISOString().split('T')[0];
}

// Format date for display
export function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Calories from meals object
export function totalCaloriesIn(meals) {
  return Object.values(meals)
    .flat()
    .reduce((sum, item) => sum + (item.cal || 0), 0);
}

export function totalCaloriesOut(activities) {
  return activities.reduce((sum, a) => sum + (a.kcal || 0), 0);
}

export function totalMacros(meals) {
  const all = Object.values(meals).flat();
  return {
    protein: all.reduce((s, i) => s + (i.protein || 0), 0),
    carbs:   all.reduce((s, i) => s + (i.carbs   || 0), 0),
    fat:     all.reduce((s, i) => s + (i.fat     || 0), 0),
  };
}

// Unique ID for new items
let _id = Date.now();
export function uid() { return ++_id; }

// Greeting by hour
export function greeting() {
  const h = new Date().getHours();
  if (h < 5)  return 'Good night';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// Weight change formatted
export function weightChange(current, previous) {
  if (previous == null) return null;
  const diff = (current - previous).toFixed(1);
  return { diff, positive: diff > 0 };
}

// Activity level label
export function activityLabel(level) {
  const map = {
    sedentary:  'Sedentary',
    light:      'Lightly Active',
    moderate:   'Moderately Active',
    active:     'Very Active',
    veryActive: 'Extra Active',
  };
  return map[level] || level;
}
