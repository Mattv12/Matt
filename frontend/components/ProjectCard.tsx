import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "../constants/theme";
import { formatDate } from "../lib/dates";
import type { Project } from "../types/api";
import { Badge } from "./Badge";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link href={`/projects/${project.id}`} asChild>
      <Pressable style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.title}>{project.name}</Text>
          <Badge label={`${project.open_task_count ?? 0} open`} tone="gold" />
        </View>
        <Text style={styles.description}>
          {project.description || "No description yet. Give this area of life a clear purpose."}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>{project.task_count ?? 0} total tasks</Text>
          <Text style={styles.metaLabel}>{formatDate(project.created_at, "Recently added")}</Text>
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
    padding: 20,
    rowGap: 14,
    ...theme.shadow
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    columnGap: 12
  },
  title: {
    color: theme.colors.ink,
    flex: 1,
    fontSize: 20,
    fontWeight: "800"
  },
  description: {
    color: theme.colors.inkSoft,
    fontSize: 15,
    lineHeight: 22
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  metaLabel: {
    color: theme.colors.inkSoft,
    fontSize: 13,
    fontWeight: "600"
  }
});
