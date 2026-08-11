export type TaskCategory = 'study' | 'work' | 'health' | 'personal' | 'other';
export type TaskPriority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  estimatedMinutes: number; // estimated duration in minutes
  priority: TaskPriority;
  scheduledTime?: string; // Optional preferred schedule time e.g. "09:00"
  completed: boolean;
  completedAt?: string;
  date: string; // Target date YYYY-MM-DD
  order: number; // For manual reordering
  goalId?: string; // Optional linked goal ID
  createdAt: string;
}
