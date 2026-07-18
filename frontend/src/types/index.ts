// ============================================================
// LUNA - Type Definitions
// ============================================================

export type CyclePhase = "menstrual" | "follicular" | "ovulation" | "luteal";
export type FlowLevel =
  | "spotting"
  | "light"
  | "medium"
  | "heavy"
  | "very_heavy";
export type BloodColor =
  | "bright_red"
  | "dark_red"
  | "brown"
  | "pink"
  | "orange";
export type MucusType = "dry" | "sticky" | "creamy" | "watery" | "egg_white";
export type MoodType =
  | "happy"
  | "excited"
  | "romantic"
  | "neutral"
  | "sad"
  | "crying"
  | "angry"
  | "anxious"
  | "stressed"
  | "lonely"
  | "energetic"
  | "lazy"
  | "tired";

export type SymptomType =
  | "cramps"
  | "back_pain"
  | "headache"
  | "migraine"
  | "bloating"
  | "acne"
  | "breast_tenderness"
  | "fatigue"
  | "nausea"
  | "vomiting"
  | "diarrhea"
  | "constipation"
  | "mood_swings"
  | "anxiety"
  | "stress"
  | "depression"
  | "cravings"
  | "insomnia"
  | "dizziness"
  | "hot_flashes"
  | "fever"
  | "spotting";

export type ExerciseType =
  | "walking"
  | "yoga"
  | "running"
  | "cycling"
  | "swimming"
  | "gym"
  | "pilates"
  | "dance";

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  dateOfBirth?: string;
  cycleLength: number;
  periodLength: number;
  lastPeriodStart: string;
  mode: "tracking" | "pregnancy" | "ttc";
  darkMode: boolean;
  notifications: boolean;
  units: "metric" | "imperial";
  language: string;
}

export interface PeriodLog {
  id: string;
  userId: string;
  startDate: string;
  endDate?: string;
  flow: FlowLevel;
  bloodColor?: BloodColor;
  clotting: boolean;
  painLevel: number; // 0-10
  notes?: string;
}

export interface DailyLog {
  id: string;
  userId: string;
  date: string;
  mood?: MoodType;
  symptoms: SymptomType[];
  flow?: FlowLevel;
  temperature?: number;
  weight?: number;
  cervicalMucus?: MucusType;
  waterIntake: number; // ml
  waterGoal: number; // ml
  sleepHours?: number;
  sleepQuality?: number; // 1-5
  notes?: string;
  exercises?: ExerciseLog[];
  meals?: MealLog[];
  intercourseDates?: string[]; // Add this
  testReminder?: boolean;
}

export interface MealLog {
  id: string;
  name: string;
  calories: number;
  protein: number;
  time: string;
  emoji: string;
}

export interface ExerciseLog {
  id: string;
  type: ExerciseType;
  duration: number; // minutes
  calories?: number;
}

export interface Medication {
  id: string;
  userId: string;
  name: string;
  dosage: string;
  frequency: "daily" | "twice_daily" | "weekly" | "as_needed";
  reminderTime?: string;
  startDate: string;
  endDate?: string;
  active: boolean;
}

export interface JournalEntry {
  id: string;
  userId: string;
  date: string;
  title?: string;
  content: string;
  mood?: MoodType;
  tags: string[];
  photos?: string[];
}

export interface CycleData {
  currentDay: number;
  currentPhase: CyclePhase;
  cycleLength: number;
  periodLength: number;
  nextPeriodDate: string;
  ovulationDate: string;
  fertileWindowStart: string;
  fertileWindowEnd: string;
  daysUntilPeriod: number;
  daysUntilOvulation: number;
}

export interface WeightLog {
  date: string;
  weight: number;
  bmi?: number;
}

export interface TemperatureLog {
  date: string;
  temperature: number;
}

export interface InsightCard {
  id: string;
  type: "pattern" | "prediction" | "health" | "tip";
  title: string;
  description: string;
  icon: string;
  color: string;
}

export interface Notification {
  id: string;
  type:
    | "period"
    | "ovulation"
    | "medication"
    | "water"
    | "sleep"
    | "exercise"
    | "custom";
  title: string;
  message: string;
  time: string;
  read: boolean;
  date: string;
}

export interface Partner {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  sharedInfo: {
    currentCycle: boolean;
    periodCountdown: boolean;
    mood: boolean;
    symptoms: boolean;
  };
}

export interface Statistics {
  averageCycleLength: number;
  averagePeriodLength: number;
  longestCycle: number;
  shortestCycle: number;
  totalCyclesTracked: number;
  cycleHistory: { month: string; length: number }[];
  moodHistory: { date: string; mood: MoodType }[];
  symptomFrequency: { symptom: string; count: number }[];
  weightHistory: WeightLog[];
  sleepHistory: { date: string; hours: number; quality: number }[];
  waterHistory: { date: string; intake: number; goal: number }[];
}

export type AppPage =
  | "home"
  | "calendar"
  | "log"
  | "symptoms"
  | "mood"
  | "journal"
  | "medication"
  | "water"
  | "sleep"
  | "weight"
  | "temperature"
  | "exercise"
  | "nutrition"
  | "insights"
  | "statistics"
  | "settings"
  | "profile"
  | "notifications"
  | "partner"
  | "pregnancy"
  | "ttc"
  | "forher"
  | "search"
  | "login"
  | "register"
  | "onboarding";
