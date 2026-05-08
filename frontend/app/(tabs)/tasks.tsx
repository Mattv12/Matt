import { startTransition, useDeferredValue, useEffect, useEffectEvent, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

import { useIsFocused } from "@react-navigation/native";
import { Link } from "expo-router";

import { EmptyState } from "../../components/EmptyState";
import { ScreenFrame } from "../../components/ScreenFrame";
import { TaskCard } from "../../components/TaskCard";
import { theme } from "../../constants/theme";
import { getTasks } from "../../lib/api";
import { syncTaskNotifications } from "../../lib/notifications";
import type { Task } from "../../types/api";

type FilterKey = "all" | "open" | "completed";

export default function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [error, setError] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(searchText);
  const isFocused = useIsFocused();

  const loadTasks = useEffectEvent(async () => {
    try {
      setError(null);
      const payload = await getTasks();
      await syncTaskNotifications(payload);

      startTransition(() => {
        setTasks(payload);
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load tasks");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  });

  useEffect(() => {
    if (!isFocused) {
      return;
    }

    void loadTasks();
  }, [isFocused]);

  const filteredTasks = tasks.filter((task) => {
    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "open" && task.status !== "completed") ||
      (activeFilter === "completed" && task.status === "completed");

    const matchesSearch =
      !deferredSearch.trim() ||
      task.title.toLowerCase().includes(deferredSearch.toLowerCase()) ||
      task.description?.toLowerCase().includes(deferredSearch.toLowerCase()) ||
      task.project_name?.toLowerCase().includes(deferredSearch.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <View style={styles.loadingState}>
        <ActivityIndicator color={theme.colors.ink} size="large" />
        <Text style={styles.loadingLabel}>Loading your tasks...</Text>
      </View>
    );
  }

  return (
    <ScreenFrame
      refreshControl={
        <RefreshControl
          onRefresh={() => {
            setRefreshing(true);
            void loadTasks();
          }}
          refreshing={refreshing}
          tintColor={theme.colors.ink}
        />
      }
    >
      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>Tasks</Text>
        <Text style={styles.headerCopy}>
          Search, filter, and jump into detail screens without losing the bigger picture.
        </Text>
        <Link href={{ pathname: "/modal", params: { mode: "starter" } }} asChild>
          <Pressable style={styles.starterButton}>
            <Text style={styles.starterButtonLabel}>Load starter tasks</Text>
          </Pressable>
        </Link>
        <TextInput
          onChangeText={setSearchText}
          placeholder="Search tasks, notes, or projects"
          placeholderTextColor={theme.colors.inkSoft}
          style={styles.searchInput}
          value={searchText}
        />
      </View>

      <View style={styles.filterRow}>
        {(["all", "open", "completed"] as const).map((filter) => {
          const active = filter === activeFilter;

          return (
            <Pressable
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterLabel, active && styles.filterLabelActive]}>
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {error ? <Text style={styles.errorLabel}>{error}</Text> : null}

      <View style={styles.summaryRow}>
        <Text style={styles.summaryText}>{filteredTasks.length} tasks in view</Text>
        <Text style={styles.summaryText}>
          {tasks.filter((task) => task.status !== "completed").length} still open
        </Text>
      </View>

      {filteredTasks.length ? (
        filteredTasks.map((task) => <TaskCard key={task.id} task={task} />)
      ) : (
        <EmptyState
          title="No matches right now"
          message="Try a different filter or add a new task from the modal."
        />
      )}
    </ScreenFrame>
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
  headerCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    padding: 20,
    rowGap: 12
  },
  headerTitle: {
    color: theme.colors.ink,
    fontSize: 30,
    fontWeight: "900"
  },
  headerCopy: {
    color: theme.colors.inkSoft,
    fontSize: 15,
    lineHeight: 22
  },
  starterButton: {
    alignSelf: "flex-start",
    backgroundColor: theme.colors.tealSoft,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  starterButtonLabel: {
    color: theme.colors.ink,
    fontSize: 13,
    fontWeight: "800"
  },
  searchInput: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderRadius: 16,
    borderWidth: 1,
    color: theme.colors.ink,
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 14
  },
  filterRow: {
    columnGap: 10,
    flexDirection: "row"
  },
  filterChip: {
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  filterChipActive: {
    backgroundColor: theme.colors.ink
  },
  filterLabel: {
    color: theme.colors.ink,
    fontSize: 13,
    fontWeight: "800",
    textTransform: "capitalize"
  },
  filterLabelActive: {
    color: theme.colors.surface
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  summaryText: {
    color: theme.colors.inkSoft,
    fontSize: 13,
    fontWeight: "700"
  },
  errorLabel: {
    color: theme.colors.danger,
    fontSize: 14,
    fontWeight: "700"
  }
});
