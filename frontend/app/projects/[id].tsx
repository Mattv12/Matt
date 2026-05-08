import { useEffect, useEffectEvent, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { useLocalSearchParams } from "expo-router";

import { EmptyState } from "../../components/EmptyState";
import { ScreenFrame } from "../../components/ScreenFrame";
import { TaskCard } from "../../components/TaskCard";
import { theme } from "../../constants/theme";
import { getProject } from "../../lib/api";
import type { ProjectDetailData } from "../../types/api";

export default function ProjectDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const projectId = Number(params.id);

  const [payload, setPayload] = useState<ProjectDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProject = useEffectEvent(async () => {
    if (!Number.isFinite(projectId)) {
      setError("This project id is invalid.");
      setLoading(false);
      return;
    }

    try {
      setError(null);
      setPayload(await getProject(projectId));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load project");
    } finally {
      setLoading(false);
    }
  });

  useEffect(() => {
    void loadProject();
  }, [projectId]);

  if (loading) {
    return (
      <View style={styles.loadingState}>
        <ActivityIndicator color={theme.colors.ink} size="large" />
        <Text style={styles.loadingLabel}>Loading project details...</Text>
      </View>
    );
  }

  if (!payload || error) {
    return (
      <ScreenFrame>
        <EmptyState
          message={error || "The project could not be found."}
          title="Project unavailable"
        />
      </ScreenFrame>
    );
  }

  const { project, tasks } = payload;

  return (
    <ScreenFrame>
      <View style={styles.heroCard}>
        <Text style={styles.title}>{project.name}</Text>
        <Text style={styles.description}>
          {project.description || "This project is ready for a stronger mission statement."}
        </Text>
      </View>

      <View style={styles.summaryCard}>
        <SummaryPill label="Open" value={project.open_task_count ?? 0} />
        <SummaryPill label="Completed" value={project.completed_task_count ?? 0} />
        <SummaryPill label="Total" value={project.task_count ?? tasks.length} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tasks in this project</Text>
        {tasks.length ? (
          tasks.map((task) => <TaskCard key={task.id} task={task} />)
        ) : (
          <EmptyState
            title="No tasks yet"
            message="Add a few next steps so this project becomes actionable."
          />
        )}
      </View>
    </ScreenFrame>
  );
}

function SummaryPill({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.summaryPill}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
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
    backgroundColor: theme.colors.tealSoft,
    borderRadius: theme.radius.xl,
    padding: 22,
    rowGap: 12
  },
  title: {
    color: theme.colors.ink,
    fontSize: 30,
    fontWeight: "900"
  },
  description: {
    color: theme.colors.ink,
    fontSize: 15,
    lineHeight: 22
  },
  summaryCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    columnGap: 12,
    flexDirection: "row",
    padding: 16
  },
  summaryPill: {
    backgroundColor: theme.colors.background,
    borderRadius: 18,
    flex: 1,
    padding: 16,
    rowGap: 6
  },
  summaryValue: {
    color: theme.colors.ink,
    fontSize: 24,
    fontWeight: "900"
  },
  summaryLabel: {
    color: theme.colors.inkSoft,
    fontSize: 13,
    fontWeight: "700"
  },
  section: {
    rowGap: 14
  },
  sectionTitle: {
    color: theme.colors.ink,
    fontSize: 24,
    fontWeight: "900"
  }
});
