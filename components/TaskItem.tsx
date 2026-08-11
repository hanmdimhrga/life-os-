import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { Task, TaskCategory, TaskPriority } from '@/types';

interface TaskItemProps {
  task: Task;
  onToggle: () => void;
  onPressSettings?: () => void;
}

const getCategoryColor = (cat: TaskCategory) => {
  switch (cat) {
    case 'study': return '#3B82F6'; // blue
    case 'work': return '#6366F1'; // indigo
    case 'health': return '#10B981'; // green
    case 'personal': return '#8B5CF6'; // purple
    default: return '#6B7280'; // grey
  }
};

const getPriorityColor = (pri: TaskPriority) => {
  switch (pri) {
    case 'high': return colors.error;
    case 'medium': return '#F59E0B'; // orange
    default: return colors.textSecondary; // grey
  }
};

export function TaskItem({ task, onToggle, onPressSettings }: TaskItemProps) {
  const isCompleted = task.completed;
  const categoryColor = getCategoryColor(task.category);
  const priorityColor = getPriorityColor(task.priority);

  return (
    <Card style={styles.card}>
      <TouchableOpacity
        style={[styles.checkbox, isCompleted && styles.checked]}
        onPress={onToggle}
        activeOpacity={0.8}
      >
        {isCompleted && <Ionicons name="checkmark" size={16} color={colors.white} />}
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[styles.title, isCompleted && styles.completedText]}>
          {task.title}
        </Text>
        
        <View style={styles.metaRow}>
          {/* Category tag */}
          <View style={[styles.tag, { backgroundColor: categoryColor + '15' }]}>
            <Text style={[styles.tagText, { color: categoryColor }]}>
              {task.category.toUpperCase()}
            </Text>
          </View>

          {/* Priority indicator */}
          <View style={styles.metaItem}>
            <View style={[styles.priorityDot, { backgroundColor: priorityColor }]} />
            <Text style={[styles.metaText, { color: priorityColor, fontWeight: '500' }]}>
              {task.priority.toUpperCase()}
            </Text>
          </View>

          {/* Duration info */}
          <View style={styles.metaItem}>
            <Ionicons name="hourglass-outline" size={12} color={colors.textSecondary} />
            <Text style={styles.metaText}>{task.estimatedMinutes}m</Text>
          </View>

          {/* Scheduled time info */}
          {task.scheduledTime && (
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={12} color={colors.textSecondary} />
              <Text style={styles.metaText}>{task.scheduledTime}</Text>
            </View>
          )}
        </View>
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
    width: 24,
    height: 24,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  checked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  content: {
    flex: 1,
    gap: 6,
  },
  title: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
  },
  tag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagText: {
    ...typography.small,
    fontSize: 9,
    fontWeight: '700',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metaText: {
    ...typography.small,
    fontSize: 11,
    color: colors.textSecondary,
  },
  settingsBtn: {
    paddingLeft: 4,
  },
});
