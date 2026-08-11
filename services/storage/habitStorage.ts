import { storageHelper } from './asyncStorage';
import { Habit } from '@/types';

const HABITS_KEY_PREFIX = 'lifeos_habits_';

// Helper to calculate streaks for a habit based on completions dictionary
// completions key is YYYY-MM-DD
export function calculateStreak(completions: Record<string, boolean>): { current: number; best: number } {
  const dates = Object.keys(completions)
    .filter((d) => completions[d] === true)
    .sort();

  if (dates.length === 0) {
    return { current: 0, best: 0 };
  }

  let best = 0;
  let current = 0;
  let tempStreak = 0;

  // Let's analyze streaks.
  // We parse the sorted dates.
  const dateObjs = dates.map((d) => new Date(d + 'T00:00:00'));
  
  if (dateObjs.length > 0) {
    tempStreak = 1;
    best = 1;
    
    for (let i = 1; i < dateObjs.length; i++) {
      const diffTime = Math.abs(dateObjs[i].getTime() - dateObjs[i - 1].getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        tempStreak++;
      } else if (diffDays > 1) {
        if (tempStreak > best) {
          best = tempStreak;
        }
        tempStreak = 1;
      }
    }
    
    if (tempStreak > best) {
      best = tempStreak;
    }
  }

  // Calculate current streak.
  // Check if today is completed, or if yesterday was completed.
  const todayStr = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const hasToday = completions[todayStr] === true;
  const hasYesterday = completions[yesterdayStr] === true;

  if (!hasToday && !hasYesterday) {
    current = 0;
  } else {
    // There is a current streak. Count backwards from today (or yesterday).
    current = 0;
    const checkDate = new Date();
    if (!completions[todayStr] && completions[yesterdayStr]) {
      checkDate.setDate(checkDate.getDate() - 1);
    }
    
    let active = true;
    while (active) {
      const checkStr = checkDate.toISOString().split('T')[0];
      if (completions[checkStr] === true) {
        current++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        active = false;
      }
    }
  }

  return { current, best: Math.max(best, current) };
}

export const habitStorage = {
  async getHabits(userId: string): Promise<Habit[]> {
    const habits = await storageHelper.getItem<Habit[]>(`${HABITS_KEY_PREFIX}${userId}`);
    return habits || [];
  },

  async saveHabits(userId: string, habits: Habit[]): Promise<boolean> {
    return storageHelper.setItem<Habit[]>(`${HABITS_KEY_PREFIX}${userId}`, habits);
  },

  async addHabit(userId: string, habit: Habit): Promise<Habit[]> {
    const habits = await this.getHabits(userId);
    habits.push(habit);
    await this.saveHabits(userId, habits);
    return habits;
  },

  async updateHabit(userId: string, updatedHabit: Habit): Promise<Habit[]> {
    const habits = await this.getHabits(userId);
    const index = habits.findIndex((h) => h.id === updatedHabit.id);
    if (index !== -1) {
      habits[index] = updatedHabit;
      await this.saveHabits(userId, habits);
    }
    return habits;
  },

  async toggleHabitCompletion(userId: string, habitId: string, date: string): Promise<Habit[]> {
    const habits = await this.getHabits(userId);
    const index = habits.findIndex((h) => h.id === habitId);
    if (index !== -1) {
      const habit = habits[index];
      const completions = { ...habit.completions };
      
      completions[date] = !completions[date];
      
      const { current, best } = calculateStreak(completions);
      
      habits[index] = {
        ...habit,
        completions,
        currentStreak: current,
        bestStreak: best,
      };
      
      await this.saveHabits(userId, habits);
    }
    return habits;
  },

  async deleteHabit(userId: string, habitId: string): Promise<Habit[]> {
    const habits = await this.getHabits(userId);
    const filtered = habits.filter((h) => h.id !== habitId);
    await this.saveHabits(userId, filtered);
    return filtered;
  }
};
