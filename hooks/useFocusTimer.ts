import { useState, useEffect, useRef, useCallback } from 'react';
import * as Haptics from 'expo-haptics';

interface FocusTimerHook {
  secondsRemaining: number;
  totalDurationSeconds: number;
  isActive: boolean;
  isPaused: boolean;
  progress: number; // 0 to 1
  startTimer: (minutes: number) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => void;
  formattedTime: string;
}

export function useFocusTimer(onComplete?: (minutes: number) => void): FocusTimerHook {
  const [totalDurationSeconds, setTotalDurationSeconds] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const expectedEndRef = useRef<number | null>(null);

  const clearCurrentInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const handleTimerComplete = useCallback(() => {
    clearCurrentInterval();
    setIsActive(false);
    setIsPaused(false);
    
    // Calculate total minutes elapsed
    const minutesCompleted = Math.round(totalDurationSeconds / 60);

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    if (onComplete) {
      onComplete(minutesCompleted);
    }
  }, [clearCurrentInterval, totalDurationSeconds, onComplete]);

  // Main tick function
  const tick = useCallback(() => {
    if (!expectedEndRef.current) return;
    
    const now = Date.now();
    const remaining = Math.max(0, Math.round((expectedEndRef.current - now) / 1000));
    
    setSecondsRemaining(remaining);

    if (remaining <= 0) {
      handleTimerComplete();
    }
  }, [handleTimerComplete]);

  const startTimer = useCallback((minutes: number) => {
    clearCurrentInterval();
    
    const seconds = minutes * 60;
    setTotalDurationSeconds(seconds);
    setSecondsRemaining(seconds);
    setIsActive(true);
    setIsPaused(false);

    startTimeRef.current = Date.now();
    expectedEndRef.current = Date.now() + seconds * 1000;

    intervalRef.current = setInterval(tick, 1000);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [clearCurrentInterval, tick]);

  const pauseTimer = useCallback(() => {
    if (!isActive || isPaused) return;
    clearCurrentInterval();
    setIsPaused(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [isActive, isPaused, clearCurrentInterval]);

  const resumeTimer = useCallback(() => {
    if (!isActive || !isPaused) return;
    
    expectedEndRef.current = Date.now() + secondsRemaining * 1000;
    intervalRef.current = setInterval(tick, 1000);
    setIsPaused(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [isActive, isPaused, secondsRemaining, tick]);

  const stopTimer = useCallback(() => {
    clearCurrentInterval();
    setIsActive(false);
    setIsPaused(false);
    setSecondsRemaining(0);
    setTotalDurationSeconds(0);
    startTimeRef.current = null;
    expectedEndRef.current = null;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }, [clearCurrentInterval]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      clearCurrentInterval();
    };
  }, [clearCurrentInterval]);

  // Formatted string MM:SS
  const formatTime = () => {
    const mins = Math.floor(secondsRemaining / 60);
    const secs = secondsRemaining % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const progress = totalDurationSeconds > 0 
    ? (totalDurationSeconds - secondsRemaining) / totalDurationSeconds 
    : 0;

  return {
    secondsRemaining,
    totalDurationSeconds,
    isActive,
    isPaused,
    progress,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    formattedTime: formatTime(),
  };
}
