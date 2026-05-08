from .database import get_connection


def ensure_column(cursor, table_name, column_name, column_sql):
    cursor.execute("PRAGMA table_info(%s)" % table_name)
    existing_columns = {row[1] for row in cursor.fetchall()}
    if column_name not in existing_columns:
        cursor.execute(f"ALTER TABLE {table_name} ADD COLUMN {column_sql}")


def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'pending',
        priority TEXT DEFAULT 'medium',
        due_date TEXT,
        project_id INTEGER,
        reminder_at TEXT,
        notified_at TEXT,
        notification_status TEXT DEFAULT 'pending',
        estimated_minutes INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects (id)
    )
    """)

    ensure_column(cursor, "tasks", "reminder_at", "reminder_at TEXT")
    ensure_column(cursor, "tasks", "notified_at", "notified_at TEXT")
    ensure_column(
        cursor,
        "tasks",
        "notification_status",
        "notification_status TEXT DEFAULT 'pending'",
    )
    ensure_column(cursor, "tasks", "estimated_minutes", "estimated_minutes INTEGER")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT,
        project_id INTEGER,
        task_id INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects (id),
        FOREIGN KEY (task_id) REFERENCES tasks (id)
    )
    """)

    conn.commit()
    conn.close()
