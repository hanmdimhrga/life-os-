import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  withSequence,
  Easing,
  FadeIn,
} from 'react-native-reanimated';
import { LifeOSLogo } from '@/components/LifeOSLogo';
import { ScreenContainer } from '@/components/ScreenContainer';
import { colors, typography, spacing } from '@/constants/theme';

function LoadingDot({ delay }: { delay: number }) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.3, { duration: 400, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      )
    );
  }, [delay, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return <Animated.View style={[styles.dot, style]} />;
}

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/welcome');
    }, 2800);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <ScreenContainer centered padded={false}>
      <Animated.View entering={FadeIn.duration(800)} style={styles.content}>
        <LifeOSLogo size={96} animated />
        <Animated.Text entering={FadeIn.delay(300).duration(600)} style={styles.appName}>
          LifeOS
        </Animated.Text>
        <Animated.Text entering={FadeIn.delay(500).duration(600)} style={styles.tagline}>
          Build systems, not motivation.
        </Animated.Text>
      </Animated.View>

      <Animated.View entering={FadeIn.delay(800).duration(400)} style={styles.loader}>
        <LoadingDot delay={0} />
        <LoadingDot delay={150} />
        <LoadingDot delay={300} />
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    gap: spacing.md,
  },
  appName: {
    ...typography.hero,
    color: colors.text,
    marginTop: spacing.lg,
  },
  tagline: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  loader: {
    position: 'absolute',
    bottom: 80,
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
});
