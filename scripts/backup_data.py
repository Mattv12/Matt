import argparse
import sqlite3
from datetime import datetime, timezone
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DB = REPO_ROOT / "data" / "life_tracker.db"
DEFAULT_BACKUP_DIR = REPO_ROOT / "backups"


def backup_database(source: Path, backup_dir: Path) -> Path:
    if not source.exists():
        raise FileNotFoundError(f"Database not found: {source}")

    backup_dir.mkdir(parents=True, exist_ok=True)
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    destination = backup_dir / f"life_tracker-{timestamp}.db"

    with sqlite3.connect(source) as source_conn:
        with sqlite3.connect(destination) as backup_conn:
            source_conn.backup(backup_conn)

    return destination


def main() -> None:
    parser = argparse.ArgumentParser(description="Create a SQLite backup for Matt's Life data.")
    parser.add_argument("--db", type=Path, default=DEFAULT_DB, help="Path to the SQLite database.")
    parser.add_argument(
        "--backup-dir",
        type=Path,
        default=DEFAULT_BACKUP_DIR,
        help="Directory where timestamped backups should be written.",
    )
    args = parser.parse_args()

    destination = backup_database(args.db, args.backup_dir)
    print(destination)


if __name__ == "__main__":
    main()
