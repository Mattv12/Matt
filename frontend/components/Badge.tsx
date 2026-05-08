import { StyleSheet, Text, View } from "react-native";

import { theme } from "../constants/theme";

type BadgeTone = "neutral" | "accent" | "success" | "danger" | "gold";

const toneMap = {
  neutral: {
    backgroundColor: theme.colors.surfaceAlt,
    color: theme.colors.ink
  },
  accent: {
    backgroundColor: theme.colors.coralSoft,
    color: theme.colors.coral
  },
  success: {
    backgroundColor: theme.colors.successSoft,
    color: theme.colors.success
  },
  danger: {
    backgroundColor: theme.colors.dangerSoft,
    color: theme.colors.danger
  },
  gold: {
    backgroundColor: theme.colors.goldSoft,
    color: theme.colors.gold
  }
} as const;

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

export function Badge({ label, tone = "neutral" }: BadgeProps) {
  const colors = toneMap[tone];

  return (
    <View style={[styles.badge, { backgroundColor: colors.backgroundColor }]}>
      <Text style={[styles.label, { color: colors.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.2,
    textTransform: "capitalize"
  }
});
