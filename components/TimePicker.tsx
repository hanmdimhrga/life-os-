import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList } from 'react-native';
import { colors, radius, spacing, typography, shadows } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface TimePickerProps {
  label: string;
  value: string; // "HH:MM"
  onChange: (time: string) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

export function TimePicker({ label, value, onChange }: TimePickerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [currentHour, currentMinute] = value.split(':');

  const selectHour = (hr: string) => {
    onChange(`${hr}:${currentMinute}`);
  };

  const selectMinute = (min: string) => {
    onChange(`${currentHour}:${min}`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={styles.triggerButton}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.7}
      >
        <Ionicons name="time-outline" size={20} color={colors.primary} />
        <Text style={styles.triggerText}>{value}</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Set {label}</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              >
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.timeValueDisplay}>
              <Text style={styles.timeValueText}>{value}</Text>
            </View>

            <View style={styles.columnsContainer}>
              {/* Hours Column */}
              <View style={styles.columnWrapper}>
                <Text style={styles.columnHeader}>Hour</Text>
                <FlatList
                  data={HOURS}
                  keyExtractor={(item) => item}
                  showsVerticalScrollIndicator={false}
                  initialScrollIndex={parseInt(currentHour)}
                  getItemLayout={(_, index) => ({ length: 44, offset: 44 * index, index })}
                  renderItem={({ item }) => {
                    const isSelected = item === currentHour;
                    return (
                      <TouchableOpacity
                        style={[styles.timeItem, isSelected && styles.selectedTimeItem]}
                        onPress={() => selectHour(item)}
                      >
                        <Text style={[styles.timeItemText, isSelected && styles.selectedTimeItemText]}>
                          {item}
                        </Text>
                      </TouchableOpacity>
                    );
                  }}
                />
              </View>

              {/* Minutes Column */}
              <View style={styles.columnWrapper}>
                <Text style={styles.columnHeader}>Minute</Text>
                <FlatList
                  data={MINUTES}
                  keyExtractor={(item) => item}
                  showsVerticalScrollIndicator={false}
                  initialScrollIndex={parseInt(currentMinute)}
                  getItemLayout={(_, index) => ({ length: 44, offset: 44 * index, index })}
                  renderItem={({ item }) => {
                    const isSelected = item === currentMinute;
                    return (
                      <TouchableOpacity
                        style={[styles.timeItem, isSelected && styles.selectedTimeItem]}
                        onPress={() => selectMinute(item)}
                      >
                        <Text style={[styles.timeItemText, isSelected && styles.selectedTimeItemText]}>
                          {item}
                        </Text>
                      </TouchableOpacity>
                    );
                  }}
                />
              </View>
            </View>

            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.doneBtnText}>Confirm Time</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    flex: 1,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
    marginLeft: 4,
  },
  triggerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    paddingHorizontal: 16,
    minHeight: 52,
    ...shadows.soft,
  },
  triggerText: {
    ...typography.body,
    fontWeight: '500',
    color: colors.text,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 320,
    maxHeight: 480,
    gap: spacing.md,
    ...shadows.card,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    ...typography.heading,
    color: colors.text,
  },
  timeValueDisplay: {
    backgroundColor: colors.primaryMuted,
    borderRadius: radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  timeValueText: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 1.5,
  },
  columnsContainer: {
    flex: 1,
    flexDirection: 'row',
    gap: 16,
  },
  columnWrapper: {
    flex: 1,
    height: 200,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  columnHeader: {
    ...typography.small,
    fontWeight: '600',
    backgroundColor: colors.card,
    textAlign: 'center',
    paddingVertical: 6,
    color: colors.textSecondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  timeItem: {
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedTimeItem: {
    backgroundColor: colors.primaryMuted,
  },
  timeItemText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  selectedTimeItemText: {
    color: colors.primary,
    fontWeight: '600',
  },
  doneBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: radius.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  doneBtnText: {
    ...typography.button,
    color: colors.white,
  },
});
