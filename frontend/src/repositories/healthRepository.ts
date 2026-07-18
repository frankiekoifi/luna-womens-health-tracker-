// ==============================================================================
// REPOSITORY PATTERN — HEALTH DATA ACCESS LAYER
// Provides abstraction over Supabase REST / Local Fallback
// ==============================================================================

import type { User, PeriodLog, DailyLog, Medication, JournalEntry } from '../types';
import { isSupabaseConfigured, getSupabaseConfig } from '../lib/supabase';

export class HealthRepository {
  private static config = getSupabaseConfig();

  /**
   * Fetch current user profile
   */
  static async getUserProfile(userId: string): Promise<User | null> {
    if (!isSupabaseConfigured()) return null;

    try {
      const response = await fetch(`${this.config.url}/rest/v1/users?id=eq.${userId}&select=*`, {
        headers: {
          'apikey': this.config.anonKey,
          'Authorization': `Bearer ${this.config.anonKey}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch user');
      const data = await response.json();
      return data[0] || null;
    } catch (err) {
      console.error('Error fetching user profile:', err);
      return null;
    }
  }

  /**
   * Sync daily log to backend
   */
  static async syncDailyLog(log: DailyLog): Promise<boolean> {
    if (!isSupabaseConfigured()) return true; // Fallback succeed

    try {
      const payload = {
        user_id: log.userId,
        log_date: log.date,
        mood: log.mood,
        symptoms: log.symptoms,
        flow: log.flow,
        temperature: log.temperature,
        weight: log.weight,
        cervical_mucus: log.cervicalMucus,
        water_intake: log.waterIntake,
        water_goal: log.waterGoal,
        sleep_hours: log.sleepHours,
        sleep_quality: log.sleepQuality,
        notes: log.notes,
      };

      const response = await fetch(`${this.config.url}/rest/v1/daily_logs`, {
        method: 'POST',
        headers: {
          'apikey': this.config.anonKey,
          'Authorization': `Bearer ${this.config.anonKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates',
        },
        body: JSON.stringify(payload),
      });

      return response.ok;
    } catch (err) {
      console.error('Failed to sync daily log:', err);
      return false;
    }
  }

  /**
   * Sync period log to backend
   */
  static async createPeriodLog(log: PeriodLog): Promise<boolean> {
    if (!isSupabaseConfigured()) return true;

    try {
      const payload = {
        id: log.id,
        user_id: log.userId,
        start_date: log.startDate,
        end_date: log.endDate,
        flow: log.flow,
        blood_color: log.bloodColor,
        clotting: log.clotting,
        pain_level: log.painLevel,
        notes: log.notes,
      };

      const response = await fetch(`${this.config.url}/rest/v1/period_logs`, {
        method: 'POST',
        headers: {
          'apikey': this.config.anonKey,
          'Authorization': `Bearer ${this.config.anonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      return response.ok;
    } catch (err) {
      console.error('Failed to create period log:', err);
      return false;
    }
  }

  /**
   * Sync medication
   */
  static async saveMedication(med: Medication): Promise<boolean> {
    if (!isSupabaseConfigured()) return true;
    try {
      const response = await fetch(`${this.config.url}/rest/v1/medications`, {
        method: 'POST',
        headers: {
          'apikey': this.config.anonKey,
          'Authorization': `Bearer ${this.config.anonKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          id: med.id,
          user_id: med.userId,
          name: med.name,
          dosage: med.dosage,
          frequency: med.frequency,
          reminder_time: med.reminderTime,
          start_date: med.startDate,
          end_date: med.endDate,
          active: med.active,
        }),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Sync journal entry
   */
  static async saveJournalEntry(entry: JournalEntry): Promise<boolean> {
    if (!isSupabaseConfigured()) return true;
    try {
      const response = await fetch(`${this.config.url}/rest/v1/journal_entries`, {
        method: 'POST',
        headers: {
          'apikey': this.config.anonKey,
          'Authorization': `Bearer ${this.config.anonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: entry.id,
          user_id: entry.userId,
          entry_date: entry.date,
          title: entry.title,
          content: entry.content,
          mood: entry.mood,
          tags: entry.tags,
          photos_urls: entry.photos || [],
        }),
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
