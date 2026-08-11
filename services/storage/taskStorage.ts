import { storageHelper } from './asyncStorage';
import { Task } from '@/types';

const TASKS_KEY_PREFIX = 'lifeos_tasks_';

export const taskStorage = {
  async getTasks(userId: string): Promise<Task[]> {
    const tasks = await storageHelper.getItem<Task[]>(`${TASKS_KEY_PREFIX}${userId}`);
    return tasks || [];
  },

  async saveTasks(userId: string, tasks: Task[]): Promise<boolean> {
    return storageHelper.setItem<Task[]>(`${TASKS_KEY_PREFIX}${userId}`, tasks);
  },

  async addTask(userId: string, task: Task): Promise<Task[]> {
    const tasks = await this.getTasks(userId);
    tasks.push(task);
    await this.saveTasks(userId, tasks);
    return tasks;
  },

  async updateTask(userId: string, updatedTask: Task): Promise<Task[]> {
    const tasks = await this.getTasks(userId);
    const index = tasks.findIndex((t) => t.id === updatedTask.id);
    if (index !== -1) {
      tasks[index] = updatedTask;
      await this.saveTasks(userId, tasks);
    }
    return tasks;
  },

  async toggleTaskCompletion(userId: string, taskId: string): Promise<Task[]> {
    const tasks = await this.getTasks(userId);
    const index = tasks.findIndex((t) => t.id === taskId);
    if (index !== -1) {
      const task = tasks[index];
      const completed = !task.completed;
      tasks[index] = {
        ...task,
        completed,
        completedAt: completed ? new Date().toISOString() : undefined,
      };
      await this.saveTasks(userId, tasks);
    }
    return tasks;
  },

  async deleteTask(userId: string, taskId: string): Promise<Task[]> {
    const tasks = await this.getTasks(userId);
    const filtered = tasks.filter((t) => t.id !== taskId);
    await this.saveTasks(userId, filtered);
    return filtered;
  },

  // Batch update orders (for drag & drop / reordering list)
  async reorderTasks(userId: string, reorderedTasks: Task[]): Promise<Task[]> {
    const allTasks = await this.getTasks(userId);
    
    // Update order in main database list
    const updated = allTasks.map((t) => {
      const match = reorderedTasks.find((rt) => rt.id === t.id);
      return match ? { ...t, order: match.order } : t;
    });

    await this.saveTasks(userId, updated);
    return updated;
  }
};
