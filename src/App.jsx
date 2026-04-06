import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { useToast } from './hooks/useToast';

import Toast from './components/shared/Toast';
import BottomNav from './components/shared/BottomNav';

import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import ForgotPassword from './components/auth/ForgotPassword';
import Onboarding from './components/onboarding/Onboarding';

import Dashboard from './components/dashboard/Dashboard';
import FoodTracker from './components/food/FoodTracker';
import ActivityTracker from './components/activity/ActivityTracker';
import ProgressTracker from './components/progress/ProgressTracker';
import Profile from './components/profile/Profile';

function AppInner() {
  const { state } = useApp();
  const { toast, showToast } = useToast();
  const { screen, appTab } = state;

  const renderScreen = () => {
    if (screen === 'login')   return <Login showToast={showToast} />;
    if (screen === 'signup')  return <Signup showToast={showToast} />;
    if (screen === 'forgot')  return <ForgotPassword showToast={showToast} />;
    if (screen === 'onboard') return <Onboarding showToast={showToast} />;

    if (screen === 'app') {
      return (
        <>
          {appTab === 'dashboard' && <Dashboard showToast={showToast} />}
          {appTab === 'food'      && <FoodTracker showToast={showToast} />}
          {appTab === 'activity'  && <ActivityTracker showToast={showToast} />}
          {appTab === 'progress'  && <ProgressTracker showToast={showToast} />}
          {appTab === 'profile'   && <Profile showToast={showToast} />}
          <BottomNav />
        </>
      );
    }

    return <Login showToast={showToast} />;
  };

  return (
    <>
      <Toast msg={toast.msg} show={toast.show} />
      {renderScreen()}
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
