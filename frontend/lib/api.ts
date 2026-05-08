import { Platform } from "react-native";

import type {
  CreateProjectPayload,
  CreateTaskPayload,
  DashboardData,
  HealthResponse,
  Project,
  ProjectDetailData,
  Task,
  UpdateTaskPayload
} from "../types/api";

const fallbackApiUrl =
  Platform.OS === "android" ? "http://10.0.2.2:8000" : "http://127.0.0.1:8000";

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? fallbackApiUrl;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const payload = await response.json();
      if (typeof payload?.detail === "string") {
        message = payload.detail;
      }
    } catch {
      // Keep the generic message when the server does not return JSON.
    }

    throw new Error(message);
  }

  return (await response.json()) as T;
}

export async function getDashboard() {
  return request<DashboardData>("/dashboard");
}

export async function getHealth() {
  return request<HealthResponse>("/health");
}

export async function getTasks() {
  return request<Task[]>("/tasks");
}

export async function getTask(taskId: number) {
  return request<Task>(`/tasks/${taskId}`);
}

export async function updateTask(taskId: number, payload: UpdateTaskPayload) {
  return request<{ message: string; task: Task }>(`/tasks/${taskId}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export async function createTask(payload: CreateTaskPayload) {
  return request<{ message: string; task_id: number; task: Task }>("/tasks", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function getProjects() {
  return request<Project[]>("/projects");
}

export async function getProject(projectId: number) {
  return request<ProjectDetailData>(`/projects/${projectId}`);
}

export async function createProject(payload: CreateProjectPayload) {
  return request<{ message: string; project_id: number; project: Project }>("/projects", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
