import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, Divider } from '@/components/ScreenContainer';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { colors, typography, spacing, radius, shadows } from '@/constants/theme';

export default function CreateAccountScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const update = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleContinue = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push('/verify-email');
    }, 800);
  };

  return (
    <ScreenContainer padded={false}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>

          <Animated.View entering={FadeInDown.duration(500)} style={styles.card}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Start building your LifeOS.</Text>

            <View style={styles.form}>
              <Input
                label="Full Name"
                placeholder="Your name"
                value={form.fullName}
                onChangeText={update('fullName')}
                autoCapitalize="words"
                autoComplete="name"
              />
              <Input
                label="Email Address"
                placeholder="you@email.com"
                value={form.email}
                onChangeText={update('email')}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
              <Input
                label="Password"
                placeholder="Min. 8 characters"
                value={form.password}
                onChangeText={update('password')}
                secureTextEntry
                autoComplete="new-password"
              />
              <Input
                label="Confirm Password"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChangeText={update('confirmPassword')}
                secureTextEntry
                autoComplete="new-password"
              />
            </View>

            <Button title="Continue" onPress={handleContinue} loading={loading} />

            <Divider />

            <Button
              title="Continue with Google"
              variant="social"
              onPress={() => router.push('/verify-email')}
              icon={
                <View style={styles.googleIcon}>
                  <Text style={styles.googleG}>G</Text>
                </View>
              }
            />

            <Button
              title="Continue with Apple"
              variant="social"
              disabled
              onPress={() => {}}
              style={styles.appleButton}
              icon={<Ionicons name="logo-apple" size={20} color={colors.textMuted} />}
              textStyle={{ color: colors.textMuted }}
            />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    ...shadows.soft,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadows.card,
  },
  title: {
    ...typography.heading,
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  form: {
    gap: spacing.md,
  },
  googleIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleG: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4285F4',
  },
  appleButton: {
    opacity: 0.5,
  },
});
