import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { colors, spacing, typography } from '@/constants/theme';
import { storageHelper } from '@/services/storage/asyncStorage';

export default function SetupGoalScreen() {
  const router = useRouter();
  const [goal, setGoal] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Pre-load cached setup values if any
    storageHelper.getItem<any>('lifeos_temp_setup').then((cache) => {
      if (cache && cache.mainGoal) {
        setGoal(cache.mainGoal);
      }
    });
  }, []);

  const handleNext = async () => {
    if (!goal.trim()) {
      setError('Please define your main goal.');
      return;
    }
    
    // Save to temp cache
    const cache = (await storageHelper.getItem<any>('lifeos_temp_setup')) || {};
    cache.mainGoal = goal;
    await storageHelper.setItem('lifeos_temp_setup', cache);

    router.push('/setup/areas');
  };

  return (
    <ScreenContainer padded>
      <View style={styles.container}>
        <View style={styles.progressRow}>
          <View style={[styles.progressDot, styles.dotActive]} />
          <View style={styles.progressDot} />
          <View style={styles.progressDot} />
          <View style={styles.progressDot} />
          <View style={styles.progressDot} />
        </View>

        <View style={styles.header}>
          <Text style={styles.title}>What is your main goal?</Text>
          <Text style={styles.subtitle}>
            Define one clear, major objective you want to focus on. Keep it actionable.
          </Text>
        </View>

        <View style={styles.body}>
          <Input
            label="My Main Goal"
            placeholder="e.g. Finish writing my computer science thesis"
            value={goal}
            onChangeText={(txt) => {
              setGoal(txt);
              if (txt) setError('');
            }}
            error={error}
            multiline
            numberOfLines={2}
            autoFocus
          />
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
  progressRow: {
    flexDirection: 'row',
    gap: 8,
    alignSelf: 'center',
    marginBottom: spacing.xl,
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
  footer: {
    marginTop: 'auto',
  },
});
