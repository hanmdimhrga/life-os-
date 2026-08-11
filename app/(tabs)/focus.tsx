import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { ProgressRing } from '@/components/ProgressRing';
import { useFocusTimer } from '@/hooks/useFocusTimer';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/contexts/AuthContext';
import { dateUtils } from '@/utils/dateUtils';
import { colors, radius, spacing, typography, shadows } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { reviewStorage } from '@/services/storage/asyncStorage';

const PRESETS = [
  { label: 'Pomodoro', mins: 25, desc: 'Ideal for rapid execution blocks.' },
  { label: 'Deep Focus', mins: 45, desc: 'Great for cognitive design work.' },
  { label: 'Extreme', mins: 60, desc: 'For writing or deep research tasks.' },
];

export default function FocusScreen() {
  const params = useLocalSearchParams<{ taskId?: string; title?: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const todayStr = dateUtils.getTodayString();

  const { tasks, toggleTask } = useTasks(todayStr);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [customMins, setCustomMins] = useState('15');
  const [showCompletion, setShowCompletion] = useState(false);
  const [focusMinutesLogged, setFocusMinutesLogged] = useState(0);

  // Load params if passed from Dashboard "Start Focus"
  useEffect(() => {
    if (params?.taskId) {
      setSelectedTaskId(params.taskId);
    }
  }, [params]);

  const handleTimerComplete = async (minutes: number) => {
    setFocusMinutesLogged(minutes);
    setShowCompletion(true);

    if (user) {
      // 1. Log focus minutes in AsyncStorage daily logs
      const key = `lifeos_focus_minutes_${user.uid}_${todayStr}`;
      const existing = await reviewStorage.getItem<number>(key) || 0;
      await reviewStorage.setItem(key, existing + minutes);

      // 2. Mark task completed if one was selected
      if (selectedTaskId) {
        await toggleTask(selectedTaskId);
      }
    }
  };

  const {
    secondsRemaining,
    totalDurationSeconds,
    isActive,
    isPaused,
    progress,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    formattedTime,
  } = useFocusTimer(handleTimerComplete);

  const activeTask = tasks.find((t) => t.id === selectedTaskId);

  const startPreset = (mins: number) => {
    startTimer(mins);
  };

  const startCustom = () => {
    const mins = parseInt(customMins);
    if (isNaN(mins) || mins <= 0 || mins > 240) {
      Alert.alert('Error', 'Please enter a duration between 1 and 240 minutes.');
      return;
    }
    startTimer(mins);
  };

  const handleStop = () => {
    Alert.alert('Quit Focus Session?', 'Your current session progress will not be logged.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Quit Session', style: 'destructive', onPress: stopTimer },
    ]);
  };

  const handleCompleteClose = () => {
    setShowCompletion(false);
    setSelectedTaskId(null);
    setFocusMinutesLogged(0);
    router.push('/(tabs)');
  };

  // 1. COMPLETION STATE SCREEN
  if (showCompletion) {
    return (
      <ScreenContainer centered padded>
        <View style={styles.completeContainer}>
          <View style={styles.iconOuter}>
            <Ionicons name="trophy" size={48} color={colors.primary} />
          </View>
          <Text style={styles.completeTitle}>Session Complete!</Text>
          <Text style={styles.completeSubtitle}>
            You successfully logged {focusMinutesLogged} minutes of distraction-free deep work.
          </Text>
          {activeTask && (
            <Card style={styles.completedTaskCard}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={styles.completedTaskText}>{activeTask.title}</Text>
            </Card>
          )}
          <Button title="Continue to Dashboard" onPress={handleCompleteClose} style={styles.completeBtn} />
        </View>
      </ScreenContainer>
    );
  }

  // 2. ACTIVE RUNNING TIMER SCREEN
  if (isActive) {
    return (
      <ScreenContainer centered padded>
        <View style={styles.activeWrapper}>
          <View style={styles.distractionNotice}>
            <Ionicons name="notifications-off-outline" size={16} color={colors.primary} />
            <Text style={styles.distractionNoticeText}>Minimize distractions. Phone face down.</Text>
          </View>

          {activeTask && (
            <Text style={styles.activeTaskTitle} numberOfLines={2}>
              Focusing on: {activeTask.title}
            </Text>
          )}

          <View style={styles.timerRingWrapper}>
            <ProgressRing
              progress={progress}
              size={220}
              strokeWidth={10}
              color={colors.primary}
              showText={false}
            />
            <View style={styles.timeLabelContainer}>
              <Text style={styles.timeDigits}>{formattedTime}</Text>
              <Text style={styles.timeSubtext}>{isPaused ? 'PAUSED' : 'DEEP FOCUS'}</Text>
            </View>
          </View>

          <View style={styles.activeControls}>
            {isPaused ? (
              <Button
                title="Resume Session"
                onPress={resumeTimer}
                style={styles.controlBtnPrimary}
                icon={<Ionicons name="play" size={18} color={colors.white} />}
              />
            ) : (
              <Button
                title="Pause"
                variant="secondary"
                onPress={pauseTimer}
                style={styles.controlBtnSecondary}
                icon={<Ionicons name="pause" size={18} color={colors.text} />}
              />
            )}
            <Button
              title="Stop"
              variant="ghost"
              onPress={handleStop}
              style={styles.controlBtnGhost}
              textStyle={{ color: colors.error }}
            />
          </View>
        </View>
      </ScreenContainer>
    );
  }

  // 3. PRESET SELECTOR / SETUP MODE SCREEN
  return (
    <ScreenContainer padded={false}>
      <View style={styles.header}>
        <Text style={styles.titleLabel}>Focus Mode</Text>
        <Text style={styles.dateSubtitle}>Establish distraction-free time windows</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Task Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Select Target Task (optional)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tasksRow}>
            {tasks.filter((t) => !t.completed).length === 0 ? (
              <Card style={styles.noTasksFocus}>
                <Text style={styles.noTasksFocusText}>No pending tasks scheduled today.</Text>
              </Card>
            ) : (
              tasks
                .filter((t) => !t.completed)
                .map((task) => {
                  const selected = selectedTaskId === task.id;
                  return (
                    <TouchableOpacity
                      key={task.id}
                      style={[styles.taskFocusChip, selected && styles.taskFocusChipSelected]}
                      onPress={() => setSelectedTaskId(selected ? null : task.id)}
                    >
                      <Text style={[styles.taskFocusChipText, selected && styles.taskFocusChipTextSelected]}>
                        {task.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })
            )}
          </ScrollView>
        </View>

        {/* Focus Duration presets */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Choose Duration Preset</Text>
          <View style={styles.presetsList}>
            {PRESETS.map((preset) => (
              <TouchableOpacity
                key={preset.mins}
                style={styles.presetCard}
                onPress={() => startPreset(preset.mins)}
              >
                <View style={styles.presetLeft}>
                  <Text style={styles.presetMins}>{preset.mins}m</Text>
                  <View>
                    <Text style={styles.presetName}>{preset.label}</Text>
                    <Text style={styles.presetDesc}>{preset.desc}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.primary} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Custom Duration Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Or Set Custom Duration</Text>
          <Card style={styles.customCard}>
            <View style={styles.customRow}>
              <View style={styles.customInputWrapper}>
                <TextInput
                  style={styles.customInput}
                  value={customMins}
                  onChangeText={setCustomMins}
                  keyboardType="number-pad"
                  maxLength={3}
                />
                <Text style={styles.customInputLabel}>minutes</Text>
              </View>
              <Button title="Start Custom" onPress={startCustom} style={styles.customBtn} />
            </View>
          </Card>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: 4,
  },
  titleLabel: {
    ...typography.title,
    color: colors.text,
  },
  dateSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.text,
  },
  tasksRow: {
    gap: 10,
    paddingVertical: 4,
  },
  taskFocusChip: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    paddingVertical: 10,
    paddingHorizontal: 16,
    maxWidth: 200,
  },
  taskFocusChipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryMuted,
  },
  taskFocusChipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  taskFocusChipTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  noTasksFocus: {
    backgroundColor: colors.card,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  noTasksFocusText: {
    ...typography.caption,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  presetsList: {
    gap: 10,
  },
  presetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    ...shadows.soft,
  },
  presetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  presetMins: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.primary,
    minWidth: 54,
  },
  presetName: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.text,
  },
  presetDesc: {
    ...typography.small,
    color: colors.textSecondary,
    maxWidth: 180,
  },
  customCard: {
    paddingVertical: spacing.md,
  },
  customRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  customInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    paddingHorizontal: 12,
    flex: 1,
    minHeight: 48,
  },
  customInput: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
    width: 44,
    textAlign: 'center',
  },
  customInputLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 6,
  },
  customBtn: {
    minHeight: 48,
    flex: 1,
  },

  // Active state style properties
  activeWrapper: {
    alignItems: 'center',
    width: '100%',
    gap: spacing.xl,
  },
  distractionNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primaryMuted,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: radius.full,
  },
  distractionNoticeText: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },
  activeTaskTitle: {
    ...typography.heading,
    color: colors.text,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
    lineHeight: 26,
  },
  timerRingWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginVertical: spacing.md,
  },
  timeLabelContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeDigits: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.text,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.5,
  },
  timeSubtext: {
    ...typography.small,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 1,
    marginTop: 4,
  },
  activeControls: {
    width: '100%',
    maxWidth: 240,
    gap: 10,
  },
  controlBtnPrimary: {
    width: '100%',
  },
  controlBtnSecondary: {
    width: '100%',
  },
  controlBtnGhost: {
    width: '100%',
    minHeight: 44,
  },

  // Completion styling parameters
  completeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    width: '100%',
  },
  iconOuter: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  completeTitle: {
    ...typography.title,
    color: colors.text,
  },
  completeSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: spacing.md,
  },
  completedTaskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    width: '100%',
    maxWidth: 280,
    backgroundColor: colors.card,
  },
  completedTaskText: {
    ...typography.bodyMedium,
    color: colors.text,
    textDecorationLine: 'line-through',
  },
  completeBtn: {
    width: '100%',
    maxWidth: 240,
    marginTop: spacing.sm,
  },
});
