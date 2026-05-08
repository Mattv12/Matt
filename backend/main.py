import os
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI
from fastapi import HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .config import load_env_file
from .models import init_db
from .database import DB_PATH, get_connection
from .reminders import compute_reminder_at, get_twilio_config, start_reminder_thread

load_env_file()


class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None


class ProjectResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    status: str
    created_at: str


class CreateProjectResponse(BaseModel):
    message: str
    project_id: int
    project: ProjectCreate


class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    status: Optional[str] = "pending"
    priority: Optional[str] = "medium"
    due_date: Optional[str] = None
    project_id: Optional[int] = None
    reminder_at: Optional[str] = None
    estimated_minutes: Optional[int] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[str] = None
    project_id: Optional[int] = None
    reminder_at: Optional[str] = None
    estimated_minutes: Optional[int] = None


def dump_model(model, **kwargs):
    if hasattr(model, "model_dump"):
        return model.model_dump(**kwargs)
    return model.dict(**kwargs)


def parse_allowed_origins():
    raw_origins = os.getenv("ALLOWED_ORIGINS", "*").strip()
    if raw_origins == "*":
        return ["*"]
    return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    start_reminder_thread()
    yield


app = FastAPI(
    title="Matt's Life API",
    description="Life-tracking API for tasks, projects, reminders, and dashboard data.",
    version="1.0.0",
    lifespan=lifespan,
)

allowed_origins = parse_allowed_origins()
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=allowed_origins != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"message": "Matt's Life API is running"}


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "twilio_configured": bool(get_twilio_config()),
        "database_path": str(DB_PATH),
    }


@app.get("/projects")
def get_projects():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT
            p.*,
            COUNT(t.id) AS task_count,
            SUM(CASE WHEN t.id IS NOT NULL AND t.status != 'completed' THEN 1 ELSE 0 END) AS open_task_count
        FROM projects p
        LEFT JOIN tasks t ON t.project_id = p.id
        GROUP BY p.id
        ORDER BY datetime(p.created_at) DESC
        """
    )
    rows = cursor.fetchall()
    conn.close()

    return [dict(row) for row in rows]


@app.get("/projects/{project_id}")
def get_project(project_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT
            p.*,
            COUNT(t.id) AS task_count,
            SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) AS completed_task_count,
            SUM(CASE WHEN t.id IS NOT NULL AND t.status != 'completed' THEN 1 ELSE 0 END) AS open_task_count
        FROM projects p
        LEFT JOIN tasks t ON t.project_id = p.id
        WHERE p.id = ?
        GROUP BY p.id
        """,
        (project_id,),
    )
    project_row = cursor.fetchone()
    if not project_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Project not found")

    cursor.execute(
        """
        SELECT t.*, p.name AS project_name
        FROM tasks t
        LEFT JOIN projects p ON p.id = t.project_id
        WHERE t.project_id = ?
        ORDER BY
            CASE t.priority
                WHEN 'high' THEN 0
                WHEN 'medium' THEN 1
                ELSE 2
            END,
            datetime(COALESCE(t.due_date, '9999-12-31T23:59:59')) ASC,
            datetime(t.created_at) DESC
        """,
        (project_id,),
    )
    tasks = [dict(row) for row in cursor.fetchall()]
    conn.close()

    return {
        "project": dict(project_row),
        "tasks": tasks,
    }


@app.get("/tasks")
def get_tasks():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT t.*, p.name AS project_name
        FROM tasks t
        LEFT JOIN projects p ON p.id = t.project_id
        ORDER BY datetime(t.created_at) DESC
        """
    )
    rows = cursor.fetchall()
    conn.close()

    return [dict(row) for row in rows]


@app.get("/tasks/{task_id}")
def get_task(task_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT t.*, p.name AS project_name
        FROM tasks t
        LEFT JOIN projects p ON p.id = t.project_id
        WHERE t.id = ?
        """,
        (task_id,),
    )
    row = cursor.fetchone()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Task not found")

    return dict(row)


@app.get("/dashboard")
def get_dashboard():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) AS count FROM projects")
    project_count = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) AS count FROM tasks")
    task_count = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) AS count FROM tasks WHERE status != 'completed'")
    open_task_count = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) AS count FROM tasks WHERE status = 'completed'")
    completed_task_count = cursor.fetchone()["count"]

    cursor.execute(
        """
        SELECT COUNT(*) AS count
        FROM tasks
        WHERE status != 'completed'
          AND due_date IS NOT NULL
          AND datetime(due_date) < datetime('now')
        """
    )
    overdue_task_count = cursor.fetchone()["count"]

    cursor.execute(
        """
        SELECT t.*, p.name AS project_name
        FROM tasks t
        LEFT JOIN projects p ON p.id = t.project_id
        WHERE t.status != 'completed'
        ORDER BY
            CASE t.priority
                WHEN 'high' THEN 0
                WHEN 'medium' THEN 1
                ELSE 2
            END,
            datetime(COALESCE(t.due_date, '9999-12-31T23:59:59')) ASC,
            datetime(t.created_at) DESC
        LIMIT 5
        """
    )
    focus_tasks = [dict(row) for row in cursor.fetchall()]

    cursor.execute(
        """
        SELECT
            p.*,
            COUNT(t.id) AS task_count,
            SUM(CASE WHEN t.id IS NOT NULL AND t.status != 'completed' THEN 1 ELSE 0 END) AS open_task_count
        FROM projects p
        LEFT JOIN tasks t ON t.project_id = p.id
        GROUP BY p.id
        ORDER BY datetime(p.created_at) DESC
        LIMIT 4
        """
    )
    active_projects = [dict(row) for row in cursor.fetchall()]

    cursor.execute(
        """
        SELECT t.*, p.name AS project_name
        FROM tasks t
        LEFT JOIN projects p ON p.id = t.project_id
        WHERE t.reminder_at IS NOT NULL
          AND t.status != 'completed'
          AND datetime(t.reminder_at) >= datetime('now')
        ORDER BY datetime(t.reminder_at) ASC
        LIMIT 5
        """
    )
    upcoming_reminders = [dict(row) for row in cursor.fetchall()]

    conn.close()

    return {
        "summary": {
            "projects": project_count,
            "tasks": task_count,
            "open_tasks": open_task_count,
            "completed_tasks": completed_task_count,
            "overdue_tasks": overdue_task_count,
        },
        "focus_tasks": focus_tasks,
        "active_projects": active_projects,
        "upcoming_reminders": upcoming_reminders,
    }


@app.post("/projects")
def create_project(project: ProjectCreate):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        INSERT INTO projects (name, description)
        VALUES (?, ?)
        """,
        (project.name, project.description),
    )

    conn.commit()
    project_id = cursor.lastrowid
    conn.close()

    return {
        "message": "Project created successfully",
        "project_id": project_id,
        "project": dump_model(project),
    }


@app.post("/tasks")
def create_task(task: TaskCreate):
    reminder_at = compute_reminder_at(task.reminder_at, task.estimated_minutes)

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        INSERT INTO tasks (
            title,
            description,
            status,
            priority,
            due_date,
            project_id,
            reminder_at,
            estimated_minutes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            task.title,
            task.description,
            task.status,
            task.priority,
            task.due_date,
            task.project_id,
            reminder_at,
            task.estimated_minutes,
        ),
    )

    conn.commit()
    task_id = cursor.lastrowid
    conn.close()

    return {
        "message": "Task created successfully",
        "task_id": task_id,
        "task": {
            **dump_model(task),
            "reminder_at": reminder_at,
        },
    }


@app.patch("/tasks/{task_id}")
def update_task(task_id: int, task: TaskUpdate):
    task_data = dump_model(task, exclude_unset=True)
    if not task_data:
        raise HTTPException(status_code=400, detail="No task fields provided")

    if "reminder_at" in task_data or "estimated_minutes" in task_data:
        task_data["reminder_at"] = compute_reminder_at(
            task_data.get("reminder_at"),
            task_data.get("estimated_minutes"),
        )
        task_data["notified_at"] = None
        task_data["notification_status"] = "pending"

    if task_data.get("status") == "completed":
        task_data["notified_at"] = task_data.get("notified_at")

    allowed_fields = [
        "title",
        "description",
        "status",
        "priority",
        "due_date",
        "project_id",
        "reminder_at",
        "estimated_minutes",
        "notified_at",
        "notification_status",
    ]
    update_pairs = []
    values = []
    for field in allowed_fields:
        if field in task_data:
            update_pairs.append(f"{field} = ?")
            values.append(task_data[field])

    if not update_pairs:
        raise HTTPException(status_code=400, detail="No valid task fields provided")

    values.append(task_id)

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM tasks WHERE id = ?", (task_id,))
    existing = cursor.fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Task not found")

    cursor.execute(
        f"UPDATE tasks SET {', '.join(update_pairs)} WHERE id = ?",
        tuple(values),
    )
    conn.commit()
    cursor.execute(
        """
        SELECT t.*, p.name AS project_name
        FROM tasks t
        LEFT JOIN projects p ON p.id = t.project_id
        WHERE t.id = ?
        """,
        (task_id,),
    )
    updated_task = cursor.fetchone()
    conn.close()

    return {
        "message": "Task updated successfully",
        "task": dict(updated_task),
    }
