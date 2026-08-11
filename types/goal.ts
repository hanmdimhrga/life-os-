export type GoalCategory = 'study' | 'work' | 'health' | 'personal' | 'fitness' | 'faith' | 'development' | 'other';

export interface Goal {
  id: string;
  title: string;
  description: string;
  deadline: string; // ISO date string (YYYY-MM-DD)
  category: GoalCategory;
  progress: number; // percentage 0-100
  relatedHabitsCount: number;
  relatedTasksCount: number;
  createdAt: string;
  updatedAt: string;
}
