import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TaskItem } from '@/components/TaskItem';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { useTasks } from '@/hooks/useTasks';
import { useGoals } from '@/hooks/useGoals';
import { dateUtils } from '@/utils/dateUtils';
import { colors, radius, spacing, typography, shadows } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Task, TaskCategory, TaskPriority } from '@/types';

const CATEGORIES: TaskCategory[] = ['study', 'work', 'health', 'personal', 'other'];
const PRIORITIES: TaskPriority[] = ['high', 'medium', 'low'];

export default function PlanScreen() {
  const [selectedDate, setSelectedDate] = useState(dateUtils.getTodayString());
  const { tasks, addTask, updateTask, toggleTask, deleteTask, reorder, refreshTasks } = useTasks(selectedDate);
  const { goals } = useGoals();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('other');
  const [duration, setDuration] = useState('25');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [scheduledTime, setScheduledTime] = useState('');
  const [selectedGoalId, setSelectedGoalId] = useState('');

  // Date buttons at the top
  const dateOptions = [
    { label: 'Yesterday', val: dateUtils.getYesterdayString() },
    { label: 'Today', val: dateUtils.getTodayString() },
    { label: 'Tomorrow', val: (() => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return dateUtils.getDateString(d);
      })() 
    },
  ];

  useFocusEffect(
    React.useCallback(() => {
      refreshTasks();
    }, [selectedDate])
  );

  const openAddModal = () => {
    setEditingTask(null);
    setTitle('');
    setCategory('study');
    setDuration('25');
    setPriority('medium');
    setScheduledTime('');
    setSelectedGoalId('');
    setModalVisible(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setCategory(task.category);
    setDuration(String(task.estimatedMinutes));
    setPriority(task.priority);
    setScheduledTime(task.scheduledTime || '');
    setSelectedGoalId(task.goalId || '');
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a task title.');
      return;
    }

    const min = parseInt(duration) || 25;

    if (editingTask) {
      // Edit
      const updated: Task = {
        ...editingTask,
        title: title.trim(),
        category,
        estimatedMinutes: min,
        priority,
        scheduledTime: scheduledTime.trim() || undefined,
        goalId: selectedGoalId || undefined,
      };
      await updateTask(updated);
    } else {
      // Create
      await addTask(
        title.trim(),
        category,
        min,
        priority,
        scheduledTime.trim() || undefined,
        selectedGoalId || undefined
      );
    }

    setModalVisible(false);
  };

  const handleDelete = (taskId: string) => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTask(taskId);
          setModalVisible(false);
        },
      },
    ]);
  };

  return (
    <ScreenContainer padded={false}>
      <View style={styles.header}>
        <Text style={styles.titleLabel}>Daily Plan</Text>
        <Text style={styles.dateSubtitle}>
          {dateUtils.formatReadableDate(selectedDate)}
        </Text>
      </View>

      {/* Date Switcher row */}
      <View style={styles.dateSelector}>
        {dateOptions.map((opt) => {
          const isSelected = opt.val === selectedDate;
          return (
            <TouchableOpacity
              key={opt.val}
              style={[styles.dateTab, isSelected && styles.selectedDateTab]}
              onPress={() => setSelectedDate(opt.val)}
            >
              <Text style={[styles.dateTabText, isSelected && styles.selectedDateTabText]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false}>
        {tasks.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title="Your schedule is clean"
            description="Structure your day by scheduling tasks. What is the most critical item today?"
            actionTitle="Add New Task"
            onAction={openAddModal}
          />
        ) : (
          <View style={styles.taskList}>
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={() => toggleTask(task.id)}
                onPressSettings={() => openEditModal(task)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Floating Add Task button */}
      <TouchableOpacity style={styles.fab} onPress={openAddModal} activeOpacity={0.85}>
        <Ionicons name="add" size={28} color={colors.white} />
      </TouchableOpacity>

      {/* Add / Edit Task Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingTask ? 'Edit Task' : 'Add New Task'}
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              >
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.formScroll} showsVerticalScrollIndicator={false}>
              {/* Title input */}
              <View style={styles.formItem}>
                <Text style={styles.formLabel}>Task Title</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Draft dissertation introduction"
                  value={title}
                  onChangeText={setTitle}
                  autoFocus
                />
              </View>

              {/* Duration & Time Row */}
              <View style={styles.formRow}>
                <View style={[styles.formItem, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Duration (mins)</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="25"
                    value={duration}
                    onChangeText={setDuration}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={[styles.formItem, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Start Time (optional)</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. 09:00"
                    value={scheduledTime}
                    onChangeText={setScheduledTime}
                  />
                </View>
              </View>

              {/* Priority Chips */}
              <View style={styles.formItem}>
                <Text style={styles.formLabel}>Priority</Text>
                <View style={styles.chipsRow}>
                  {PRIORITIES.map((pri) => {
                    const active = priority === pri;
                    return (
                      <TouchableOpacity
                        key={pri}
                        style={[styles.chip, active && styles.activePriorityChip]}
                        onPress={() => setPriority(pri)}
                      >
                        <Text style={[styles.chipText, active && styles.activeChipText]}>
                          {pri.toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Category Chips */}
              <View style={styles.formItem}>
                <Text style={styles.formLabel}>Category</Text>
                <View style={styles.chipsRow}>
                  {CATEGORIES.map((cat) => {
                    const active = category === cat;
                    return (
                      <TouchableOpacity
                        key={cat}
                        style={[styles.chip, active && styles.activeCategoryChip]}
                        onPress={() => setCategory(cat)}
                      >
                        <Text style={[styles.chipText, active && styles.activeChipText]}>
                          {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Linked Goal Dropdown (Simple modal choice) */}
              {goals.length > 0 && (
                <View style={styles.formItem}>
                  <Text style={styles.formLabel}>Link to Goal (optional)</Text>
                  <View style={styles.goalsSelectorContainer}>
                    {goals.map((g) => {
                      const isSelected = selectedGoalId === g.id;
                      return (
                        <TouchableOpacity
                          key={g.id}
                          style={[
                            styles.goalSelectCard,
                            isSelected && styles.selectedGoalSelectCard,
                          ]}
                          onPress={() => setSelectedGoalId(isSelected ? '' : g.id)}
                        >
                          <Text style={[styles.goalSelectText, isSelected && styles.selectedGoalSelectText]}>
                            {g.title}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalButtons}>
              {editingTask && (
                <Button
                  title="Delete"
                  variant="ghost"
                  onPress={() => handleDelete(editingTask.id)}
                  style={styles.deleteBtn}
                  textStyle={{ color: colors.error }}
                />
              )}
              <Button
                title={editingTask ? 'Save Changes' : 'Create Task'}
                onPress={handleSave}
                style={styles.saveBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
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
  dateSelector: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    marginHorizontal: spacing.lg,
    borderRadius: radius.md,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginBottom: spacing.md,
  },
  dateTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  selectedDateTab: {
    backgroundColor: colors.white,
    ...shadows.soft,
  },
  dateTabText: {
    ...typography.caption,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  selectedDateTabText: {
    color: colors.primary,
    fontWeight: '700',
  },
  listContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl + 40,
  },
  taskList: {
    gap: 10,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
    elevation: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    marginBottom: spacing.md,
  },
  modalTitle: {
    ...typography.heading,
    color: colors.text,
  },
  formScroll: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  formItem: {
    gap: 6,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  formLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
    marginLeft: 4,
  },
  textInput: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    paddingHorizontal: 16,
    minHeight: 50,
    ...typography.body,
    color: colors.text,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activePriorityChip: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  activeCategoryChip: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.small,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  activeChipText: {
    color: colors.primary,
  },
  goalsSelectorContainer: {
    gap: 6,
  },
  goalSelectCard: {
    backgroundColor: colors.card,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
  },
  selectedGoalSelectCard: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryMuted,
  },
  goalSelectText: {
    ...typography.caption,
    color: colors.text,
  },
  selectedGoalSelectText: {
    fontWeight: '600',
    color: colors.primary,
  },
  modalButtons: {
    flexDirection: 'row',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    gap: 12,
  },
  deleteBtn: {
    flex: 1,
  },
  saveBtn: {
    flex: 2,
  },
});
