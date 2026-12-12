import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { router, Stack } from "expo-router";
import * as Notifications from "expo-notifications";

import "../global.css";
import { AppPreferencesProvider, useAppPreferences } from "@/providers/AppPreferencesProvider";
import { WelcomeSheet } from "@/components/profile/WelcomeSheet";
async function handleNotificationResponse(response: Notifications.NotificationResponse) {
  try {
    if (response.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) {
      const route = response.notification.request.content.data?.route;
      router.replace(route === "/planner" ? "/planner" : "/");
    }
  } catch (error) {
    console.warn("Unable to process reminder notification action", error);
  } finally {
    await Notifications.clearLastNotificationResponseAsync().catch(() => undefined);
  }
}

export default function RootLayout() {
  return <AppPreferencesProvider><AppNavigator /></AppPreferencesProvider>;
}

function AppNavigator() {
  const { isDark } = useAppPreferences();
  useEffect(() => {
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) void handleNotificationResponse(response);
    });

    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      void handleNotificationResponse(response);
    });

    return () => subscription.remove();
  }, []);

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />

      <Stack screenOptions={{ headerShown: false, animation: "fade" }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="reminders" />
        <Stack.Screen name="completed" />
        <Stack.Screen name="planner" />
        <Stack.Screen name="settings" />
      </Stack>
      <WelcomeSheet />
    </>
  );
}  
