import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';

export default function SetupLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="goal" />
      <Stack.Screen name="areas" />
      <Stack.Screen name="habits-build" />
      <Stack.Screen name="habits-stop" />
      <Stack.Screen name="schedule" />
      <Stack.Screen name="complete" />
    </Stack>
  );
}
