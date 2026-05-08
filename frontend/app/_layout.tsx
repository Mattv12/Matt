import "expo-dev-client";
import { useEffect, useEffectEvent } from "react";

import * as Notifications from "expo-notifications";
import { Href, Stack, router } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { theme } from "../constants/theme";

export default function RootLayout() {
  const handleNotificationTap = useEffectEvent(
    (response: Notifications.NotificationResponse) => {
      const href = response.notification.request.content.data?.href;
      if (typeof href === "string") {
        router.push(href as Href);
      }
    }
  );

  useEffect(() => {
    const subscription =
      Notifications.addNotificationResponseReceivedListener(handleNotificationTap);

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          contentStyle: {
            backgroundColor: theme.colors.background
          },
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: theme.colors.background
          },
          headerTitleStyle: {
            color: theme.colors.ink,
            fontSize: 18,
            fontWeight: "800"
          }
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="debug" options={{ title: "System check" }} />
        <Stack.Screen name="tasks/[id]" options={{ title: "Task detail" }} />
        <Stack.Screen name="projects/[id]" options={{ title: "Project detail" }} />
        <Stack.Screen
          name="modal"
          options={{
            presentation: "modal",
            title: "Quick add"
          }}
        />
        <Stack.Screen name="+not-found" options={{ title: "Missing page" }} />
      </Stack>
    </>
  );
}
