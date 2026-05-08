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
import { ProjectCard } from "../../components/ProjectCard";
import { ScreenFrame } from "../../components/ScreenFrame";
import { theme } from "../../constants/theme";
import { getProjects } from "../../lib/api";
import type { Project } from "../../types/api";

export default function ProjectsScreen() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(searchText);
  const isFocused = useIsFocused();

  const loadProjects = useEffectEvent(async () => {
    try {
      setError(null);
      const payload = await getProjects();

      startTransition(() => {
        setProjects(payload);
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load projects");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  });

  useEffect(() => {
    if (!isFocused) {
      return;
    }

    void loadProjects();
  }, [isFocused]);

  const filteredProjects = projects.filter((project) => {
    if (!deferredSearch.trim()) {
      return true;
    }

    const query = deferredSearch.toLowerCase();
    return (
      project.name.toLowerCase().includes(query) ||
      project.description?.toLowerCase().includes(query)
    );
  });

  if (loading) {
    return (
      <View style={styles.loadingState}>
        <ActivityIndicator color={theme.colors.ink} size="large" />
        <Text style={styles.loadingLabel}>Loading your projects...</Text>
      </View>
    );
  }

  return (
    <ScreenFrame
      refreshControl={
        <RefreshControl
          onRefresh={() => {
            setRefreshing(true);
            void loadProjects();
          }}
          refreshing={refreshing}
          tintColor={theme.colors.ink}
        />
      }
    >
      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>Projects</Text>
        <Text style={styles.headerCopy}>
          Group the moving parts of your life into clear lanes so the dashboard stays readable.
        </Text>
        <Link href={{ pathname: "/modal", params: { mode: "starter" } }} asChild>
          <Pressable style={styles.starterButton}>
            <Text style={styles.starterButtonLabel}>Create a starter pack</Text>
          </Pressable>
        </Link>
        <TextInput
          onChangeText={setSearchText}
          placeholder="Search projects"
          placeholderTextColor={theme.colors.inkSoft}
          style={styles.searchInput}
          value={searchText}
        />
      </View>

      {error ? <Text style={styles.errorLabel}>{error}</Text> : null}

      <Text style={styles.summaryText}>{filteredProjects.length} projects in view</Text>

      {filteredProjects.length ? (
        filteredProjects.map((project) => <ProjectCard key={project.id} project={project} />)
      ) : (
        <EmptyState
          title="No projects match that search"
          message="Create a project from the modal or clear the search to see everything again."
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
    backgroundColor: theme.colors.goldSoft,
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
