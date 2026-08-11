import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { reviewStorage } from '@/services/storage/reviewStorage';
import { DailyReview } from '@/types';

export function useReview(date: string) {
  const { user } = useAuth();
  const [review, setReview] = useState<DailyReview | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchReview = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const data = await reviewStorage.getReview(user.uid, date);
    setReview(data);
    setLoading(false);
  }, [user, date]);

  useEffect(() => {
    fetchReview();
  }, [fetchReview, date]);

  const saveReview = async (
    completedTasks: string[],
    missedTasks: string[],
    distractionsRating: number,
    distractionsNotes: string,
    tomorrowChanges: string,
    score: number
  ) => {
    if (!user) return;
    
    const newReview: DailyReview = {
      id: date,
      date,
      completedTasks,
      missedTasks,
      distractionsRating,
      distractionsNotes,
      tomorrowChanges,
      score,
      createdAt: new Date().toISOString(),
    };

    const success = await reviewStorage.saveReview(user.uid, newReview);
    if (success) {
      setReview(newReview);
    }
    return success;
  };

  return {
    review,
    loading,
    saveReview,
    refreshReview: fetchReview,
  };
}
