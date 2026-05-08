import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "../constants/theme";
import { formatDateTime, isOverdue, relativeWindow } from "../lib/dates";
import type { Task } from "../types/api";
import { Badge } from "./Badge";

interface TaskCardProps {
  task: Task;
}

function priorityTone(priority: string): "neutral" | "danger" | "gold" {
  if (priority === "high") {
    return "danger";
  }

  if (priority === "medium") {
    return "gold";
  }

  return "neutral";
}

function statusTone(status: string): "neutral" | "accent" | "success" {
  if (status === "completed") {
    return "success";
  }

  if (status === "in_progress") {
    return "accent";
  }

  return "neutral";
}

export function TaskCard({ task }: TaskCardProps) {
  const overdue = task.status !== "completed" && isOverdue(task.due_date);

  return (
    <Link href={`/tasks/${task.id}`} asChild>
      <Pressable style={[styles.card, overdue && styles.cardDanger]}>
        <View style={styles.topRow}>
          <View style={styles.titleBlock}>
            <Text style={styles.title}>{task.title}</Text>
            <Text style={styles.subtitle}>{task.project_name || "General life admin"}</Text>
          </View>
          <View style={styles.badgeStack}>
            <Badge label={task.priority} tone={priorityTone(task.priority)} />
            <Badge label={task.status.replace("_", " ")} tone={statusTone(task.status)} />
          </View>
        </View>

        <Text style={styles.description}>
          {task.description || "No extra notes yet. Keep it short and actionable."}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>
            Due {formatDateTime(task.due_date, "whenever it fits")}
          </Text>
          <Text style={[styles.metaLabel, overdue && styles.metaDanger]}>
            {overdue ? "Overdue" : relativeWindow(task.due_date)}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>
            Reminder {formatDateTime(task.reminder_at, "not scheduled")}
          </Text>
          <Text style={styles.metaLabel}>
            {task.estimated_minutes ? `${task.estimated_minutes} min window` : "Manual timing"}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    padding: 18,
    rowGap: 14,
    ...theme.shadow
  },
  cardDanger: {
    borderColor: theme.colors.coral
  },
  topRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    columnGap: 14
  },
  titleBlock: {
    flex: 1,
    rowGap: 6
  },
  title: {
    color: theme.colors.ink,
    fontSize: 20,
    fontWeight: "800"
  },
  subtitle: {
    color: theme.colors.inkSoft,
    fontSize: 14,
    fontWeight: "600"
  },
  badgeStack: {
    alignItems: "flex-end",
    rowGap: 8
  },
  description: {
    color: theme.colors.inkSoft,
    fontSize: 15,
    lineHeight: 22
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    columnGap: 16
  },
  metaLabel: {
    color: theme.colors.inkSoft,
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18
  },
  metaDanger: {
    color: theme.colors.danger
  }
});
