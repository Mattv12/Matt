import { startTransition, useEffect, useEffectEvent, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View
} from "react-native";

import { useIsFocused } from "@react-navigation/native";
import { Link } from "expo-router";

import { EmptyState } from "../../components/EmptyState";
import { ProjectCard } from "../../components/ProjectCard";
import { ScreenFrame } from "../../components/ScreenFrame";
import { StatCard } from "../../components/StatCard";
import { TaskCard } from "../../components/TaskCard";
import { theme } from "../../constants/theme";
import { getDashboard, getTasks } from "../../lib/api";
import { syncTaskNotifications } from "../../lib/notifications";
import { getOtaBridgeSnapshot } from "../../lib/otaBridge";
import type { DashboardData } from "../../types/api";

export default function DashboardScreen() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isFocused = useIsFocused();
  const otaBridge = getOtaBridgeSnapshot();

  const loadDashboard = useEffectEvent(async () => {
    try {
      setError(null);
      const [dashboardPayload, tasks] = await Promise.all([getDashboard(), getTasks()]);

      await syncTaskNotifications(tasks);

      startTransition(() => {
        setDashboard(dashboardPayload);
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load dashboard");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  });

  useEffect(() => {
    if (!isFocused) {
      return;
    }

    void loadDashboard();
  }, [isFocused]);

  if (loading) {
    return (
      <View style={styles.loadingState}>
        <ActivityIndicator color={theme.colors.ink} size="large" />
        <Text style={styles.loadingLabel}>Pulling together your life dashboard...</Text>
      </View>
    );
  }

  return (
    <ScreenFrame
      refreshControl={
        <RefreshControl
          onRefresh={() => {
            setRefreshing(true);
            void loadDashboard();
          }}
          refreshing={refreshing}
          tintColor={theme.colors.ink}
        />
      }
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>Matt's Life</Text>
        <Text style={styles.heroTitle}>Everything that needs your attention, in one place.</Text>
        <Text style={styles.heroCopy}>
          FastAPI keeps the source of truth, Expo handles the phone experience, and the cards below
          make the next move obvious.
        </Text>
        <View style={styles.heroActions}>
          <Link href={{ pathname: "/modal", params: { mode: "starter" } }} asChild>
            <Pressable style={styles.starterButton}>
              <Text style={styles.starterButtonLabel}>Load starter tasks</Text>
            </Pressable>
          </Link>
          <Link href="/debug" asChild>
            <Pressable style={styles.debugButton}>
              <Text style={styles.debugButtonLabel}>Open system check</Text>
            </Pressable>
          </Link>
        </View>
      </View>

      <View style={styles.otaCard}>
        <View style={styles.otaHeader}>
          <Text style={styles.otaEyebrow}>OTA Test Bridge</Text>
          <Text style={styles.otaLabel}>{otaBridge.label}</Text>
        </View>
        <Text style={styles.otaCopy}>{otaBridge.note}</Text>
        <View style={styles.otaMetaGrid}>
          <BridgePill label="Channel" value={otaBridge.channel} />
          <BridgePill label="Source" value={otaBridge.launchSource} />
          <BridgePill label="Runtime" value={otaBridge.runtimeVersion} />
          <BridgePill label="Update id" value={otaBridge.updateId} />
        </View>
        <Link href="/debug" asChild>
          <Pressable style={styles.otaButton}>
            <Text style={styles.otaButtonLabel}>Open OTA test panel</Text>
          </Pressable>
        </Link>
      </View>

      {error ? <Text style={styles.errorLabel}>{error}</Text> : null}

      <View style={styles.statGrid}>
        <StatCard label="Open tasks" tone="coral" value={dashboard?.summary.open_tasks ?? 0} />
        <StatCard label="Projects" tone="teal" value={dashboard?.summary.projects ?? 0} />
      </View>
      <View style={styles.statGrid}>
        <StatCard label="Completed" tone="moss" value={dashboard?.summary.completed_tasks ?? 0} />
        <StatCard label="Overdue" tone="gold" value={dashboard?.summary.overdue_tasks ?? 0} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Focus now</Text>
        <Text style={styles.sectionCopy}>These are the tasks most likely to help or hurt your week.</Text>
        {dashboard?.focus_tasks.length ? (
          dashboard.focus_tasks.map((task) => <TaskCard key={task.id} task={task} />)
        ) : (
          <EmptyState
            title="No urgent tasks"
            message="You're clear for the moment. Add something meaningful in the quick-add modal."
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming reminders</Text>
        <Text style={styles.sectionCopy}>These reminders are the ones your phone will stay ready for.</Text>
        {dashboard?.upcoming_reminders.length ? (
          dashboard.upcoming_reminders.map((task) => <TaskCard key={task.id} task={task} />)
        ) : (
          <EmptyState
            title="No reminders scheduled"
            message="Set `reminder_at` or `estimated_minutes` on a task and the app can schedule local reminders."
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Projects in motion</Text>
        <Text style={styles.sectionCopy}>Each project card shows the pressure level at a glance.</Text>
        {dashboard?.active_projects.length ? (
          dashboard.active_projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))
        ) : (
          <EmptyState
            title="No projects yet"
            message="Create a project for work, family, health, money, or anything else you want tracked."
          />
        )}
      </View>
    </ScreenFrame>
  );
}

function BridgePill({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.otaPill}>
      <Text style={styles.otaPillLabel}>{label}</Text>
      <Text style={styles.otaPillValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingState: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: "center",
    rowGap: 14
  },
  loadingLabel: {
    color: theme.colors.inkSoft,
    fontSize: 15,
    fontWeight: "600"
  },
  heroCard: {
    backgroundColor: theme.colors.ink,
    borderRadius: theme.radius.xl,
    padding: 24,
    rowGap: 12
  },
  heroEyebrow: {
    color: theme.colors.goldSoft,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase"
  },
  heroTitle: {
    color: theme.colors.surface,
    fontSize: 31,
    fontWeight: "900",
    lineHeight: 38
  },
  heroCopy: {
    color: "#DDE8EA",
    fontSize: 15,
    lineHeight: 23
  },
  heroActions: {
    columnGap: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 10
  },
  starterButton: {
    alignSelf: "flex-start",
    backgroundColor: theme.colors.surface,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  starterButtonLabel: {
    color: theme.colors.ink,
    fontSize: 13,
    fontWeight: "800"
  },
  debugButton: {
    alignSelf: "flex-start",
    backgroundColor: theme.colors.goldSoft,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  debugButtonLabel: {
    color: theme.colors.ink,
    fontSize: 13,
    fontWeight: "800"
  },
  otaCard: {
    backgroundColor: theme.colors.tealSoft,
    borderRadius: theme.radius.xl,
    padding: 20,
    rowGap: 14
  },
  otaHeader: {
    rowGap: 6
  },
  otaEyebrow: {
    color: theme.colors.teal,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase"
  },
  otaLabel: {
    color: theme.colors.ink,
    fontSize: 26,
    fontWeight: "900"
  },
  otaCopy: {
    color: theme.colors.ink,
    fontSize: 15,
    lineHeight: 22
  },
  otaMetaGrid: {
    columnGap: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 10
  },
  otaPill: {
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    minWidth: "47%",
    paddingHorizontal: 14,
    paddingVertical: 12,
    rowGap: 4
  },
  otaPillLabel: {
    color: theme.colors.inkSoft,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  otaPillValue: {
    color: theme.colors.ink,
    fontSize: 13,
    fontWeight: "800"
  },
  otaButton: {
    alignSelf: "flex-start",
    backgroundColor: theme.colors.ink,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  otaButtonLabel: {
    color: theme.colors.surface,
    fontSize: 13,
    fontWeight: "800"
  },
  errorLabel: {
    color: theme.colors.danger,
    fontSize: 14,
    fontWeight: "700"
  },
  statGrid: {
    columnGap: 14,
    flexDirection: "row"
  },
  section: {
    rowGap: 14
  },
  sectionTitle: {
    color: theme.colors.ink,
    fontSize: 26,
    fontWeight: "900"
  },
  sectionCopy: {
    color: theme.colors.inkSoft,
    fontSize: 15,
    lineHeight: 22
  }
});
