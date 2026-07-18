// ============================================================
// LUNA - Sample Data & Mock State
// ============================================================

import { addDays, subDays, format, subMonths } from 'date-fns';
import type { 
  User, DailyLog, PeriodLog, Medication, JournalEntry, 
  InsightCard, Statistics, Notification, CycleData 
} from '../types';

const today = new Date();

export const sampleUser: User = {
  id: 'user_001',
  email: 'sofia@luna.app',
  name: 'Sofia',
  avatar: undefined,
  dateOfBirth: '1995-04-12',
  cycleLength: 29,
  periodLength: 5,
  lastPeriodStart: format(subDays(today, 14), 'yyyy-MM-dd'),
  mode: 'tracking',
  darkMode: false,
  notifications: true,
  units: 'metric',
  language: 'en',
};

export const computeCycleData = (user: User): CycleData => {
  const lastPeriodStart = new Date(user.lastPeriodStart);
  const currentDay = Math.floor((today.getTime() - lastPeriodStart.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const cycleDay = ((currentDay - 1) % user.cycleLength) + 1;
  
  let currentPhase: CycleData['currentPhase'];
  if (cycleDay <= user.periodLength) currentPhase = 'menstrual';
  else if (cycleDay <= 13) currentPhase = 'follicular';
  else if (cycleDay <= 16) currentPhase = 'ovulation';
  else currentPhase = 'luteal';

  const nextPeriodDate = addDays(lastPeriodStart, user.cycleLength);
  const ovulationDate = addDays(lastPeriodStart, 14);
  const fertileWindowStart = addDays(ovulationDate, -5);
  const fertileWindowEnd = addDays(ovulationDate, 1);
  const daysUntilPeriod = Math.ceil((nextPeriodDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const daysUntilOvulation = Math.ceil((ovulationDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  return {
    currentDay: cycleDay,
    currentPhase,
    cycleLength: user.cycleLength,
    periodLength: user.periodLength,
    nextPeriodDate: format(nextPeriodDate, 'yyyy-MM-dd'),
    ovulationDate: format(ovulationDate, 'yyyy-MM-dd'),
    fertileWindowStart: format(fertileWindowStart, 'yyyy-MM-dd'),
    fertileWindowEnd: format(fertileWindowEnd, 'yyyy-MM-dd'),
    daysUntilPeriod,
    daysUntilOvulation,
  };
};

export const sampleDailyLogs: DailyLog[] = [
  {
    id: 'log_001',
    userId: 'user_001',
    date: format(today, 'yyyy-MM-dd'),
    mood: 'happy',
    symptoms: ['fatigue', 'bloating'],
    waterIntake: 1400,
    waterGoal: 2000,
    sleepHours: 7.5,
    sleepQuality: 4,
    temperature: 36.6,
    weight: 62.5,
    notes: 'Feeling good today, a bit tired in the afternoon.',
  },
  {
    id: 'log_002',
    userId: 'user_001',
    date: format(subDays(today, 1), 'yyyy-MM-dd'),
    mood: 'neutral',
    symptoms: ['headache', 'fatigue'],
    waterIntake: 1800,
    waterGoal: 2000,
    sleepHours: 6,
    sleepQuality: 3,
    temperature: 36.4,
    weight: 62.3,
  },
  {
    id: 'log_003',
    userId: 'user_001',
    date: format(subDays(today, 2), 'yyyy-MM-dd'),
    mood: 'energetic',
    symptoms: [],
    waterIntake: 2200,
    waterGoal: 2000,
    sleepHours: 8,
    sleepQuality: 5,
    temperature: 36.5,
    weight: 62.4,
  },
  {
    id: 'log_004',
    userId: 'user_001',
    date: format(subDays(today, 3), 'yyyy-MM-dd'),
    mood: 'anxious',
    symptoms: ['cramps', 'back_pain', 'bloating'],
    flow: 'medium',
    waterIntake: 1600,
    waterGoal: 2000,
    sleepHours: 7,
    sleepQuality: 3,
    temperature: 36.3,
    weight: 63.1,
  },
];

export const samplePeriodLogs: PeriodLog[] = [
  {
    id: 'period_001',
    userId: 'user_001',
    startDate: format(subDays(today, 14), 'yyyy-MM-dd'),
    endDate: format(subDays(today, 9), 'yyyy-MM-dd'),
    flow: 'medium',
    bloodColor: 'dark_red',
    clotting: false,
    painLevel: 4,
    notes: 'Normal cycle, mild cramps on day 1-2.',
  },
  {
    id: 'period_002',
    userId: 'user_001',
    startDate: format(subDays(today, 43), 'yyyy-MM-dd'),
    endDate: format(subDays(today, 38), 'yyyy-MM-dd'),
    flow: 'heavy',
    bloodColor: 'dark_red',
    clotting: true,
    painLevel: 6,
    notes: 'Heavier than usual.',
  },
  {
    id: 'period_003',
    userId: 'user_001',
    startDate: format(subDays(today, 72), 'yyyy-MM-dd'),
    endDate: format(subDays(today, 67), 'yyyy-MM-dd'),
    flow: 'medium',
    bloodColor: 'bright_red',
    clotting: false,
    painLevel: 3,
    notes: 'Light cycle.',
  },
];

export const sampleMedications: Medication[] = [
  {
    id: 'med_001',
    userId: 'user_001',
    name: 'Iron Supplement',
    dosage: '65mg',
    frequency: 'daily',
    reminderTime: '09:00',
    startDate: format(subDays(today, 30), 'yyyy-MM-dd'),
    active: true,
  },
  {
    id: 'med_002',
    userId: 'user_001',
    name: 'Vitamin D3',
    dosage: '1000 IU',
    frequency: 'daily',
    reminderTime: '08:00',
    startDate: format(subDays(today, 60), 'yyyy-MM-dd'),
    active: true,
  },
  {
    id: 'med_003',
    userId: 'user_001',
    name: 'Ibuprofen',
    dosage: '400mg',
    frequency: 'as_needed',
    startDate: format(subDays(today, 90), 'yyyy-MM-dd'),
    active: true,
  },
];

export const sampleJournalEntries: JournalEntry[] = [
  {
    id: 'journal_001',
    userId: 'user_001',
    date: format(today, 'yyyy-MM-dd'),
    title: 'Feeling balanced today',
    content: 'Had a great morning yoga session. Feeling centered and calm. The weather is beautiful and I feel grateful for a new day. My energy levels have been consistently improving this week.',
    mood: 'happy',
    tags: ['yoga', 'gratitude', 'wellness'],
  },
  {
    id: 'journal_002',
    userId: 'user_001',
    date: format(subDays(today, 1), 'yyyy-MM-dd'),
    title: 'Post-workout reflection',
    content: 'Went for a 30-minute run in the park. Feeling accomplished! My body felt stronger than last week. I need to remember to stay hydrated more consistently.',
    mood: 'energetic',
    tags: ['running', 'fitness', 'goals'],
  },
  {
    id: 'journal_003',
    userId: 'user_001',
    date: format(subDays(today, 3), 'yyyy-MM-dd'),
    title: 'Tough day but pushing through',
    content: 'Had some cramps this morning but I managed through the day. Used a heating pad which helped a lot. Taking it easy tonight with a warm bath and herbal tea.',
    mood: 'neutral',
    tags: ['self-care', 'period'],
  },
];

export const sampleInsights: InsightCard[] = [
  {
    id: 'insight_001',
    type: 'pattern',
    title: 'Headaches before period',
    description: 'You typically experience headaches 1-2 days before your period starts. Consider taking preventive measures.',
    icon: '🧠',
    color: '#CDB4DB',
  },
  {
    id: 'insight_002',
    type: 'prediction',
    title: 'Sleep pattern noticed',
    description: 'You sleep 1.2 hours less during your luteal phase. Try going to bed 30 minutes earlier during this time.',
    icon: '😴',
    color: '#42A5F5',
  },
  {
    id: 'insight_003',
    type: 'health',
    title: 'Cycle regularity: Great!',
    description: 'Your average cycle length is 29 days and has been consistent for the past 3 months. Keep it up!',
    icon: '✨',
    color: '#F06292',
  },
  {
    id: 'insight_004',
    type: 'tip',
    title: 'Hydration tip',
    description: 'You drink more water during your follicular phase. Aim for 2L daily throughout your whole cycle.',
    icon: '💧',
    color: '#66BB6A',
  },
  {
    id: 'insight_005',
    type: 'pattern',
    title: 'Energy peaks at ovulation',
    description: 'Your mood and energy logs show you feel most energetic around day 14. Schedule important tasks then!',
    icon: '⚡',
    color: '#FFA726',
  },
];

export const sampleNotifications: Notification[] = [
  {
    id: 'notif_001',
    type: 'period',
    title: 'Period expected soon',
    message: 'Your period is expected in 15 days. Make sure you\'re prepared!',
    time: '09:00',
    read: false,
    date: format(today, 'yyyy-MM-dd'),
  },
  {
    id: 'notif_002',
    type: 'medication',
    title: 'Iron Supplement reminder',
    message: 'Time to take your Iron Supplement (65mg)',
    time: '09:00',
    read: true,
    date: format(today, 'yyyy-MM-dd'),
  },
  {
    id: 'notif_003',
    type: 'water',
    title: 'Stay hydrated!',
    message: 'You\'ve only had 1.4L today. Your goal is 2L. Drink up! 💧',
    time: '15:00',
    read: false,
    date: format(today, 'yyyy-MM-dd'),
  },
  {
    id: 'notif_004',
    type: 'ovulation',
    title: 'Fertile window approaching',
    message: 'Your fertile window starts in 2 days. Your ovulation is predicted on day 15.',
    time: '08:00',
    read: true,
    date: format(subDays(today, 1), 'yyyy-MM-dd'),
  },
];

export const generateMonthlyStats = () => {
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const date = subMonths(today, i);
    months.push({
      month: format(date, 'MMM'),
      length: Math.floor(Math.random() * 4) + 27,
      periodLength: Math.floor(Math.random() * 2) + 4,
    });
  }
  return months;
};

export const generateWeightHistory = () => {
  const data = [];
  for (let i = 29; i >= 0; i--) {
    const date = subDays(today, i);
    data.push({
      date: format(date, 'MMM dd'),
      weight: 62 + (Math.sin(i * 0.3) * 1.5),
      bmi: 21.5 + (Math.sin(i * 0.3) * 0.5),
    });
  }
  return data;
};

export const generateSleepHistory = () => {
  const data = [];
  for (let i = 13; i >= 0; i--) {
    const date = subDays(today, i);
    data.push({
      date: format(date, 'EEE'),
      hours: 6 + Math.random() * 2.5,
      quality: Math.floor(Math.random() * 3) + 3,
    });
  }
  return data;
};

export const generateWaterHistory = () => {
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(today, i);
    data.push({
      date: format(date, 'EEE'),
      intake: Math.floor(Math.random() * 800) + 1400,
      goal: 2000,
    });
  }
  return data;
};

export const generateMoodHistory = () => {
  const moods = ['happy', 'energetic', 'neutral', 'tired', 'anxious', 'sad', 'excited'];
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(today, i);
    data.push({
      date: format(date, 'EEE'),
      mood: moods[Math.floor(Math.random() * moods.length)],
      score: Math.floor(Math.random() * 4) + 3,
    });
  }
  return data;
};

export const sampleStatistics: Statistics = {
  averageCycleLength: 29,
  averagePeriodLength: 5,
  longestCycle: 32,
  shortestCycle: 26,
  totalCyclesTracked: 8,
  cycleHistory: generateMonthlyStats(),
  moodHistory: [],
  symptomFrequency: [
    { symptom: 'Fatigue', count: 18 },
    { symptom: 'Cramps', count: 12 },
    { symptom: 'Bloating', count: 10 },
    { symptom: 'Headache', count: 8 },
    { symptom: 'Back Pain', count: 7 },
    { symptom: 'Mood Swings', count: 6 },
  ],
  weightHistory: generateWeightHistory(),
  sleepHistory: generateSleepHistory(),
  waterHistory: generateWaterHistory(),
};

export const getPhaseInfo = (phase: string) => {
  const phases = {
    menstrual: {
      label: 'Menstrual Phase',
      shortLabel: 'Period',
      color: '#F06292',
      bg: 'rgba(240, 98, 146, 0.12)',
      description: 'Your period is here. Rest, stay hydrated, and be gentle with yourself.',
      emoji: '🌑',
      tips: ['Rest when needed', 'Use a heating pad', 'Eat iron-rich foods', 'Stay hydrated'],
    },
    follicular: {
      label: 'Follicular Phase',
      shortLabel: 'Follicular',
      color: '#66BB6A',
      bg: 'rgba(102, 187, 106, 0.12)',
      description: 'Energy is rising. Great time for new projects and social activities.',
      emoji: '🌒',
      tips: ['Start new projects', 'Exercise more', 'Eat light foods', 'Socialize'],
    },
    ovulation: {
      label: 'Ovulation Phase',
      shortLabel: 'Ovulation',
      color: '#42A5F5',
      bg: 'rgba(66, 165, 245, 0.12)',
      description: 'Peak fertility window. You may feel your best right now!',
      emoji: '🌕',
      tips: ['Peak energy time', 'Best for important meetings', 'High libido normal', 'Track temperature'],
    },
    luteal: {
      label: 'Luteal Phase',
      shortLabel: 'Luteal',
      color: '#CDB4DB',
      bg: 'rgba(205, 180, 219, 0.12)',
      description: 'Winding down. Focus on self-care and managing PMS symptoms.',
      emoji: '🌖',
      tips: ['Reduce caffeine', 'Manage stress', 'Eat complex carbs', 'Prioritize sleep'],
    },
  };
  return phases[phase as keyof typeof phases] || phases.follicular;
};

export const getMoodInfo = (mood: string) => {
  const moods = {
    happy: { label: 'Happy', emoji: '😊', color: '#FFA726' },
    excited: { label: 'Excited', emoji: '🤩', color: '#F06292' },
    romantic: { label: 'Romantic', emoji: '🥰', color: '#E91E8C' },
    neutral: { label: 'Neutral', emoji: '😐', color: '#90A4AE' },
    sad: { label: 'Sad', emoji: '😢', color: '#42A5F5' },
    crying: { label: 'Crying', emoji: '😭', color: '#5C6BC0' },
    angry: { label: 'Angry', emoji: '😠', color: '#EF5350' },
    anxious: { label: 'Anxious', emoji: '😰', color: '#AB47BC' },
    stressed: { label: 'Stressed', emoji: '😤', color: '#FF7043' },
    lonely: { label: 'Lonely', emoji: '🥺', color: '#78909C' },
    energetic: { label: 'Energetic', emoji: '⚡', color: '#66BB6A' },
    lazy: { label: 'Lazy', emoji: '😴', color: '#BDBDBD' },
    tired: { label: 'Tired', emoji: '🥱', color: '#8D6E63' },
  };
  return moods[mood as keyof typeof moods] || moods.neutral;
};

export const getSymptomInfo = (symptom: string) => {
  const symptoms = {
    cramps: { label: 'Cramps', emoji: '⚡', color: '#F06292' },
    back_pain: { label: 'Back Pain', emoji: '🔙', color: '#FF7043' },
    headache: { label: 'Headache', emoji: '🤕', color: '#CDB4DB' },
    migraine: { label: 'Migraine', emoji: '💫', color: '#7E57C2' },
    bloating: { label: 'Bloating', emoji: '🎈', color: '#FFA726' },
    acne: { label: 'Acne', emoji: '🔴', color: '#EF5350' },
    breast_tenderness: { label: 'Breast Tenderness', emoji: '💗', color: '#F48FB1' },
    fatigue: { label: 'Fatigue', emoji: '😴', color: '#90A4AE' },
    nausea: { label: 'Nausea', emoji: '🤢', color: '#66BB6A' },
    vomiting: { label: 'Vomiting', emoji: '🤮', color: '#4CAF50' },
    diarrhea: { label: 'Diarrhea', emoji: '🚽', color: '#8D6E63' },
    constipation: { label: 'Constipation', emoji: '😣', color: '#A1887F' },
    mood_swings: { label: 'Mood Swings', emoji: '🎭', color: '#AB47BC' },
    anxiety: { label: 'Anxiety', emoji: '😰', color: '#5C6BC0' },
    stress: { label: 'Stress', emoji: '😤', color: '#FF7043' },
    depression: { label: 'Depression', emoji: '💙', color: '#42A5F5' },
    cravings: { label: 'Cravings', emoji: '🍫', color: '#795548' },
    insomnia: { label: 'Insomnia', emoji: '🌙', color: '#1A237E' },
    dizziness: { label: 'Dizziness', emoji: '💫', color: '#9C27B0' },
    hot_flashes: { label: 'Hot Flashes', emoji: '🔥', color: '#FF5722' },
    fever: { label: 'Fever', emoji: '🤒', color: '#F44336' },
    spotting: { label: 'Spotting', emoji: '🩸', color: '#E91E63' },
  };
  return symptoms[symptom as keyof typeof symptoms] || { label: symptom, emoji: '•', color: '#90A4AE' };
};
