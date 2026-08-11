export type HabitFrequency = 'daily' | 'weekdays' | 'weekends' | 'custom';

export interface Habit {
  id: string;
  name: string;
  frequency: HabitFrequency;
  preferredTime: string; // e.g. "08:00"
  reminderEnabled: boolean;
  goalId?: string; // Optional linked goal ID
  completions: Record<string, boolean>; // key is date YYYY-MM-DD, value is true/false
  currentStreak: number;
  bestStreak: number;
  createdAt: string;
}
