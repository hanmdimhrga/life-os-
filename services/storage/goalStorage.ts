import { storageHelper } from './asyncStorage';
import { Goal } from '@/types';

const GOALS_KEY_PREFIX = 'lifeos_goals_';

export const goalStorage = {
  async getGoals(userId: string): Promise<Goal[]> {
    const goals = await storageHelper.getItem<Goal[]>(`${GOALS_KEY_PREFIX}${userId}`);
    return goals || [];
  },

  async saveGoals(userId: string, goals: Goal[]): Promise<boolean> {
    return storageHelper.setItem<Goal[]>(`${GOALS_KEY_PREFIX}${userId}`, goals);
  },

  async addGoal(userId: string, goal: Goal): Promise<Goal[]> {
    const goals = await this.getGoals(userId);
    goals.push(goal);
    await this.saveGoals(userId, goals);
    return goals;
  },

  async updateGoal(userId: string, updatedGoal: Goal): Promise<Goal[]> {
    const goals = await this.getGoals(userId);
    const index = goals.findIndex((g) => g.id === updatedGoal.id);
    if (index !== -1) {
      goals[index] = { ...updatedGoal, updatedAt: new Date().toISOString() };
      await this.saveGoals(userId, goals);
    }
    return goals;
  },

  async deleteGoal(userId: string, goalId: string): Promise<Goal[]> {
    const goals = await this.getGoals(userId);
    const filtered = goals.filter((g) => g.id !== goalId);
    await this.saveGoals(userId, filtered);
    return filtered;
  }
};
