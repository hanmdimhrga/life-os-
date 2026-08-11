import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { habitStorage } from '@/services/storage/habitStorage';
import { Habit, HabitFrequency } from '@/types';
import { idGenerator } from '@/utils/idGenerator';

export function useHabits() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHabits = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const data = await habitStorage.getHabits(user.uid);
    setHabits(data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  const addHabit = async (
    name: string,
    frequency: HabitFrequency,
    preferredTime: string,
    reminderEnabled: boolean,
    goalId?: string
  ) => {
    if (!user) return;
    const newHabit: Habit = {
      id: idGenerator.uuid(),
      name,
      frequency,
      preferredTime,
      reminderEnabled,
      goalId,
      completions: {},
      currentStreak: 0,
      bestStreak: 0,
      createdAt: new Date().toISOString(),
    };
    const updated = await habitStorage.addHabit(user.uid, newHabit);
    setHabits([...updated]);
    return newHabit;
  };

  const updateHabit = async (habit: Habit) => {
    if (!user) return;
    const updated = await habitStorage.updateHabit(user.uid, habit);
    setHabits([...updated]);
  };

  const toggleHabit = async (habitId: string, date: string) => {
    if (!user) return;
    const updated = await habitStorage.toggleHabitCompletion(user.uid, habitId, date);
    setHabits([...updated]);
  };

  const deleteHabit = async (habitId: string) => {
    if (!user) return;
    const updated = await habitStorage.deleteHabit(user.uid, habitId);
    setHabits([...updated]);
  };

  return {
    habits,
    loading,
    addHabit,
    updateHabit,
    toggleHabit,
    deleteHabit,
    refreshHabits: fetchHabits,
  };
}
