import argparse
import shutil
import sqlite3
from datetime import datetime, timezone
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DB = REPO_ROOT / "data" / "life_tracker.db"
DEFAULT_SAFETY_DIR = REPO_ROOT / "backups" / "pre-restore"


def assert_valid_sqlite_database(path: Path) -> None:
    if not path.exists():
        raise FileNotFoundError(f"Backup not found: {path}")

    with sqlite3.connect(path) as conn:
        conn.execute("PRAGMA integrity_check").fetchone()


def restore_database(source: Path, destination: Path, safety_dir: Path) -> Path | None:
    assert_valid_sqlite_database(source)
    destination.parent.mkdir(parents=True, exist_ok=True)

    safety_backup = None
    if destination.exists():
        safety_dir.mkdir(parents=True, exist_ok=True)
        timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        safety_backup = safety_dir / f"life_tracker-before-restore-{timestamp}.db"
        shutil.copy2(destination, safety_backup)

    shutil.copy2(source, destination)
    return safety_backup


def main() -> None:
    parser = argparse.ArgumentParser(description="Restore Matt's Life data from a SQLite backup.")
    parser.add_argument("backup", type=Path, help="Path to the backup .db file to restore.")
    parser.add_argument("--db", type=Path, default=DEFAULT_DB, help="Path to restore the database to.")
    parser.add_argument(
        "--safety-dir",
        type=Path,
        default=DEFAULT_SAFETY_DIR,
        help="Directory for the automatic pre-restore safety copy.",
    )
    parser.add_argument("--yes", action="store_true", help="Confirm that the restore should overwrite the database.")
    args = parser.parse_args()

    if not args.yes:
        raise SystemExit("Restore refused. Re-run with --yes after confirming the backend is stopped.")

    safety_backup = restore_database(args.backup, args.db, args.safety_dir)
    if safety_backup:
        print(f"Safety backup: {safety_backup}")
    print(f"Restored: {args.db}")


if __name__ == "__main__":
    main()
