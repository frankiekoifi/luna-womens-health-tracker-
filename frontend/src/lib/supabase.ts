/// <reference types="vite/client" />
// ==============================================================================
// SUPABASE CLIENT CONFIGURATION & DATABASE TYPING
// ==============================================================================

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

// Check environment variables or use fallback demo mode
export const getSupabaseConfig = (): SupabaseConfig => {
  const url = import.meta.env.VITE_SUPABASE_URL || 'https://demo-project.supabase.co';
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'demo-anon-key';
  return { url, anonKey };
};

export const isSupabaseConfigured = (): boolean => {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
};

// Database Schema Interfaces matching PostgreSQL schema
export interface DbUser {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  date_of_birth?: string;
  cycle_length: number;
  period_length: number;
  last_period_start: string;
  mode: 'tracking' | 'pregnancy' | 'ttc';
  dark_mode: boolean;
  notifications_enabled: boolean;
  units: 'metric' | 'imperial';
  language: string;
  created_at?: string;
  updated_at?: string;
}

export interface DbPeriodLog {
  id: string;
  user_id: string;
  start_date: string;
  end_date?: string;
  flow: 'spotting' | 'light' | 'medium' | 'heavy' | 'very_heavy';
  blood_color?: 'bright_red' | 'dark_red' | 'brown' | 'pink' | 'orange';
  clotting: boolean;
  pain_level: number;
  notes?: string;
  created_at?: string;
}

export interface DbDailyLog {
  id: string;
  user_id: string;
  log_date: string;
  mood?: string;
  symptoms: string[];
  flow?: string;
  temperature?: number;
  weight?: number;
  cervical_mucus?: string;
  water_intake: number;
  water_goal: number;
  sleep_hours?: number;
  sleep_quality?: number;
  intercourse: boolean;
  notes?: string;
}
