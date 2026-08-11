import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { goalStorage } from '@/services/storage/goalStorage';
import { Goal, GoalCategory } from '@/types';
import { idGenerator } from '@/utils/idGenerator';

export function useGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchGoals = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const data = await goalStorage.getGoals(user.uid);
    setGoals(data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const addGoal = async (title: string, description: string, deadline: string, category: GoalCategory) => {
    if (!user) return;
    const newGoal: Goal = {
      id: idGenerator.uuid(),
      title,
      description,
      deadline,
      category,
      progress: 0,
      relatedHabitsCount: 0,
      relatedTasksCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = await goalStorage.addGoal(user.uid, newGoal);
    setGoals([...updated]);
    return newGoal;
  };

  const updateGoal = async (goal: Goal) => {
    if (!user) return;
    const updated = await goalStorage.updateGoal(user.uid, goal);
    setGoals([...updated]);
  };

  const deleteGoal = async (goalId: string) => {
    if (!user) return;
    const updated = await goalStorage.deleteGoal(user.uid, goalId);
    setGoals([...updated]);
  };

  return {
    goals,
    loading,
    addGoal,
    updateGoal,
    deleteGoal,
    refreshGoals: fetchGoals,
  };
}
