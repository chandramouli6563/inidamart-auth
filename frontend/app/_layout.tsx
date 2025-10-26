import { Stack } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import Toast from 'react-native-toast-message';

export default function RootLayout() {
  const { isAuthenticated } = useAuthStore();

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="product/[id]" />
        <Stack.Screen name="category/[id]" />
      </Stack>
      <Toast position="bottom" bottomOffset={20} />
    </>
  );
}
