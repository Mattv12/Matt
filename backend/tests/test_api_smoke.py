import unittest
from pathlib import Path
from uuid import uuid4
from unittest.mock import patch

from backend import database, main


class ApiSmokeTests(unittest.TestCase):
    def setUp(self):
        test_data_dir = Path(__file__).resolve().parents[2] / "data" / ".test_tmp"
        test_data_dir.mkdir(parents=True, exist_ok=True)
        self.db_path = test_data_dir / f"life_tracker_test_{uuid4().hex}.db"

        self.db_patch = patch.object(database, "DB_PATH", self.db_path)
        self.main_db_patch = patch.object(main, "DB_PATH", self.db_path)

        self.db_patch.start()
        self.main_db_patch.start()
        main.init_db()

    def tearDown(self):
        self.main_db_patch.stop()
        self.db_patch.stop()
        if self.db_path.exists():
            self.db_path.unlink()

    def test_health_uses_isolated_database(self):
        payload = main.health_check()
        self.assertEqual(payload["status"], "ok")
        self.assertEqual(payload["twilio_configured"], bool(main.get_twilio_config()))
        self.assertEqual(payload["database_path"], str(self.db_path))

    def test_project_task_and_dashboard_flow(self):
        project_response = main.create_project(
            main.ProjectCreate(
                **{
                    "name": "Smoke Test Project",
                    "description": "Verifies the core project and task flow."
                }
            )
        )
        project_id = project_response["project_id"]

        task_response = main.create_task(
            main.TaskCreate(
                **{
                    "title": "Smoke test task",
                    "description": "Make sure core task creation works.",
                    "priority": "high",
                    "project_id": project_id,
                    "due_date": "2026-04-20T09:00:00",
                    "estimated_minutes": 45
                }
            )
        )
        created_task = task_response["task"]
        task_id = task_response["task_id"]

        self.assertEqual(created_task["priority"], "high")
        self.assertEqual(created_task["project_id"], project_id)
        self.assertIsNotNone(created_task["reminder_at"])

        tasks = main.get_tasks()
        self.assertEqual(len(tasks), 1)
        self.assertEqual(tasks[0]["project_name"], "Smoke Test Project")

        project_detail = main.get_project(project_id)
        self.assertEqual(project_detail["project"]["open_task_count"], 1)
        self.assertEqual(len(project_detail["tasks"]), 1)

        update_response = main.update_task(
            task_id,
            main.TaskUpdate(status="completed"),
        )
        self.assertEqual(update_response["task"]["status"], "completed")

        summary = main.get_dashboard()["summary"]
        self.assertEqual(summary["projects"], 1)
        self.assertEqual(summary["tasks"], 1)
        self.assertEqual(summary["open_tasks"], 0)
        self.assertEqual(summary["completed_tasks"], 1)
        self.assertEqual(summary["overdue_tasks"], 0)


if __name__ == "__main__":
    unittest.main()
