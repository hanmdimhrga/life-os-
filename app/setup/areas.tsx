import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Button } from '@/components/Button';
import { ChipSelector } from '@/components/ChipSelector';
import { colors, spacing, typography } from '@/constants/theme';
import { storageHelper } from '@/services/storage/asyncStorage';
import { Ionicons } from '@expo/vector-icons';

const AREA_OPTIONS = [
  'Study',
  'Health',
  'Fitness',
  'Work',
  'Faith',
  'Personal development',
  'Other',
];

export default function SetupAreasScreen() {
  const router = useRouter();
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    storageHelper.getItem<any>('lifeos_temp_setup').then((cache) => {
      if (cache && cache.lifeAreas) {
        setSelectedAreas(cache.lifeAreas);
      }
    });
  }, []);

  const handleToggle = (area: string) => {
    setError('');
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area]
    );
  };

  const handleNext = async () => {
    if (selectedAreas.length === 0) {
      setError('Please select at least one area to improve.');
      return;
    }

    const cache = (await storageHelper.getItem<any>('lifeos_temp_setup')) || {};
    cache.lifeAreas = selectedAreas;
    await storageHelper.setItem('lifeos_temp_setup', cache);

    router.push('/setup/habits-build');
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
            <View style={[styles.progressDot, styles.dotActive]} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
          </View>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.header}>
          <Text style={styles.title}>Areas to improve</Text>
          <Text style={styles.subtitle}>
            Select the dimensions of your life you want to focus your systems on.
          </Text>
        </View>

        <View style={styles.body}>
          <ChipSelector
            options={AREA_OPTIONS}
            selected={selectedAreas}
            onToggle={handleToggle}
          />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>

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
    marginBottom: spacing.xl,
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
  body: {
    flex: 1,
  },
  errorText: {
    ...typography.small,
    color: colors.error,
    marginTop: spacing.md,
    marginLeft: 4,
  },
  footer: {
    marginTop: 'auto',
  },
});
