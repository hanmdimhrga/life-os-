import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { Goal } from '@/types';
import { dateUtils } from '@/utils/dateUtils';

interface GoalCardProps {
  goal: Goal;
  onPress?: () => void;
  onPressSettings?: () => void;
}

export function GoalCard({ goal, onPress, onPressSettings }: GoalCardProps) {
  const isExpired = new Date(goal.deadline) < new Date() && goal.progress < 100;
  
  return (
    <Card style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.titleSection}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{goal.category.toUpperCase()}</Text>
          </View>
          <Text style={styles.title} numberOfLines={1}>
            {goal.title}
          </Text>
        </View>
        
        {onPressSettings && (
          <TouchableOpacity
            onPress={onPressSettings}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="ellipsis-vertical" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.desc} numberOfLines={2}>
        {goal.description || 'No description provided.'}
      </Text>

      {/* Progress Section */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Completion Progress</Text>
          <Text style={styles.progressVal}>{Math.round(goal.progress)}%</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${goal.progress}%` }]} />
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.metaItem}>
          <Ionicons name="calendar-outline" size={14} color={isExpired ? colors.error : colors.textSecondary} />
          <Text style={[styles.metaText, isExpired && styles.expiredText]}>
            Due {dateUtils.formatShortDate(goal.deadline)}
          </Text>
        </View>

        <View style={styles.rightMeta}>
          <View style={styles.metaBadge}>
            <Ionicons name="repeat" size={12} color={colors.primary} />
            <Text style={styles.badgeText}>{goal.relatedHabitsCount} habits</Text>
          </View>
          <View style={styles.metaBadge}>
            <Ionicons name="checkmark-done" size={12} color={colors.primary} />
            <Text style={styles.badgeText}>{goal.relatedTasksCount} tasks</Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tag: {
    backgroundColor: colors.primaryMuted,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagText: {
    ...typography.small,
    fontSize: 9,
    fontWeight: '700',
    color: colors.primary,
  },
  title: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  desc: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  progressContainer: {
    gap: 6,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    ...typography.small,
    color: colors.textSecondary,
  },
  progressVal: {
    ...typography.small,
    fontWeight: '600',
    color: colors.text,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.divider,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    ...typography.small,
    color: colors.textSecondary,
  },
  expiredText: {
    color: colors.error,
    fontWeight: '500',
  },
  rightMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.card,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  badgeText: {
    ...typography.small,
    fontSize: 10,
    fontWeight: '500',
    color: colors.textSecondary,
  },
});
