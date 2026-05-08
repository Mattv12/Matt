import { Link, Tabs } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";

import { theme } from "../../constants/theme";

function AddButton() {
  return (
    <Link href="/modal" asChild>
      <Pressable style={styles.addButton}>
        <Text style={styles.addButtonLabel}>Add</Text>
      </Pressable>
    </Link>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: theme.colors.background
        },
        headerTitleStyle: {
          color: theme.colors.ink,
          fontSize: 18,
          fontWeight: "800"
        },
        headerRight: () => <AddButton />,
        tabBarActiveTintColor: theme.colors.ink,
        tabBarInactiveTintColor: theme.colors.inkSoft,
        tabBarLabelStyle: {
          fontSize: 13,
          fontWeight: "700"
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: 78,
          paddingBottom: 12,
          paddingTop: 10
        }
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarLabel: "Home"
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: "Tasks",
          tabBarLabel: "Tasks"
        }}
      />
      <Tabs.Screen
        name="projects"
        options={{
          title: "Projects",
          tabBarLabel: "Projects"
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  addButton: {
    backgroundColor: theme.colors.ink,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9
  },
  addButtonLabel: {
    color: theme.colors.surface,
    fontSize: 13,
    fontWeight: "800"
  }
});
