import type { ReactNode } from "react";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View
} from "react-native";

import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import * as Updates from "expo-updates";

import { EmptyState } from "../components/EmptyState";
import { ScreenFrame } from "../components/ScreenFrame";
import { theme } from "../constants/theme";
import { API_URL, getHealth } from "../lib/api";
import { formatDateTime } from "../lib/dates";
import { getOtaBridgeSnapshot } from "../lib/otaBridge";
import type { HealthResponse } from "../types/api";

type NotificationStatus = Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>["status"];

export default function DebugScreen() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [notificationStatus, setNotificationStatus] = useState<NotificationStatus | "unknown">(
    "unknown"
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);
  const [checkingUpdates, setCheckingUpdates] = useState(false);

  const otaBridge = getOtaBridgeSnapshot();
  const currentVersion = otaBridge.appVersion;
  const executionEnvironment = String(Constants.executionEnvironment);
  const runningUpdate = useMemo(() => otaBridge.updateId, [otaBridge.updateId]);

  const loadDiagnostics = useEffectEvent(async () => {
    try {
      setError(null);
      const [healthPayload, permissions] = await Promise.all([
        getHealth(),
        Notifications.getPermissionsAsync()
      ]);

      setHealth(healthPayload);
      setNotificationStatus(permissions.status);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load diagnostics");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  });

  useEffect(() => {
    void loadDiagnostics();
  }, []);

  const checkForUpdates = async () => {
    setCheckingUpdates(true);
    setUpdateMessage(null);

    try {
      const result = await Updates.checkForUpdateAsync();
      if (!result.isAvailable) {
        setUpdateMessage("No OTA update is currently available for this build.");
        return;
      }

      setUpdateMessage("Update found. Downloading now...");
      await Updates.fetchUpdateAsync();
      setUpdateMessage("Update downloaded. Reloading app...");
      await Updates.reloadAsync();
    } catch (updateError) {
      setUpdateMessage(
        updateError instanceof Error
          ? updateError.message
          : "The update check could not complete in this build."
      );
    } finally {
      setCheckingUpdates(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingState}>
        <ActivityIndicator color={theme.colors.ink} size="large" />
        <Text style={styles.loadingLabel}>Inspecting app health...</Text>
      </View>
    );
  }

  return (
    <ScreenFrame
      refreshControl={
        <RefreshControl
          onRefresh={() => {
            setRefreshing(true);
            void loadDiagnostics();
          }}
          refreshing={refreshing}
          tintColor={theme.colors.ink}
        />
      }
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>System check</Text>
        <Text style={styles.heroCopy}>
          This screen is for launch-day sanity checks: API health, notification permissions,
          runtime info, and OTA readiness.
        </Text>
      </View>

      {error ? (
        <EmptyState
          title="Diagnostics error"
          message={error}
        />
      ) : null}

      <DebugCard title="Backend">
        <DebugRow label="API URL" value={API_URL} />
        <DebugRow label="Status" value={health?.status ?? "Unknown"} />
        <DebugRow
          label="Twilio worker"
          value={health?.twilio_configured ? "Configured" : "Not configured"}
        />
        <DebugRow label="Database" value={health?.database_path ?? "Unknown"} />
      </DebugCard>

      <DebugCard title="App runtime">
        <DebugRow label="App version" value={currentVersion} />
        <DebugRow label="Execution environment" value={executionEnvironment} />
        <DebugRow label="Runtime version" value={otaBridge.runtimeVersion} />
        <DebugRow label="Update channel" value={otaBridge.channel} />
        <DebugRow label="Updates enabled" value={Updates.isEnabled ? "Yes" : "No"} />
        <DebugRow label="Launch source" value={otaBridge.launchSource} />
        <DebugRow label="Current update id" value={runningUpdate} />
        <DebugRow
          label="Update created"
          value={formatDateTime(Updates.createdAt?.toISOString() ?? null, "Not available")}
        />
      </DebugCard>

      <DebugCard title="OTA bridge">
        <Text style={styles.bridgeLabel}>{otaBridge.label}</Text>
        <Text style={styles.cardCopy}>{otaBridge.note}</Text>
        <DebugRow label="Expected test flow" value="Publish, cold close, reopen, confirm label changed" />
        <DebugRow label="Bridge update id" value={otaBridge.updateId} />
        <DebugRow
          label="Bridge created"
          value={formatDateTime(otaBridge.createdAt === "Not available" ? null : otaBridge.createdAt, "Not available")}
        />
      </DebugCard>

      <DebugCard title="Notifications">
        <DebugRow label="Permission status" value={notificationStatus} />
        <DebugRow
          label="Expected behavior"
          value="Development builds and release builds can schedule local reminders."
        />
      </DebugCard>

      <DebugCard title="Over-the-air updates">
        <Text style={styles.cardCopy}>
          The button below is most useful after `expo-updates` is fully configured with your Expo
          project and after you have installed a release-style or preview build.
        </Text>
        <Pressable
          disabled={checkingUpdates}
          onPress={checkForUpdates}
          style={styles.actionButton}
        >
          <Text style={styles.actionLabel}>
            {checkingUpdates ? "Checking for updates..." : "Check for OTA update"}
          </Text>
        </Pressable>
        {updateMessage ? <Text style={styles.updateMessage}>{updateMessage}</Text> : null}
      </DebugCard>
    </ScreenFrame>
  );
}

function DebugCard({
  children,
  title
}: {
  children: ReactNode;
  title: string;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

function DebugRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingState: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: "center",
    rowGap: 12
  },
  loadingLabel: {
    color: theme.colors.inkSoft,
    fontSize: 15,
    fontWeight: "600"
  },
  heroCard: {
    backgroundColor: theme.colors.ink,
    borderRadius: theme.radius.xl,
    padding: 22,
    rowGap: 10
  },
  heroTitle: {
    color: theme.colors.surface,
    fontSize: 28,
    fontWeight: "900"
  },
  heroCopy: {
    color: "#DDE8EA",
    fontSize: 15,
    lineHeight: 22
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    padding: 20,
    rowGap: 14
  },
  cardTitle: {
    color: theme.colors.ink,
    fontSize: 20,
    fontWeight: "800"
  },
  cardCopy: {
    color: theme.colors.inkSoft,
    fontSize: 15,
    lineHeight: 22
  },
  row: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    columnGap: 16
  },
  rowLabel: {
    color: theme.colors.inkSoft,
    fontSize: 14,
    fontWeight: "700"
  },
  rowValue: {
    color: theme.colors.ink,
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "right"
  },
  actionButton: {
    alignItems: "center",
    backgroundColor: theme.colors.ink,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 16
  },
  actionLabel: {
    color: theme.colors.surface,
    fontSize: 15,
    fontWeight: "800"
  },
  updateMessage: {
    color: theme.colors.inkSoft,
    fontSize: 14,
    lineHeight: 20
  },
  bridgeLabel: {
    color: theme.colors.teal,
    fontSize: 24,
    fontWeight: "900"
  }
});
