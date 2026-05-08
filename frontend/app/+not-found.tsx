import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "../constants/theme";

export default function NotFoundScreen() {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>That screen slipped away.</Text>
      <Text style={styles.message}>
        Head back to the dashboard and we can keep the rest of your system on track.
      </Text>
      <Link href="/" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonLabel}>Back home</Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: "center",
    padding: 24,
    rowGap: 16
  },
  title: {
    color: theme.colors.ink,
    fontSize: 28,
    fontWeight: "900",
    textAlign: "center"
  },
  message: {
    color: theme.colors.inkSoft,
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 320,
    textAlign: "center"
  },
  button: {
    backgroundColor: theme.colors.ink,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12
  },
  buttonLabel: {
    color: theme.colors.surface,
    fontSize: 15,
    fontWeight: "800"
  }
});
