import { Stack, useRouter, useSegments } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import SafeArea from "../../components/safeScreen";
import { StatusBar } from "expo-status-bar";
import { useAuthStore } from "./store/authStore";
import { useEffect } from "react";

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();

  // Select only what we need — avoids re-renders when unrelated state changes
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const checkAuth = useAuthStore((s) => s.checkAuth);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  // Restore the token from AsyncStorage once at startup
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Navigate only AFTER auth state has been restored
  useEffect(() => {
    if (!isHydrated) return;

    const inAuthScreen = segments[0] === "(auth)";
    const isSignedIn = Boolean(user && token);

    if (!isSignedIn && !inAuthScreen) {
      router.replace("/(auth)");
    } else if (isSignedIn && inAuthScreen) {
      router.replace("/(tabs)");
    }
  }, [isHydrated, user, token, segments, router]);

  // Don't render screens until we know who the user is.
  // This is what stops the Profile tab from firing a request
  // before the token has been loaded → no more "Bearer undefined".
  if (!isHydrated) {
    return null; // or return a <SplashScreen /> if you have one
  }

  return (
    <SafeAreaProvider>
      <SafeArea>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(auth)" />
        </Stack>
      </SafeArea>
      <StatusBar />
    </SafeAreaProvider>
  );
}