# ⚡ FitTrack — Weight Loss App

A full-featured calorie tracking and weight loss React app with:

- **Authentication** — Login, Sign Up, Forgot Password
- **Onboarding** — 7-step wizard with BMR/TDEE/calorie target calculation
- **Dashboard** — Calorie ring, macros, water tracker, quick add
- **Food Tracker** — Searchable database, meal sections, manual entry, saved meals
- **Activity Tracker** — Preset activities with duration picker, manual logging
- **Progress** — Weight & calorie charts (Recharts), weight log, goal progress
- **Profile** — BMR/TDEE/BMI display, editable info, settings toggles
- **Persistent storage** — All data saved to localStorage

---

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm

### Install & Run

```bash
cd fittrack
npm install
npm start
```

Opens at **http://localhost:3000**

### Build for Production

```bash
npm run build
```

Output in the `build/` folder — deploy to Netlify, Vercel, or any static host.

---

## 📁 Project Structure

```
fittrack/
├── public/
│   └── index.html
└── src/
    ├── App.jsx                        # Root router
    ├── index.js                       # Entry point
    ├── index.css                      # Global styles & design system
    ├── context/
    │   └── AppContext.jsx             # Global state (useReducer + localStorage)
    ├── utils/
    │   └── calculations.js            # BMR, TDEE, BMI, macros, helpers
    ├── hooks/
    │   └── useToast.js                # Toast notification hook
    └── components/
        ├── auth/
        │   ├── Login.jsx
        │   ├── Signup.jsx
        │   └── ForgotPassword.jsx
        ├── onboarding/
        │   └── Onboarding.jsx         # 7-step wizard
        ├── dashboard/
        │   └── Dashboard.jsx          # Calorie ring, macros, water, quick add
        ├── food/
        │   └── FoodTracker.jsx        # Meals, search, manual entry
        ├── activity/
        │   └── ActivityTracker.jsx    # Presets, duration picker, manual log
        ├── progress/
        │   └── ProgressTracker.jsx    # Charts, weight log, goal progress
        ├── profile/
        │   └── Profile.jsx            # Metrics, settings, edit modal
        └── shared/
            ├── BottomNav.jsx
            ├── Modal.jsx
            └── Toast.jsx
```

---

## 🧮 Calculations

| Formula | Details |
|---|---|
| **BMR (male)**   | `10×weight + 6.25×height − 5×age + 5` |
| **BMR (female)** | `10×weight + 6.25×height − 5×age − 161` |
| **TDEE**         | `BMR × activity multiplier` |
| **Daily Target** | `TDEE − 500 kcal` (safe deficit for ~0.5kg/week loss) |
| **BMI**          | `weight / (height/100)²` |

---

## 🔧 Extending the App

### Add a real food database (e.g. Open Food Facts API)
In `FoodTracker.jsx`, replace `FOOD_DATABASE` with an API call:

```js
const results = await fetch(
  `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${q}&json=1`
).then(r => r.json());
```

### Add a backend / user accounts
Replace the `localStorage` calls in `AppContext.jsx` with API calls to your backend (e.g. Firebase, Supabase, or a custom Node.js server).

### Convert to React Native
The logic (context, calculations, hooks) is fully reusable. Replace JSX components with React Native equivalents and swap CSS classes for StyleSheet objects.

---

## 📦 Dependencies

| Package | Purpose |
|---|---|
| `react` / `react-dom` | UI framework |
| `recharts` | Weight & calorie charts |
| `date-fns` | Date formatting helpers |
| `react-router-dom` | (included, ready for deep linking) |
