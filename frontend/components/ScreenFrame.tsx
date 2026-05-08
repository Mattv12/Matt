import type { ReactElement, ReactNode } from "react";
import type { RefreshControlProps, StyleProp, ViewStyle } from "react-native";
import { ScrollView, StyleSheet, View } from "react-native";

import { theme } from "../constants/theme";

interface ScreenFrameProps {
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  refreshControl?: ReactElement<RefreshControlProps>;
}

export function ScreenFrame({
  children,
  contentContainerStyle,
  refreshControl
}: ScreenFrameProps) {
  return (
    <View style={styles.root}>
      <View style={styles.topOrb} />
      <View style={styles.sideOrb} />
      <ScrollView
        contentContainerStyle={[styles.content, contentContainerStyle]}
        refreshControl={refreshControl}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: theme.colors.background,
    flex: 1
  },
  content: {
    padding: 20,
    paddingBottom: 120,
    rowGap: 18
  },
  topOrb: {
    backgroundColor: theme.colors.tealSoft,
    borderRadius: 180,
    height: 260,
    opacity: 0.7,
    position: "absolute",
    right: -70,
    top: -80,
    width: 260
  },
  sideOrb: {
    backgroundColor: theme.colors.coralSoft,
    borderRadius: 120,
    height: 180,
    left: -90,
    opacity: 0.65,
    position: "absolute",
    top: 240,
    width: 180
  }
});
