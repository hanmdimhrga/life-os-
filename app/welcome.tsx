import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Button } from '@/components/Button';
import { LifeOSLogo } from '@/components/LifeOSLogo';
import { colors, typography, spacing } from '@/constants/theme';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <ScreenContainer padded>
      <View style={styles.content}>
        <Animated.View entering={FadeInUp.delay(100).duration(600)} style={styles.header}>
          <LifeOSLogo size={56} />
          <Text style={styles.title}>Welcome to LifeOS</Text>
          <Text style={styles.subtitle}>
            Your personal operating system for life.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(600)} style={styles.actions}>
          <Button
            title="Create Account"
            onPress={() => router.push('/create-account')}
          />
          <Button
            title="Log In"
            variant="secondary"
            onPress={() => router.push('/login')}
          />
          <Button
            title="Continue without account"
            variant="ghost"
            onPress={() => router.replace('/setup')}
          />
        </Animated.View>
      </View>

      <Animated.Text
        entering={FadeInDown.delay(500).duration(400)}
        style={styles.privacy}
      >
        By continuing, you agree to our Terms of Service and Privacy Policy.
      </Animated.Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xxl,
  },
  header: {
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.text,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  actions: {
    gap: 12,
  },
  privacy: {
    ...typography.small,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.sm,
  },
});
