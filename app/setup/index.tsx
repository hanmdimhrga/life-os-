import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withRepeat,
  withSequence,
  Easing,
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';
import { ScreenContainer } from '@/components/ScreenContainer';
import { LifeOSLogo } from '@/components/LifeOSLogo';
import { colors, typography, spacing, radius } from '@/constants/theme';

const SETUP_STEPS = [
  'Initializing your workspace...',
  'Mapping your goals...',
  'Building daily systems...',
  'Calibrating AI assistant...',
];

const PROGRESS = 0.1;

export default function SetupScreen() {
  const router = useRouter();
  const progress = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    progress.value = withDelay(
      600,
      withTiming(PROGRESS, { duration: 1200, easing: Easing.out(Easing.cubic) })
    );

    pulse.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    const timer = setTimeout(() => {
      router.replace('/setup/goal');
    }, 2500);

    return () => clearTimeout(timer);
  }, [progress, pulse, router]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <ScreenContainer centered padded>
      <Animated.View entering={FadeIn.duration(800)} style={styles.content}>
        <Animated.View style={logoStyle}>
          <LifeOSLogo size={72} animated />
        </Animated.View>

        <Animated.Text
          entering={FadeInDown.delay(300).duration(600)}
          style={styles.title}
        >
          Let's build your LifeOS.
        </Animated.Text>

        <Animated.Text
          entering={FadeInDown.delay(450).duration(500)}
          style={styles.subtitle}
        >
          We're setting up your personal operating system.
        </Animated.Text>

        <Animated.View
          entering={FadeInDown.delay(600).duration(500)}
          style={styles.progressSection}
        >
          <View style={styles.progressBar}>
            <Animated.View style={[styles.progressFill, progressStyle]} />
          </View>

          <View style={styles.progressMeta}>
            <View style={styles.blocks}>
              {Array.from({ length: 10 }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.block,
                    i < Math.round(PROGRESS * 10) ? styles.blockFilled : styles.blockEmpty,
                  ]}
                />
              ))}
            </View>
            <Text style={styles.percent}>{Math.round(PROGRESS * 100)}%</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(800).duration(400)} style={styles.steps}>
          {SETUP_STEPS.map((step, index) => (
            <View key={step} style={styles.stepRow}>
              <View
                style={[
                  styles.stepDot,
                  index === 0 ? styles.stepDotActive : styles.stepDotInactive,
                ]}
              />
              <Text
                style={[
                  styles.stepText,
                  index === 0 ? styles.stepTextActive : styles.stepTextInactive,
                ]}
              >
                {step}
              </Text>
            </View>
          ))}
        </Animated.View>
      </Animated.View>

      <Animated.Text
        entering={FadeIn.delay(1000).duration(400)}
        style={styles.footer}
      >
        This usually takes less than a minute.
      </Animated.Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
    gap: spacing.lg,
  },
  title: {
    ...typography.title,
    color: colors.text,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 280,
  },
  progressSection: {
    width: '100%',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  progressBar: {
    width: '100%',
    height: 6,
    backgroundColor: colors.card,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },
  progressMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  blocks: {
    flexDirection: 'row',
    gap: 4,
  },
  block: {
    width: 14,
    height: 8,
    borderRadius: 3,
  },
  blockFilled: {
    backgroundColor: colors.primary,
  },
  blockEmpty: {
    backgroundColor: colors.border,
  },
  percent: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  steps: {
    width: '100%',
    gap: 12,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stepDotActive: {
    backgroundColor: colors.primary,
  },
  stepDotInactive: {
    backgroundColor: colors.border,
  },
  stepText: {
    ...typography.caption,
    flex: 1,
  },
  stepTextActive: {
    color: colors.text,
    fontWeight: '500',
  },
  stepTextInactive: {
    color: colors.textMuted,
  },
  footer: {
    ...typography.small,
    color: colors.textMuted,
    position: 'absolute',
    bottom: 40,
    textAlign: 'center',
  },
});
