import base64
import os
import threading
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

from .database import get_connection


REMINDER_POLL_SECONDS = 30
_reminder_thread = None
_reminder_thread_lock = threading.Lock()


def utc_now_iso():
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def parse_datetime(value):
    if not value:
        return None

    normalized_value = value.strip().replace("Z", "+00:00")
    try:
        return datetime.fromisoformat(normalized_value)
    except ValueError:
        return None


def compute_reminder_at(reminder_at, estimated_minutes):
    if reminder_at:
        return reminder_at

    if estimated_minutes is None:
        return None

    reminder_time = datetime.now(timezone.utc) + timedelta(minutes=estimated_minutes)
    return reminder_time.replace(microsecond=0).isoformat()


def get_twilio_config():
    account_sid = os.getenv("TWILIO_ACCOUNT_SID")
    auth_token = os.getenv("TWILIO_AUTH_TOKEN")
    from_number = os.getenv("TWILIO_FROM_NUMBER")
    to_number = os.getenv("TWILIO_TO_NUMBER")

    if not all([account_sid, auth_token, from_number, to_number]):
        return None

    return {
        "account_sid": account_sid,
        "auth_token": auth_token,
        "from_number": from_number,
        "to_number": to_number,
    }


def send_twilio_sms(message):
    config = get_twilio_config()
    if not config:
        return False, "Twilio environment variables are not configured"

    url = (
        "https://api.twilio.com/2010-04-01/Accounts/"
        f"{config['account_sid']}/Messages.json"
    )
    payload = urllib.parse.urlencode(
        {
            "From": config["from_number"],
            "To": config["to_number"],
            "Body": message,
        }
    ).encode("utf-8")

    request = urllib.request.Request(url, data=payload, method="POST")
    credentials = f"{config['account_sid']}:{config['auth_token']}".encode("utf-8")
    encoded_credentials = base64.b64encode(credentials).decode("ascii")
    request.add_header("Authorization", f"Basic {encoded_credentials}")
    request.add_header("Content-Type", "application/x-www-form-urlencoded")

    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            if 200 <= response.status < 300:
                return True, None
            return False, f"Twilio returned HTTP {response.status}"
    except urllib.error.HTTPError as exc:
        try:
            error_body = exc.read().decode("utf-8")
        except Exception:
            error_body = ""
        return False, f"Twilio HTTPError {exc.code}: {error_body}"
    except Exception as exc:
        return False, str(exc)


def build_task_message(task_row):
    title = task_row["title"]
    priority = task_row["priority"] or "medium"
    description = task_row["description"] or "No description provided."
    return f"Task reminder: {title} is due now. Priority: {priority}. {description}"


def fetch_due_tasks():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT *
        FROM tasks
        WHERE reminder_at IS NOT NULL
          AND status != 'completed'
          AND (notified_at IS NULL OR notified_at = '')
          AND datetime(reminder_at) <= datetime('now')
        ORDER BY datetime(reminder_at) ASC
        """
    )
    rows = cursor.fetchall()
    conn.close()
    return rows


def mark_task_notification(task_id, status, notified_at=None):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        UPDATE tasks
        SET notification_status = ?, notified_at = ?
        WHERE id = ?
        """,
        (status, notified_at, task_id),
    )
    conn.commit()
    conn.close()


def process_due_tasks():
    for task in fetch_due_tasks():
        message = build_task_message(task)
        success, error_message = send_twilio_sms(message)
        if success:
            mark_task_notification(task["id"], "sent", utc_now_iso())
        else:
            mark_task_notification(task["id"], f"failed: {error_message}", None)


def reminder_worker():
    while True:
        try:
            process_due_tasks()
        except Exception:
            pass
        threading.Event().wait(REMINDER_POLL_SECONDS)


def start_reminder_thread():
    global _reminder_thread

    with _reminder_thread_lock:
        if _reminder_thread and _reminder_thread.is_alive():
            return _reminder_thread

        _reminder_thread = threading.Thread(
            target=reminder_worker,
            daemon=True,
            name="task-reminders",
        )
        _reminder_thread.start()
        return _reminder_thread
