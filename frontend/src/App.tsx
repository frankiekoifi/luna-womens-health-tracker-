// ============================================================
// LUNA — Period & Women's Health Tracker
// Main App Entry Point
// ============================================================

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import OnboardingPage from './pages/onboarding/OnboardingPage';

// Main Pages
import HomePage from './pages/home/HomePage';
import CalendarPage from './pages/calendar/CalendarPage';
import PeriodLogPage from './pages/log/PeriodLogPage';
import SymptomsPage from './pages/symptoms/SymptomsPage';
import MoodPage from './pages/mood/MoodPage';
import JournalPage from './pages/journal/JournalPage';
import StatisticsPage from './pages/statistics/StatisticsPage';
import InsightsPage from './pages/insights/InsightsPage';

// Health Tracking
import WaterPage from './pages/water/WaterPage';
import SleepPage from './pages/sleep/SleepPage';
import WeightPage from './pages/weight/WeightPage';
import TemperaturePage from './pages/temperature/TemperaturePage';
import ExercisePage from './pages/exercise/ExercisePage';
import NutritionPage from './pages/nutrition/NutritionPage';
import MedicationPage from './pages/medication/MedicationPage';

// Special Modes
import PregnancyPage from './pages/pregnancy/PregnancyPage';
import TTCPage from './pages/ttc/TTCPage';
import PartnerPage from './pages/partner/PartnerPage';
import ForHerPage from './pages/forher/ForHerPage';

// User
import ProfilePage from './pages/profile/ProfilePage';
import SettingsPage from './pages/settings/SettingsPage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import SearchPage from './pages/search/SearchPage';

// ─── Router ──────────────────────────────────────────────────────────────────

const AppRouter: React.FC = () => {
  const { currentPage, isAuthenticated } = useApp();

  // Auth guard
  if (!isAuthenticated) {
    if (currentPage === 'register') return <RegisterPage />;
    return <LoginPage />;
  }

  // Onboarding
  if (currentPage === 'onboarding') return <OnboardingPage />;

  // Main app routes
  switch (currentPage) {
    case 'home':         return <HomePage />;
    case 'calendar':     return <CalendarPage />;
    case 'log':          return <PeriodLogPage />;
    case 'symptoms':     return <SymptomsPage />;
    case 'mood':         return <MoodPage />;
    case 'journal':      return <JournalPage />;
    case 'statistics':   return <StatisticsPage />;
    case 'insights':     return <InsightsPage />;
    case 'water':        return <WaterPage />;
    case 'sleep':        return <SleepPage />;
    case 'weight':       return <WeightPage />;
    case 'temperature':  return <TemperaturePage />;
    case 'exercise':     return <ExercisePage />;
    case 'nutrition':    return <NutritionPage />;
    case 'medication':   return <MedicationPage />;
    case 'pregnancy':    return <PregnancyPage />;
    case 'ttc':          return <TTCPage />;
    case 'partner':      return <PartnerPage />;
    case 'forher':       return <ForHerPage />;
    case 'profile':      return <ProfilePage />;
    case 'settings':     return <SettingsPage />;
    case 'notifications':return <NotificationsPage />;
    case 'search':       return <SearchPage />;
    default:             return <HomePage />;
  }
};

// ─── Root App ─────────────────────────────────────────────────────────────────

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
};

export default App;
