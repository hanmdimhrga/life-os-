import { View, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { colors, radius } from '@/constants/theme';

interface LifeOSLogoProps {
  size?: number;
  animated?: boolean;
}

export function LifeOSLogo({ size = 80, animated = false }: LifeOSLogoProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.85);

  useEffect(() => {
    if (!animated) return;
    scale.value = withRepeat(
      withSequence(
        withTiming(1.04, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1200 }),
        withTiming(0.85, { duration: 1200 })
      ),
      -1,
      false
    );
  }, [animated, scale, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const innerSize = size * 0.55;

  return (
    <Animated.View style={[styles.container, { width: size, height: size, borderRadius: radius.lg }, animated && animatedStyle]}>
      <View style={[styles.innerRing, { width: innerSize, height: innerSize, borderRadius: radius.md }]}>
        <View style={[styles.core, { width: innerSize * 0.45, height: innerSize * 0.45, borderRadius: radius.sm }]} />
      </View>
      <View style={[styles.orbit, styles.orbitTop, { width: size * 0.18, height: size * 0.18 }]} />
      <View style={[styles.orbit, styles.orbitBottom, { width: size * 0.12, height: size * 0.12 }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  innerRing: {
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  core: {
    backgroundColor: colors.primary,
  },
  orbit: {
    position: 'absolute',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    opacity: 0.6,
  },
  orbitTop: {
    top: 8,
    right: 10,
  },
  orbitBottom: {
    bottom: 12,
    left: 14,
  },
});
