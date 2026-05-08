import { Platform } from "react-native";

export const theme = {
  colors: {
    background: "#F7F1E6",
    surface: "#FFF9F0",
    surfaceAlt: "#F0E7D7",
    ink: "#17313B",
    inkSoft: "#5B6B72",
    border: "#E4D8C5",
    coral: "#F0674A",
    coralSoft: "#FFD7CC",
    teal: "#1D7C74",
    tealSoft: "#CDEDE7",
    gold: "#E3A43A",
    goldSoft: "#F9E8BF",
    moss: "#5E7252",
    mossSoft: "#DAE4D1",
    success: "#2F7D4B",
    successSoft: "#D8F2DF",
    danger: "#B3432C",
    dangerSoft: "#FFD9D0"
  },
  radius: {
    sm: 12,
    md: 18,
    lg: 24,
    xl: 32
  },
  shadow: Platform.select({
    ios: {
      shadowColor: "#17313B",
      shadowOpacity: 0.08,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 }
    },
    default: {
      elevation: 4
    }
  }) ?? {}
} as const;
