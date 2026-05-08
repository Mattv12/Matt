import { useEffect, useEffectEvent, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";

import { useLocalSearchParams } from "expo-router";

import { Badge } from "../../components/Badge";
import { EmptyState } from "../../components/EmptyState";
import { ScreenFrame } from "../../components/ScreenFrame";
import { theme } from "../../constants/theme";
import { getTask, getTasks, updateTask } from "../../lib/api";
import { formatDateTime } from "../../lib/dates";
import { syncTaskNotifications } from "../../lib/notifications";
import type { Task } from "../../types/api";

export default function TaskDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const taskId = Number(params.id);

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTask = useEffectEvent(async () => {
    if (!Number.isFinite(taskId)) {
      setError("This task id is invalid.");
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const payload = await getTask(taskId);
      setTask(payload);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load task");
    } finally {
      setLoading(false);
    }
  });

  useEffect(() => {
    void loadTask();
  }, [taskId]);

  const toggleComplete = async () => {
    if (!task) {
      return;
    }

    setSaving(true);

    try {
      const nextStatus = task.status === "completed" ? "pending" : "completed";
      const response = await updateTask(task.id, { status: nextStatus });
      setTask(response.task);
      await syncTaskNotifications(await getTasks());
    } catch (saveError) {
      Alert.alert(
        "Update failed",
        saveError instanceof Error ? saveError.message : "Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingState}>
        <ActivityIndicator color={theme.colors.ink} size="large" />
        <Text style={styles.loadingLabel}>Loading task details...</Text>
      </View>
    );
  }

  if (!task || error) {
    return (
      <ScreenFrame>
        <EmptyState message={error || "The task could not be found."} title="Task unavailable" />
      </ScreenFrame>
    );
  }

  return (
    <ScreenFrame>
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <Text style={styles.title}>{task.title}</Text>
          <View style={styles.badges}>
            <Badge label={task.priority} tone={task.priority === "high" ? "danger" : "gold"} />
            <Badge
              label={task.status.replace("_", " ")}
              tone={task.status === "completed" ? "success" : "neutral"}
            />
          </View>
        </View>

        <Text style={styles.description}>
          {task.description || "No extra notes yet. Keep this one crisp and actionable."}
        </Text>
      </View>

      <View style={styles.detailCard}>
        <Text style={styles.sectionTitle}>Timing</Text>
        <DetailRow label="Due" value={formatDateTime(task.due_date, "No due date")} />
        <DetailRow label="Reminder" value={formatDateTime(task.reminder_at, "No reminder")} />
        <DetailRow
          label="Estimate"
          value={task.estimated_minutes ? `${task.estimated_minutes} minutes` : "Not set"}
        />
        <DetailRow label="Project" value={task.project_name || "General life admin"} />
        <DetailRow label="Created" value={formatDateTime(task.created_at)} />
      </View>

      <Pressable disabled={saving} onPress={toggleComplete} style={styles.actionButton}>
        <Text style={styles.actionLabel}>
          {saving
            ? "Saving..."
            : task.status === "completed"
              ? "Move back to pending"
              : "Mark as completed"}
        </Text>
      </Pressable>
    </ScreenFrame>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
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
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    padding: 22,
    rowGap: 14
  },
  heroTop: {
    rowGap: 12
  },
  title: {
    color: theme.colors.ink,
    fontSize: 30,
    fontWeight: "900",
    lineHeight: 36
  },
  badges: {
    columnGap: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 10
  },
  description: {
    color: theme.colors.inkSoft,
    fontSize: 16,
    lineHeight: 24
  },
  detailCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    padding: 20,
    rowGap: 16
  },
  sectionTitle: {
    color: theme.colors.ink,
    fontSize: 20,
    fontWeight: "800"
  },
  detailRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    columnGap: 16
  },
  detailLabel: {
    color: theme.colors.inkSoft,
    fontSize: 14,
    fontWeight: "700"
  },
  detailValue: {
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
  }
});
