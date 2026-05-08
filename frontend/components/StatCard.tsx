import { StyleSheet, Text, View } from "react-native";

import { theme } from "../constants/theme";

interface StatCardProps {
  label: string;
  value: number;
  tone?: "coral" | "teal" | "gold" | "moss";
}

const toneStyles = {
  coral: {
    backgroundColor: theme.colors.coralSoft,
    color: theme.colors.coral
  },
  teal: {
    backgroundColor: theme.colors.tealSoft,
    color: theme.colors.teal
  },
  gold: {
    backgroundColor: theme.colors.goldSoft,
    color: theme.colors.gold
  },
  moss: {
    backgroundColor: theme.colors.mossSoft,
    color: theme.colors.moss
  }
} as const;

export function StatCard({ label, value, tone = "coral" }: StatCardProps) {
  const palette = toneStyles[tone];

  return (
    <View style={[styles.card, { backgroundColor: palette.backgroundColor }]}>
      <Text style={[styles.value, { color: palette.color }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.radius.lg,
    flex: 1,
    minHeight: 120,
    padding: 18,
    rowGap: 10
  },
  value: {
    fontSize: 34,
    fontWeight: "900"
  },
  label: {
    color: theme.colors.ink,
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 20
  }
});
