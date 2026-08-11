import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Card } from '@/components/Card';
import { ProgressRing } from '@/components/ProgressRing';
import { HabitCard } from '@/components/HabitCard';
import { Button } from '@/components/Button';
import { useAuth } from '@/contexts/AuthContext';
import { useGreeting } from '@/hooks/useGreeting';
import { useTasks } from '@/hooks/useTasks';
import { useHabits } from '@/hooks/useHabits';
import { useGoals } from '@/hooks/useGoals';
import { dateUtils } from '@/utils/dateUtils';
import { colors, radius, spacing, typography, shadows } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { reviewStorage } from '@/services/storage/reviewStorage';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const greeting = useGreeting();
  const todayStr = dateUtils.getTodayString();

  const { tasks, toggleTask, refreshTasks } = useTasks(todayStr);
  const { habits, toggleHabit, refreshHabits } = useHabits();
  const { goals, refreshGoals } = useGoals();
  const [screenLimitMin, setScreenLimitMin] = useState(30);
  const [screenUsedMin, setScreenUsedMin] = useState(15);
  const [refreshing, setRefreshing] = useState(false);

  // Load screen limits usage
  const loadDistractions = useCallback(async () => {
    if (!user) return;
    const limits = await reviewStorage.getDistractionLimits(user.uid);
    if (limits && limits.length > 0) {
      const totalLimit = limits.reduce((sum, lim) => sum + lim.limitMinutes, 0);
      const totalUsed = limits.reduce((sum, lim) => sum + lim.usedMinutesToday, 0);
      setScreenLimitMin(totalLimit);
      setScreenUsedMin(totalUsed);
    }
  }, [user]);

  // Refresh data on screen focus
  useFocusEffect(
    useCallback(() => {
      refreshTasks();
      refreshHabits();
      refreshGoals();
      loadDistractions();
    }, [refreshTasks, refreshHabits, refreshGoals, loadDistractions])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refreshTasks(), refreshHabits(), refreshGoals(), loadDistractions()]);
    setRefreshing(false);
  };

  // Streaks statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const taskProgress = totalTasks > 0 ? completedTasks / totalTasks : 0;

  // Habits completed today
  const dayHabits = habits; // display all active habits
  const completedHabits = dayHabits.filter((h) => h.completions[todayStr] === true).length;
  const habitsProgress = dayHabits.length > 0 ? completedHabits / dayHabits.length : 0;

  // Overall system completion score for today (0-100)
  const systemScore = Math.round(
    ((taskProgress + habitsProgress) / (totalTasks > 0 && dayHabits.length > 0 ? 2 : 1)) * 100
  ) || 0;

  // "What should I do right now?" Engine
  const getNextAction = () => {
    // 1. Check for uncompleted high priority tasks
    const urgentTask = tasks.find((t) => !t.completed && t.priority === 'high');
    if (urgentTask) return { type: 'task', label: 'Primary Task', title: urgentTask.title, item: urgentTask };

    // 2. Check for other uncompleted tasks
    const nextTask = tasks.find((t) => !t.completed);
    if (nextTask) return { type: 'task', label: 'Next Task', title: nextTask.title, item: nextTask };

    // 3. Check for uncompleted habits
    const nextHabit = dayHabits.find((h) => !h.completions[todayStr]);
    if (nextHabit) return { type: 'habit', label: 'Habit Target', title: nextHabit.name, item: nextHabit };

    // 4. Everything completed
    return null;
  };

  const nextAction = getNextAction();

  return (
    <ScreenContainer padded={false}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
      >
        {/* Profile Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.name}>{user?.displayName || 'User'}</Text>
          </View>
          <TouchableOpacity
            style={styles.avatarButton}
            onPress={() => router.push('/profile')}
          >
            <Ionicons name="person-circle-outline" size={32} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* System Dashboard Score Card */}
        <Card style={styles.scoreCard}>
          <View style={styles.scoreRow}>
            <View style={styles.scoreInfo}>
              <Text style={styles.scoreTitle}>Today's System</Text>
              <Text style={styles.scoreSubtitle}>
                {completedTasks} of {totalTasks} tasks completed
              </Text>
              <Text style={styles.scoreHabitsSubtitle}>
                {completedHabits} of {dayHabits.length} habits done
              </Text>
            </View>
            <ProgressRing progress={systemScore / 100} size={84} strokeWidth={8} />
          </View>
        </Card>

        {/* What Should I Do Right Now? Cues */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What should I do right now?</Text>
          {nextAction ? (
            <Card style={styles.actionCard}>
              <View style={styles.actionHeader}>
                <View style={styles.actionBadge}>
                  <Text style={styles.actionBadgeText}>{nextAction.label.toUpperCase()}</Text>
                </View>
                {nextAction.type === 'task' && (
                  <Text style={styles.actionTime}>{(nextAction.item as any).estimatedMinutes} mins</Text>
                )}
              </View>
              <Text style={styles.actionTitleText}>{nextAction.title}</Text>
              
              <View style={styles.actionButtons}>
                {nextAction.type === 'task' ? (
                  <>
                    <Button
                      title="Start Focus Session"
                      onPress={() => router.push({ pathname: '/focus', params: { taskId: nextAction.item.id, title: nextAction.title } })}
                      style={styles.actionBtnPrimary}
                      icon={<Ionicons name="play" size={16} color={colors.white} />}
                    />
                    <Button
                      title="Mark Complete"
                      variant="secondary"
                      onPress={() => toggleTask(nextAction.item.id)}
                      style={styles.actionBtnSecondary}
                    />
                  </>
                ) : (
                  <Button
                    title="Complete Habit"
                    onPress={() => toggleHabit(nextAction.item.id, todayStr)}
                    style={styles.actionBtnPrimary}
                    icon={<Ionicons name="checkmark" size={16} color={colors.white} />}
                  />
                )}
              </View>
            </Card>
          ) : (
            <Card style={styles.allDoneCard}>
              <Ionicons name="checkmark-circle" size={32} color={colors.success} />
              <Text style={styles.allDoneText}>You are fully aligned! All tasks and habits completed.</Text>
            </Card>
          )}
        </View>

        {/* Distraction Stats Widget */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Digital Distractions</Text>
          <Card style={styles.distractionCard}>
            <View style={styles.distractionRow}>
              <View style={styles.distractionInfo}>
                <View style={styles.distractionTitleRow}>
                  <Ionicons name="phone-portrait-outline" size={18} color={colors.error} />
                  <Text style={styles.distractionLabel}>App Limits Today</Text>
                </View>
                <Text style={styles.distractionSub}>
                  {screenUsedMin}m spent / {screenLimitMin}m allowed
                </Text>
              </View>
              <View style={styles.progressBarWrapper}>
                <View style={styles.progressBarBg}>
                  <View 
                    style={[
                      styles.progressBarFill, 
                      { 
                        width: `${Math.min(100, (screenUsedMin / screenLimitMin) * 100)}%`,
                        backgroundColor: screenUsedMin >= screenLimitMin ? colors.error : colors.primary
                      }
                    ]} 
                  />
                </View>
                <Text style={styles.progressText}>
                  {Math.round((screenUsedMin / screenLimitMin) * 100)}% limit
                </Text>
              </View>
            </View>
            <TouchableOpacity 
              style={styles.manageBtn}
              onPress={() => router.push('/insights')}
            >
              <Text style={styles.manageBtnText}>Adjust limits in Insights</Text>
              <Ionicons name="arrow-forward" size={14} color={colors.primary} />
            </TouchableOpacity>
          </Card>
        </View>

        {/* Today's Habits Checklist */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Habits</Text>
            <TouchableOpacity onPress={() => router.push('/profile')}>
              <Text style={styles.seeAllLink}>Manage</Text>
            </TouchableOpacity>
          </View>
          
          {dayHabits.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyCardText}>No habits established yet. Create habits in Profile.</Text>
            </Card>
          ) : (
            <View style={styles.list}>
              {dayHabits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  date={todayStr}
                  onToggle={() => toggleHabit(habit.id, todayStr)}
                />
              ))}
            </View>
          )}
        </View>

        {/* Goals Checklist Indicator */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Main Goals</Text>
            <TouchableOpacity onPress={() => router.push('/profile')}>
              <Text style={styles.seeAllLink}>See All</Text>
            </TouchableOpacity>
          </View>

          {goals.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyCardText}>No goals set yet. Set goals in Profile.</Text>
            </Card>
          ) : (
            <View style={styles.goalsContainer}>
              {goals.slice(0, 2).map((goal) => (
                <Card key={goal.id} style={styles.goalRow}>
                  <View style={styles.goalHeader}>
                    <Text style={styles.goalTitle} numberOfLines={1}>{goal.title}</Text>
                    <Text style={styles.goalPercent}>{Math.round(goal.progress)}%</Text>
                  </View>
                  <View style={styles.goalBarBg}>
                    <View style={[styles.goalBarFill, { width: `${goal.progress}%` }]} />
                  </View>
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  greeting: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  name: {
    ...typography.title,
    color: colors.text,
    fontSize: 26,
    fontWeight: '700',
  },
  avatarButton: {
    padding: 4,
  },
  scoreCard: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreInfo: {
    gap: 4,
  },
  scoreTitle: {
    ...typography.heading,
    color: colors.white,
    fontWeight: '700',
  },
  scoreSubtitle: {
    ...typography.body,
    color: colors.primaryMuted,
    fontSize: 15,
  },
  scoreHabitsSubtitle: {
    ...typography.caption,
    color: colors.primaryMuted,
    opacity: 0.9,
  },
  section: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...typography.heading,
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  seeAllLink: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  actionCard: {
    gap: spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  actionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionBadge: {
    backgroundColor: colors.primaryMuted,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  actionBadgeText: {
    ...typography.small,
    fontSize: 9,
    fontWeight: '700',
    color: colors.primary,
  },
  actionTime: {
    ...typography.small,
    color: colors.textSecondary,
  },
  actionTitleText: {
    ...typography.bodyMedium,
    color: colors.text,
    fontSize: 17,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtnPrimary: {
    flex: 1,
    minHeight: 44,
  },
  actionBtnSecondary: {
    flex: 1,
    minHeight: 44,
  },
  allDoneCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  allDoneText: {
    ...typography.caption,
    color: '#065F46',
    textAlign: 'center',
    fontWeight: '500',
  },
  distractionCard: {
    gap: spacing.md,
  },
  distractionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  distractionInfo: {
    gap: 4,
    flex: 1,
  },
  distractionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  distractionLabel: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.text,
  },
  distractionSub: {
    ...typography.small,
    color: colors.textSecondary,
  },
  progressBarWrapper: {
    alignItems: 'flex-end',
    gap: 4,
    width: 100,
  },
  progressBarBg: {
    width: '100%',
    height: 6,
    backgroundColor: colors.divider,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
  },
  progressText: {
    ...typography.small,
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  manageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: spacing.sm,
  },
  manageBtnText: {
    ...typography.small,
    fontWeight: '600',
    color: colors.primary,
  },
  emptyCard: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  emptyCardText: {
    ...typography.caption,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  list: {
    gap: 10,
  },
  goalsContainer: {
    gap: 10,
  },
  goalRow: {
    gap: 8,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalTitle: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  goalPercent: {
    ...typography.small,
    fontWeight: '700',
    color: colors.primary,
  },
  goalBarBg: {
    height: 4,
    backgroundColor: colors.divider,
    borderRadius: 2,
    overflow: 'hidden',
  },
  goalBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
});
