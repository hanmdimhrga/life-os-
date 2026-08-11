import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Button } from '@/components/Button';
import { TimePicker } from '@/components/TimePicker';
import { colors, spacing, typography } from '@/constants/theme';
import { storageHelper } from '@/services/storage/asyncStorage';
import { Ionicons } from '@expo/vector-icons';

export default function SetupScheduleScreen() {
  const router = useRouter();
  const [wakeTime, setWakeTime] = useState('07:00');
  const [sleepTime, setSleepTime] = useState('22:30');

  useEffect(() => {
    storageHelper.getItem<any>('lifeos_temp_setup').then((cache) => {
      if (cache) {
        if (cache.wakeTime) setWakeTime(cache.wakeTime);
        if (cache.sleepTime) setSleepTime(cache.sleepTime);
      }
    });
  }, []);

  const handleNext = async () => {
    const cache = (await storageHelper.getItem<any>('lifeos_temp_setup')) || {};
    cache.wakeTime = wakeTime;
    cache.sleepTime = sleepTime;
    await storageHelper.setItem('lifeos_temp_setup', cache);

    router.push('/setup/complete');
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
            <View style={[styles.progressDot, styles.dotDone]} />
            <View style={[styles.progressDot, styles.dotActive]} />
          </View>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.header}>
          <Text style={styles.title}>Sleep schedule</Text>
          <Text style={styles.subtitle}>
            Establish sleep/wake window targets. This defines your daily review timers.
          </Text>
        </View>

        <View style={styles.body}>
          <View style={styles.pickersRow}>
            <TimePicker
              label="Wake Up Time"
              value={wakeTime}
              onChange={setWakeTime}
            />
            <TimePicker
              label="Sleep Time"
              value={sleepTime}
              onChange={setSleepTime}
            />
          </View>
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
    justifyContent: 'center',
  },
  pickersRow: {
    flexDirection: 'row',
    gap: 16,
  },
  footer: {
    marginTop: 'auto',
  },
});
