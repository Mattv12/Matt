import Constants from "expo-constants";
import * as Updates from "expo-updates";

export const OTA_BRIDGE_LABEL = "OTA Bridge April 13 A";
export const OTA_BRIDGE_NOTE =
  "If this label changes on your installed preview build after a publish, the OTA update landed.";

export interface OtaBridgeSnapshot {
  label: string;
  note: string;
  appVersion: string;
  runtimeVersion: string;
  channel: string;
  launchSource: string;
  updateId: string;
  createdAt: string;
}

export function getOtaBridgeSnapshot(): OtaBridgeSnapshot {
  return {
    label: OTA_BRIDGE_LABEL,
    note: OTA_BRIDGE_NOTE,
    appVersion: Constants.expoConfig?.version ?? "Unknown",
    runtimeVersion: Updates.runtimeVersion ?? "Not set",
    channel: Updates.channel ?? "Not assigned in this build",
    launchSource: Updates.isEmbeddedLaunch ? "Embedded build" : "Downloaded OTA update",
    updateId: shortenValue(Updates.updateId, "Embedded update"),
    createdAt: Updates.createdAt ? Updates.createdAt.toISOString() : "Not available"
  };
}

function shortenValue(value: string | null | undefined, fallback: string) {
  if (!value) {
    return fallback;
  }

  if (value.length <= 16) {
    return value;
  }

  return `${value.slice(0, 8)}...${value.slice(-6)}`;
}
