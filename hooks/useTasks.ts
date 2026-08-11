import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { taskStorage } from '@/services/storage/taskStorage';
import { Task, TaskCategory, TaskPriority } from '@/types';
import { idGenerator } from '@/utils/idGenerator';

export function useTasks(date: string) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const allTasks = await taskStorage.getTasks(user.uid);
    // Filter tasks specific to the selected date and sort them by order
    const filtered = allTasks
      .filter((t) => t.date === date)
      .sort((a, b) => a.order - b.order);
    setTasks(filtered);
    setLoading(false);
  }, [user, date]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks, date]);

  const addTask = async (
    title: string,
    category: TaskCategory,
    estimatedMinutes: number,
    priority: TaskPriority,
    scheduledTime?: string,
    goalId?: string
  ) => {
    if (!user) return;
    
    // Get all tasks to calculate next order index
    const allTasks = await taskStorage.getTasks(user.uid);
    const dateTasks = allTasks.filter((t) => t.date === date);
    const maxOrder = dateTasks.reduce((max, t) => (t.order > max ? t.order : max), -1);

    const newTask: Task = {
      id: idGenerator.uuid(),
      title,
      category,
      estimatedMinutes,
      priority,
      scheduledTime,
      completed: false,
      date,
      order: maxOrder + 1,
      goalId,
      createdAt: new Date().toISOString(),
    };

    await taskStorage.addTask(user.uid, newTask);
    
    // Refresh local list
    await fetchTasks();
    return newTask;
  };

  const updateTask = async (task: Task) => {
    if (!user) return;
    await taskStorage.updateTask(user.uid, task);
    await fetchTasks();
  };

  const toggleTask = async (taskId: string) => {
    if (!user) return;
    await taskStorage.toggleTaskCompletion(user.uid, taskId);
    await fetchTasks();
  };

  const deleteTask = async (taskId: string) => {
    if (!user) return;
    await taskStorage.deleteTask(user.uid, taskId);
    await fetchTasks();
  };

  const reorder = async (newOrderList: Task[]) => {
    if (!user) return;
    
    // Create map of updated orders
    const reordered = newOrderList.map((t, idx) => ({
      ...t,
      order: idx,
    }));
    
    await taskStorage.reorderTasks(user.uid, reordered);
    setTasks(reordered);
  };

  return {
    tasks,
    loading,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    reorder,
    refreshTasks: fetchTasks,
  };
}
