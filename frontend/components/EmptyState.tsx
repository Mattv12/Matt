import { StyleSheet, Text, View } from "react-native";

import { theme } from "../constants/theme";

interface EmptyStateProps {
  title: string;
  message: string;
}

export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    padding: 22
  },
  title: {
    color: theme.colors.ink,
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8
  },
  message: {
    color: theme.colors.inkSoft,
    fontSize: 15,
    lineHeight: 22
  }
});
