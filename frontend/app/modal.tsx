import { useEffect, useEffectEvent, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";

import { theme } from "../constants/theme";
import { createProject, createTask, getProject, getProjects } from "../lib/api";
import {
  buildStarterTaskPayloads,
  findStarterProjectId,
  formatStarterPackSummary,
  starterPacks
} from "../lib/starterPacks";
import type { Project } from "../types/api";

type EntryMode = "task" | "project" | "starter";
type Priority = "low" | "medium" | "high";

export default function QuickAddModal() {
  const params = useLocalSearchParams<{ mode?: string | string[] }>();
  const modeParam = Array.isArray(params.mode) ? params.mode[0] : params.mode;

  const [mode, setMode] = useState<EntryMode>(modeParam === "starter" ? "starter" : "task");
  const [projects, setProjects] = useState<Project[]>([]);
  const [saving, setSaving] = useState(false);
  const [selectedStarterPackId, setSelectedStarterPackId] = useState(starterPacks[0]?.id ?? "");

  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskPriority, setTaskPriority] = useState<Priority>("medium");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskReminderAt, setTaskReminderAt] = useState("");
  const [taskEstimate, setTaskEstimate] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const selectedStarterPack =
    starterPacks.find((starterPack) => starterPack.id === selectedStarterPackId) ??
    starterPacks[0] ??
    null;

  const loadProjects = useEffectEvent(async () => {
    try {
      setProjects(await getProjects());
    } catch {
      // Keep the modal usable even if project loading fails.
    }
  });

  useEffect(() => {
    void loadProjects();
  }, []);

  useEffect(() => {
    if (modeParam === "starter") {
      setMode("starter");
    }
  }, [modeParam]);

  const submit = async () => {
    setSaving(true);

    try {
      if (mode === "task") {
        const parsedEstimate = taskEstimate.trim() ? Number(taskEstimate) : null;

        if (!taskTitle.trim()) {
          Alert.alert("Task title required", "Give the task a short, clear name.");
          return;
        }

        if (parsedEstimate !== null && !Number.isFinite(parsedEstimate)) {
          Alert.alert("Estimated minutes", "Please enter a valid number of minutes.");
          return;
        }

        await createTask({
          title: taskTitle.trim(),
          description: taskDescription.trim() || null,
          priority: taskPriority,
          due_date: taskDueDate.trim() || null,
          reminder_at: taskReminderAt.trim() || null,
          estimated_minutes: parsedEstimate,
          project_id: selectedProjectId
        });
        router.back();
        return;
      }

      if (mode === "project") {
        if (!projectName.trim()) {
          Alert.alert("Project name required", "Name the project before saving it.");
          return;
        }

        await createProject({
          name: projectName.trim(),
          description: projectDescription.trim() || null
        });
        router.back();
        return;
      }

      if (!selectedStarterPack) {
        Alert.alert("Starter pack missing", "Choose a starter pack before saving it.");
        return;
      }

      let projectId = findStarterProjectId(selectedStarterPack, projects);

      if (projectId === null) {
        const response = await createProject(selectedStarterPack.project);
        projectId = response.project_id;
      }

      const existingTitles = new Set<string>();
      try {
        const existingProject = await getProject(projectId);
        existingProject.tasks.forEach((task) => existingTitles.add(task.title.trim().toLowerCase()));
      } catch {
        // Skip duplicate filtering if the project detail call fails.
      }

      const tasksToCreate = buildStarterTaskPayloads(selectedStarterPack, projectId).filter(
        (task) => !existingTitles.has(task.title.trim().toLowerCase())
      );

      if (!tasksToCreate.length) {
        Alert.alert(
          "Starter pack already loaded",
          `The ${selectedStarterPack.name} tasks are already sitting inside ${selectedStarterPack.project.name}.`
        );
        return;
      }

      await Promise.all(tasksToCreate.map((task) => createTask(task)));

      Alert.alert(
        "Starter pack ready",
        `Added ${tasksToCreate.length} tasks to ${selectedStarterPack.project.name}.`,
        [{ text: "Continue", onPress: () => router.back() }]
      );
    } catch (saveError) {
      Alert.alert(
        "Save failed",
        saveError instanceof Error ? saveError.message : "Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      style={styles.root}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Quick add</Text>
      <Text style={styles.copy}>
        Use this modal for fast capture. Keep the text simple and let the dashboard do the sorting.
      </Text>

      <View style={styles.toggleRow}>
        {(["task", "project", "starter"] as const).map((entryMode) => {
          const active = entryMode === mode;

          return (
            <Pressable
              key={entryMode}
              onPress={() => setMode(entryMode)}
              style={[styles.toggleChip, active && styles.toggleChipActive]}
            >
              <Text style={[styles.toggleLabel, active && styles.toggleLabelActive]}>
                {entryMode}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {mode === "task" ? (
        <View style={styles.formCard}>
          <Field
            label="Task title"
            onChangeText={setTaskTitle}
            placeholder="Pay utilities before Friday"
            value={taskTitle}
          />
          <Field
            label="Description"
            multiline
            onChangeText={setTaskDescription}
            placeholder="Short notes, links, or context"
            value={taskDescription}
          />
          <View style={styles.priorityRow}>
            {(["low", "medium", "high"] as const).map((priority) => {
              const active = priority === taskPriority;

              return (
                <Pressable
                  key={priority}
                  onPress={() => setTaskPriority(priority)}
                  style={[styles.priorityChip, active && styles.priorityChipActive]}
                >
                  <Text style={[styles.priorityLabel, active && styles.priorityLabelActive]}>
                    {priority}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Field
            label="Due date"
            onChangeText={setTaskDueDate}
            placeholder="2026-04-05T09:00:00"
            value={taskDueDate}
          />
          <Field
            label="Reminder at"
            onChangeText={setTaskReminderAt}
            placeholder="2026-04-05T08:30:00"
            value={taskReminderAt}
          />
          <Field
            inputMode="numeric"
            label="Estimated minutes"
            onChangeText={setTaskEstimate}
            placeholder="45"
            value={taskEstimate}
          />

          {projects.length ? (
            <View style={styles.projectPicker}>
              <Text style={styles.fieldLabel}>Project</Text>
              <View style={styles.projectChips}>
                <Pressable
                  onPress={() => setSelectedProjectId(null)}
                  style={[
                    styles.projectChip,
                    selectedProjectId === null && styles.projectChipActive
                  ]}
                >
                  <Text
                    style={[
                      styles.projectChipLabel,
                      selectedProjectId === null && styles.projectChipLabelActive
                    ]}
                  >
                    None
                  </Text>
                </Pressable>
                {projects.map((project) => {
                  const active = selectedProjectId === project.id;

                  return (
                    <Pressable
                      key={project.id}
                      onPress={() => setSelectedProjectId(project.id)}
                      style={[styles.projectChip, active && styles.projectChipActive]}
                    >
                      <Text
                        style={[
                          styles.projectChipLabel,
                          active && styles.projectChipLabelActive
                        ]}
                      >
                        {project.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}
        </View>
      ) : mode === "project" ? (
        <View style={styles.formCard}>
          <Field
            label="Project name"
            onChangeText={setProjectName}
            placeholder="Health reset"
            value={projectName}
          />
          <Field
            label="Description"
            multiline
            onChangeText={setProjectDescription}
            placeholder="What this project is meant to improve"
            value={projectDescription}
          />
        </View>
      ) : (
        <View style={styles.formCard}>
          <View style={styles.starterIntro}>
            <Text style={styles.fieldLabel}>Starter packs</Text>
            <Text style={styles.starterCopy}>
              Pick one pack and the app will create a matching project plus a batch of useful tasks.
            </Text>
          </View>

          <View style={styles.starterChipGrid}>
            {starterPacks.map((starterPack) => {
              const active = starterPack.id === selectedStarterPack?.id;

              return (
                <Pressable
                  key={starterPack.id}
                  onPress={() => setSelectedStarterPackId(starterPack.id)}
                  style={[styles.starterChip, active && styles.starterChipActive]}
                >
                  <Text style={[styles.starterChipLabel, active && styles.starterChipLabelActive]}>
                    {starterPack.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {selectedStarterPack ? (
            <View style={styles.starterPreview}>
              <Text style={styles.starterPreviewTitle}>{selectedStarterPack.name}</Text>
              <Text style={styles.starterPreviewCopy}>{selectedStarterPack.blurb}</Text>

              <View style={styles.starterMetaRow}>
                <Text style={styles.starterMetaLabel}>{selectedStarterPack.project.name}</Text>
                <Text style={styles.starterMetaLabel}>
                  {formatStarterPackSummary(selectedStarterPack)}
                </Text>
              </View>

              <Text style={styles.starterOutcome}>{selectedStarterPack.outcome}</Text>

              <View style={styles.starterTaskList}>
                {selectedStarterPack.tasks.map((task) => (
                  <View key={task.title} style={styles.starterTaskRow}>
                    <Text style={styles.starterTaskTitle}>{task.title}</Text>
                    <Text style={styles.starterTaskMeta}>
                      {task.priority} priority . {task.estimatedMinutes} min
                    </Text>
                  </View>
                ))}
              </View>

              <Text style={styles.starterHint}>
                If the project already exists, the app will reuse it and skip duplicate task
                titles.
              </Text>
            </View>
          ) : null}
        </View>
      )}

      <Pressable disabled={saving} onPress={submit} style={styles.saveButton}>
        <Text style={styles.saveLabel}>
          {saving
            ? mode === "starter"
              ? "Building starter pack..."
              : "Saving..."
            : mode === "starter"
              ? "Add starter pack"
              : `Save ${mode}`}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function Field({
  label,
  multiline,
  ...props
}: {
  label: string;
  multiline?: boolean;
  onChangeText: (value: string) => void;
  placeholder: string;
  value: string;
  inputMode?: "text" | "numeric" | "email" | "tel" | "search" | "url" | "decimal";
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        multiline={multiline}
        placeholderTextColor={theme.colors.inkSoft}
        style={[styles.input, multiline && styles.inputMultiline]}
        {...props}
      />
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
    paddingBottom: 40,
    rowGap: 18
  },
  title: {
    color: theme.colors.ink,
    fontSize: 30,
    fontWeight: "900"
  },
  copy: {
    color: theme.colors.inkSoft,
    fontSize: 15,
    lineHeight: 22
  },
  toggleRow: {
    columnGap: 10,
    flexDirection: "row"
  },
  toggleChip: {
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  toggleChipActive: {
    backgroundColor: theme.colors.ink
  },
  toggleLabel: {
    color: theme.colors.ink,
    fontSize: 13,
    fontWeight: "800",
    textTransform: "capitalize"
  },
  toggleLabelActive: {
    color: theme.colors.surface
  },
  formCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    padding: 20,
    rowGap: 16
  },
  field: {
    rowGap: 8
  },
  fieldLabel: {
    color: theme.colors.ink,
    fontSize: 14,
    fontWeight: "800"
  },
  input: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderRadius: 16,
    borderWidth: 1,
    color: theme.colors.ink,
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 14
  },
  inputMultiline: {
    minHeight: 110,
    textAlignVertical: "top"
  },
  priorityRow: {
    columnGap: 10,
    flexDirection: "row"
  },
  priorityChip: {
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  priorityChipActive: {
    backgroundColor: theme.colors.coral
  },
  priorityLabel: {
    color: theme.colors.ink,
    fontSize: 13,
    fontWeight: "800",
    textTransform: "capitalize"
  },
  priorityLabelActive: {
    color: theme.colors.surface
  },
  projectPicker: {
    rowGap: 10
  },
  projectChips: {
    columnGap: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 10
  },
  projectChip: {
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  projectChipActive: {
    backgroundColor: theme.colors.teal
  },
  projectChipLabel: {
    color: theme.colors.ink,
    fontSize: 13,
    fontWeight: "800"
  },
  projectChipLabelActive: {
    color: theme.colors.surface
  },
  starterIntro: {
    rowGap: 8
  },
  starterCopy: {
    color: theme.colors.inkSoft,
    fontSize: 14,
    lineHeight: 21
  },
  starterChipGrid: {
    columnGap: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 10
  },
  starterChip: {
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  starterChipActive: {
    backgroundColor: theme.colors.teal
  },
  starterChipLabel: {
    color: theme.colors.ink,
    fontSize: 13,
    fontWeight: "800"
  },
  starterChipLabelActive: {
    color: theme.colors.surface
  },
  starterPreview: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    padding: 18,
    rowGap: 14
  },
  starterPreviewTitle: {
    color: theme.colors.ink,
    fontSize: 22,
    fontWeight: "900"
  },
  starterPreviewCopy: {
    color: theme.colors.inkSoft,
    fontSize: 15,
    lineHeight: 22
  },
  starterMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    columnGap: 16
  },
  starterMetaLabel: {
    color: theme.colors.ink,
    flex: 1,
    fontSize: 13,
    fontWeight: "800"
  },
  starterOutcome: {
    color: theme.colors.teal,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 21
  },
  starterTaskList: {
    rowGap: 12
  },
  starterTaskRow: {
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
    paddingTop: 12,
    rowGap: 4
  },
  starterTaskTitle: {
    color: theme.colors.ink,
    fontSize: 15,
    fontWeight: "800"
  },
  starterTaskMeta: {
    color: theme.colors.inkSoft,
    fontSize: 13,
    fontWeight: "600"
  },
  starterHint: {
    color: theme.colors.inkSoft,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 19
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: theme.colors.ink,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 16
  },
  saveLabel: {
    color: theme.colors.surface,
    fontSize: 15,
    fontWeight: "800"
  }
});
