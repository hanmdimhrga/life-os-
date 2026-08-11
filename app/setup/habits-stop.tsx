import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Button } from '@/components/Button';
import { colors, radius, spacing, typography, shadows } from '@/constants/theme';
import { storageHelper } from '@/services/storage/asyncStorage';
import { Ionicons } from '@expo/vector-icons';

export default function SetupHabitsStopScreen() {
  const router = useRouter();
  const [habits, setHabits] = useState<string[]>([]);
  const [inputText, setInputText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    storageHelper.getItem<any>('lifeos_temp_setup').then((cache) => {
      if (cache && cache.habitsToStop) {
        setHabits(cache.habitsToStop);
      }
    });
  }, []);

  const handleAdd = () => {
    if (!inputText.trim()) return;
    if (habits.includes(inputText.trim())) {
      setError('You already added this habit.');
      return;
    }
    setError('');
    setHabits((prev) => [...prev, inputText.trim()]);
    setInputText('');
  };

  const handleRemove = (item: string) => {
    setHabits((prev) => prev.filter((h) => h !== item));
  };

  const handleNext = async () => {
    // Habits to stop can be optional, but let's save the progress
    const cache = (await storageHelper.getItem<any>('lifeos_temp_setup')) || {};
    cache.habitsToStop = habits;
    await storageHelper.setItem('lifeos_temp_setup', cache);

    router.push('/setup/schedule');
  };

  return (
    <ScreenContainer padded>
      <View style={styles.container}>
        <View style={styles.topRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.progressRow}>
            <View style={[styles.progressDot, styles.dotDone]} />
            <View style={[styles.progressDot, styles.dotDone]} />
            <View style={[styles.progressDot, styles.dotDone]} />
            <View style={[styles.progressDot, styles.dotActive]} />
            <View style={styles.progressDot} />
          </View>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.header}>
          <Text style={styles.title}>Habits to reduce</Text>
          <Text style={styles.subtitle}>
            Identify distracting or unproductive behaviors you want to actively stop. (e.g. TikTok, late scrolling)
          </Text>
        </View>

        <View style={styles.inputSection}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="e.g. TikTok scrolling in bed"
              placeholderTextColor={colors.textMuted}
              value={inputText}
              onChangeText={(txt) => {
                setInputText(txt);
                setError('');
              }}
              onSubmitEditing={handleAdd}
            />
            <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
              <Ionicons name="add" size={24} color={colors.white} />
            </TouchableOpacity>
          </View>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>

        <ScrollView style={styles.listScroll} showsVerticalScrollIndicator={false}>
          {habits.length === 0 ? (
            <Text style={styles.emptyText}>Add some habits to stop, or continue to the next step.</Text>
          ) : (
            <View style={styles.itemsList}>
              {habits.map((item) => (
                <View key={item} style={styles.itemRow}>
                  <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
                  <Text style={styles.itemText}>{item}</Text>
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => handleRemove(item)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons name="close-circle" size={18} color={colors.error} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Button title="Continue" onPress={handleNext} />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  backBtn: {
    padding: 4,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 8,
  },
  progressDot: {
    width: 24,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  dotActive: {
    backgroundColor: colors.primary,
  },
  dotDone: {
    backgroundColor: colors.primary + '60',
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  inputSection: {
    marginBottom: spacing.md,
  },
  inputContainer: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 6,
    minHeight: 52,
    ...shadows.soft,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: 12,
  },
  addBtn: {
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    ...typography.small,
    color: colors.error,
    marginTop: 6,
    marginLeft: 4,
  },
  listScroll: {
    flex: 1,
    marginBottom: spacing.md,
  },
  emptyText: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xl,
    fontStyle: 'italic',
  },
  itemsList: {
    gap: 10,
    paddingVertical: 4,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  itemText: {
    ...typography.bodyMedium,
    color: colors.text,
    flex: 1,
  },
  removeBtn: {
    padding: 2,
  },
  footer: {
    marginTop: 'auto',
  },
});
