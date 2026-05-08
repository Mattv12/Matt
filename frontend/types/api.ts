export type TaskStatus = "pending" | "in_progress" | "completed" | string;
export type TaskPriority = "low" | "medium" | "high" | string;

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  project_id: number | null;
  project_name?: string | null;
  reminder_at: string | null;
  notified_at?: string | null;
  notification_status?: string | null;
  estimated_minutes: number | null;
  created_at: string;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  status: string;
  created_at: string;
  task_count?: number;
  open_task_count?: number;
  completed_task_count?: number;
}

export interface DashboardData {
  summary: {
    projects: number;
    tasks: number;
    open_tasks: number;
    completed_tasks: number;
    overdue_tasks: number;
  };
  focus_tasks: Task[];
  active_projects: Project[];
  upcoming_reminders: Task[];
}

export interface HealthResponse {
  status: string;
  twilio_configured: boolean;
  database_path: string;
}

export interface ProjectDetailData {
  project: Project;
  tasks: Task[];
}

export interface CreateProjectPayload {
  name: string;
  description?: string | null;
}

export interface CreateTaskPayload {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  project_id?: number | null;
  reminder_at?: string | null;
  estimated_minutes?: number | null;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  project_id?: number | null;
  reminder_at?: string | null;
  estimated_minutes?: number | null;
}
