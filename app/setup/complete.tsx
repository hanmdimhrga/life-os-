import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { ScreenContainer } from '@/components/ScreenContainer';
import { LifeOSLogo } from '@/components/LifeOSLogo';
import { colors, spacing, typography } from '@/constants/theme';
import { storageHelper } from '@/services/storage/asyncStorage';
import { settingsStorage } from '@/services/storage/settingsStorage';
import { goalStorage } from '@/services/storage/goalStorage';
import { habitStorage } from '@/services/storage/habitStorage';
import { UserSettings, Goal, Habit } from '@/types';
import { idGenerator } from '@/utils/idGenerator';

export default function SetupCompleteScreen() {
  const router = useRouter();
  const { user, markSetupComplete } = useAuth();

  useEffect(() => {
    const finalizeSetup = async () => {
      if (!user) return;

      try {
        // Read temp setup cache
        const cache = await storageHelper.getItem<any>('lifeos_temp_setup');
        
        if (cache) {
          const userSettings: UserSettings = {
            wakeTime: cache.wakeTime || '07:00',
            sleepTime: cache.sleepTime || '22:30',
            mainGoal: cache.mainGoal || '',
            lifeAreas: cache.lifeAreas || [],
            habitsToBuild: cache.habitsToBuild || [],
            habitsToStop: cache.habitsToStop || [],
          };

          // 1. Save settings
          await settingsStorage.saveSettings(user.uid, userSettings);

          // 2. Create the first goal based on mainGoal
          const newGoal: Goal = {
            id: idGenerator.uuid(),
            title: userSettings.mainGoal,
            description: 'My main priority established during setup.',
            deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days out
            category: 'personal',
            progress: 0,
            relatedHabitsCount: userSettings.habitsToBuild.length,
            relatedTasksCount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          await goalStorage.addGoal(user.uid, newGoal);

          // 3. Create habits list
          const buildPromises = userSettings.habitsToBuild.map(async (habitName) => {
            const h: Habit = {
              id: idGenerator.uuid(),
              name: habitName,
              frequency: 'daily',
              preferredTime: userSettings.wakeTime,
              reminderEnabled: true,
              goalId: newGoal.id,
              completions: {},
              currentStreak: 0,
              bestStreak: 0,
              createdAt: new Date().toISOString(),
            };
            return habitStorage.addHabit(user.uid, h);
          });
          
          await Promise.all(buildPromises);
        }

        // Clean temp cache
        await storageHelper.removeItem('lifeos_temp_setup');

        // Mark setup complete (updates auth context state and redirects)
        setTimeout(async () => {
          await markSetupComplete();
          router.replace('/(tabs)');
        }, 1500);

      } catch (err) {
        console.error('Error finalizing setup:', err);
        // Fallback redirection
        await markSetupComplete();
        router.replace('/(tabs)');
      }
    };

    finalizeSetup();
  }, [user, markSetupComplete, router]);

  return (
    <ScreenContainer centered padded>
      <View style={styles.content}>
        <LifeOSLogo size={90} animated />
        <Text style={styles.title}>Structuring your systems...</Text>
        <Text style={styles.subtitle}>
          Configuring your dashboard, initializing local storage, and calibrating your habits...
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    gap: spacing.lg,
    maxWidth: 290,
  },
  title: {
    ...typography.heading,
    color: colors.text,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
