import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { Habit } from '@/types';

interface HabitCardProps {
  habit: Habit;
  date: string;
  onToggle: () => void;
  onPressSettings?: () => void;
}

export function HabitCard({ habit, date, onToggle, onPressSettings }: HabitCardProps) {
  const isCompleted = habit.completions[date] === true;

  return (
    <Card style={styles.card}>
      <TouchableOpacity
        style={[styles.checkbox, isCompleted && styles.checked]}
        onPress={onToggle}
        activeOpacity={0.8}
      >
        {isCompleted && <Ionicons name="checkmark" size={18} color={colors.white} />}
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[styles.title, isCompleted && styles.completedText]}>
          {habit.name}
        </Text>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={12} color={colors.textMuted} />
            <Text style={styles.metaText}>{habit.preferredTime}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="repeat-outline" size={12} color={colors.textMuted} />
            <Text style={styles.metaText}>
              {habit.frequency.charAt(0).toUpperCase() + habit.frequency.slice(1)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.streakSection}>
        <Ionicons 
          name="flame" 
          size={16} 
          color={habit.currentStreak > 0 ? '#F59E0B' : colors.textMuted} 
        />
        <Text style={[
          styles.streakText,
          habit.currentStreak > 0 && styles.streakTextActive
        ]}>
          {habit.currentStreak}d streak
        </Text>
      </View>

      {onPressSettings && (
        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={onPressSettings}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Ionicons name="ellipsis-vertical" size={16} color={colors.textMuted} />
        </TouchableOpacity>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  checked: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  title: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  meta: {
    flexDirection: 'row',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    ...typography.small,
    color: colors.textSecondary,
  },
  streakSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.card,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  streakText: {
    ...typography.small,
    fontSize: 11,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  streakTextActive: {
    color: colors.text,
    fontWeight: '600',
  },
  settingsBtn: {
    paddingLeft: 4,
  },
});
