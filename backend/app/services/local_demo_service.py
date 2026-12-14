import base64
import hashlib
import hmac
import json
import sqlite3
import time
from pathlib import Path
from typing import Any
from uuid import uuid4

from fastapi import HTTPException, status

from app.core.config import BACKEND_DIR, Settings
from app.services.demo_seed_data import (
    DEMO_EMAIL,
    DEMO_LOCAL_USER_ID,
    DEMO_PASSWORD_DEFAULT,
    DEMO_PROFILE_DATA,
    build_demo_dataset,
)

DEMO_DB_PATH = BACKEND_DIR / "data" / "demo_local.db"
LOCAL_DEMO_TOKEN_ISSUER = "agrivision-local-demo"


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64url_decode(encoded: str) -> bytes:
    padding = "=" * (-len(encoded) % 4)
    return base64.urlsafe_b64decode(encoded + padding)


def issue_local_demo_token(settings: Settings, ttl_seconds: int = 86400) -> str:
    """Issue a signed dev-only local demo JWT (never accepted in production)."""
    if not settings.demo_mode_allowed:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Demo mode is disabled outside development.",
        )

    header = _b64url_encode(json.dumps({"alg": "HS256", "typ": "JWT"}).encode("utf-8"))
    now = int(time.time())
    payload = _b64url_encode(
        json.dumps(
            {
                "iss": LOCAL_DEMO_TOKEN_ISSUER,
                "sub": DEMO_LOCAL_USER_ID,
                "email": DEMO_EMAIL,
                "role": "user",
                "account_type": "demo",
                "is_demo": True,
                "iat": now,
                "exp": now + ttl_seconds,
            }
        ).encode("utf-8")
    )
    signing_input = f"{header}.{payload}".encode("ascii")
    sig = hmac.new(
        settings.DEMO_JWT_SECRET.encode("utf-8"),
        signing_input,
        hashlib.sha256,
    ).digest()
    return f"{header}.{payload}.{_b64url_encode(sig)}"


def verify_local_demo_token(token: str, settings: Settings) -> dict[str, Any] | None:
    """Return decoded claims if token is a valid dev-only local demo token, else None."""
    if not settings.demo_mode_allowed or settings.supabase_configured:
        return None

    parts = token.split(".")
    if len(parts) != 3:
        return None

    try:
        header_bytes = _b64url_decode(parts[0])
        payload_bytes = _b64url_decode(parts[1])
        sig_bytes = _b64url_decode(parts[2])
        header = json.loads(header_bytes)
        claims = json.loads(payload_bytes)
    except Exception:
        return None

    if header.get("alg") != "HS256" or claims.get("iss") != LOCAL_DEMO_TOKEN_ISSUER:
        return None

    signing_input = f"{parts[0]}.{parts[1]}".encode("ascii")
    expected_sig = hmac.new(
        settings.DEMO_JWT_SECRET.encode("utf-8"),
        signing_input,
        hashlib.sha256,
    ).digest()
    if not hmac.compare_digest(sig_bytes, expected_sig):
        return None

    if int(claims.get("exp", 0)) < int(time.time()):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Demo session expired. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return claims


def validate_demo_credentials(email: str, password: str) -> bool:
    return email.strip().lower() == DEMO_EMAIL and password == DEMO_PASSWORD_DEFAULT


def _connect(db_path: Path | None = None) -> sqlite3.Connection:
    target = db_path or DEMO_DB_PATH
    target.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(target))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def _create_schema(conn: sqlite3.Connection) -> None:
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS profiles (
            id TEXT PRIMARY KEY,
            email TEXT NOT NULL,
            full_name TEXT NOT NULL DEFAULT '',
            role TEXT NOT NULL DEFAULT 'user',
            account_type TEXT NOT NULL DEFAULT 'demo',
            is_demo INTEGER NOT NULL DEFAULT 1,
            location TEXT NOT NULL DEFAULT '',
            avatar_url TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS plants (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            name TEXT NOT NULL,
            crop_type TEXT NOT NULL,
            botanical_name TEXT NOT NULL DEFAULT '',
            plot_location TEXT NOT NULL DEFAULT '',
            health_status TEXT NOT NULL DEFAULT 'unscanned',
            last_scanned_at TEXT,
            notes TEXT NOT NULL DEFAULT '',
            is_demo INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS plant_scans (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            plant_id TEXT,
            crop_identified TEXT,
            is_healthy INTEGER,
            overall_severity TEXT NOT NULL DEFAULT 'pending',
            model_status TEXT NOT NULL DEFAULT 'awaiting_model',
            ai_confidence REAL,
            notes TEXT NOT NULL DEFAULT '',
            scanned_at TEXT NOT NULL,
            created_at TEXT NOT NULL,
            is_demo INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS scan_images (
            id TEXT PRIMARY KEY,
            scan_id TEXT NOT NULL,
            user_id TEXT NOT NULL,
            storage_bucket TEXT NOT NULL DEFAULT 'plant-scans',
            storage_path TEXT NOT NULL,
            mime_type TEXT NOT NULL,
            file_size_bytes INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            is_demo INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS disease_records (
            id TEXT PRIMARY KEY,
            scan_id TEXT NOT NULL,
            user_id TEXT NOT NULL,
            disease_name TEXT NOT NULL,
            severity TEXT NOT NULL,
            confidence REAL,
            affected_area_pct REAL,
            detected_at TEXT NOT NULL,
            created_at TEXT NOT NULL,
            is_demo INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS recommendations (
            id TEXT PRIMARY KEY,
            scan_id TEXT,
            disease_record_id TEXT,
            user_id TEXT NOT NULL,
            category TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            source TEXT NOT NULL DEFAULT 'knowledge_base',
            is_completed INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL,
            is_demo INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS notifications (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            scan_id TEXT,
            title TEXT NOT NULL,
            message TEXT NOT NULL,
            severity TEXT NOT NULL DEFAULT 'info',
            is_read INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL,
            is_demo INTEGER NOT NULL DEFAULT 1
        );
        """
    )


def seed_local_demo_db(reset: bool = False, db_path: Path | None = None) -> dict[str, int]:
    """Seed or reset the isolated local SQLite demo database (development only)."""
    with _connect(db_path) as conn:
        _create_schema(conn)

        existing = conn.execute(
            "SELECT COUNT(*) FROM plants WHERE user_id = ? AND is_demo = 1",
            (DEMO_LOCAL_USER_ID,),
        ).fetchone()[0]

        if existing > 0 and not reset:
            scan_count = conn.execute(
                "SELECT COUNT(*) FROM plant_scans WHERE user_id = ? AND is_demo = 1",
                (DEMO_LOCAL_USER_ID,),
            ).fetchone()[0]
            return {"plants": int(existing), "plant_scans": int(scan_count)}

        for tbl in (
            "notifications",
            "recommendations",
            "disease_records",
            "scan_images",
            "plant_scans",
            "plants",
            "profiles",
        ):
            conn.execute(f"DELETE FROM {tbl} WHERE is_demo = 1")

        now_iso = time.strftime("%Y-%m-%dT%H:%M:%S+00:00", time.gmtime())
        conn.execute(
            """
            INSERT INTO profiles (id, email, full_name, role, account_type, is_demo, location, avatar_url, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, 1, ?, NULL, ?, ?)
            """,
            (
                DEMO_LOCAL_USER_ID,
                DEMO_PROFILE_DATA["email"],
                DEMO_PROFILE_DATA["full_name"],
                DEMO_PROFILE_DATA["role"],
                DEMO_PROFILE_DATA["account_type"],
                DEMO_PROFILE_DATA["location"],
                now_iso,
                now_iso,
            ),
        )

        dataset = build_demo_dataset(DEMO_LOCAL_USER_ID)
        for plant in dataset["plants"]:
            conn.execute(
                """
                INSERT INTO plants (id, user_id, name, crop_type, botanical_name, plot_location, health_status, last_scanned_at, notes, is_demo, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
                """,
                (
                    plant["id"],
                    plant["user_id"],
                    plant["name"],
                    plant["crop_type"],
                    plant["botanical_name"],
                    plant["plot_location"],
                    plant["health_status"],
                    plant["last_scanned_at"],
                    plant["notes"],
                    now_iso,
                    now_iso,
                ),
            )

        for scan in dataset["plant_scans"]:
            conn.execute(
                """
                INSERT INTO plant_scans (id, user_id, plant_id, crop_identified, is_healthy, overall_severity, model_status, ai_confidence, notes, scanned_at, created_at, is_demo)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
                """,
                (
                    scan["id"],
                    scan["user_id"],
                    scan["plant_id"],
                    scan["crop_identified"],
                    1 if scan["is_healthy"] else 0,
                    scan["overall_severity"],
                    scan["model_status"],
                    scan["ai_confidence"],
                    scan["notes"],
                    scan["scanned_at"],
                    scan["created_at"],
                ),
            )

        for dis in dataset["disease_records"]:
            conn.execute(
                """
                INSERT INTO disease_records (id, scan_id, user_id, disease_name, severity, confidence, affected_area_pct, detected_at, created_at, is_demo)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
                """,
                (
                    dis["id"],
                    dis["scan_id"],
                    dis["user_id"],
                    dis["disease_name"],
                    dis["severity"],
                    dis["confidence"],
                    dis["affected_area_pct"],
                    dis["detected_at"],
                    dis["created_at"],
                ),
            )

        for rec in dataset["recommendations"]:
            conn.execute(
                """
                INSERT INTO recommendations (id, scan_id, disease_record_id, user_id, category, title, description, source, is_completed, created_at, is_demo)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
                """,
                (
                    rec["id"],
                    rec["scan_id"],
                    rec["disease_record_id"],
                    rec["user_id"],
                    rec["category"],
                    rec["title"],
                    rec["description"],
                    rec["source"],
                    1 if rec["is_completed"] else 0,
                    rec["created_at"],
                ),
            )

        for notif in dataset["notifications"]:
            conn.execute(
                """
                INSERT INTO notifications (id, user_id, scan_id, title, message, severity, is_read, created_at, is_demo)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
                """,
                (
                    notif["id"],
                    notif["user_id"],
                    notif["scan_id"],
                    notif["title"],
                    notif["message"],
                    notif["severity"],
                    1 if notif["is_read"] else 0,
                    notif["created_at"],
                ),
            )

        conn.commit()
        return {
            "plants": len(dataset["plants"]),
            "plant_scans": len(dataset["plant_scans"]),
            "disease_records": len(dataset["disease_records"]),
            "recommendations": len(dataset["recommendations"]),
            "notifications": len(dataset["notifications"]),
        }


def remove_local_demo_db(db_path: Path | None = None) -> bool:
    target = db_path or DEMO_DB_PATH
    if target.exists():
        target.unlink()
        return True
    return False


def ensure_local_demo_seeded(db_path: Path | None = None) -> None:
    seed_local_demo_db(reset=False, db_path=db_path)


def _normalize_row(table: str, row: sqlite3.Row) -> dict[str, Any]:
    d = dict(row)
    for bool_col in ("is_demo", "is_completed", "is_read"):
        if bool_col in d and d[bool_col] is not None:
            d[bool_col] = bool(d[bool_col])
    if "is_healthy" in d and d["is_healthy"] is not None:
        d["is_healthy"] = bool(d["is_healthy"])
    return d


def local_demo_select(
    table: str,
    user_id: str,
    params: dict[str, str] | None = None,
    db_path: Path | None = None,
) -> list[dict[str, Any]]:
    ensure_local_demo_seeded(db_path)
    params = params or {}

    allowed_tables = {
        "profiles",
        "plants",
        "plant_scans",
        "scan_images",
        "disease_records",
        "recommendations",
        "notifications",
    }
    if table not in allowed_tables:
        raise ValueError(f"Unsupported table: {table}")

    where_clauses = ["is_demo = 1"]
    values: list[Any] = []
    if table == "profiles":
        where_clauses.append("id = ?")
        values.append(user_id)
    else:
        where_clauses.append("user_id = ?")
        values.append(user_id)

    for key, raw_val in params.items():
        if key in ("select", "order"):
            continue
        if raw_val.startswith("eq."):
            where_clauses.append(f"{key} = ?")
            values.append(raw_val[3:])
        elif raw_val.startswith("gte."):
            where_clauses.append(f"{key} >= ?")
            values.append(raw_val[4:])

    order_sql = ""
    if "order" in params:
        col, _, direction = params["order"].partition(".")
        if col.isidentifier():
            dir_sql = "DESC" if direction.lower() == "desc" else "ASC"
            order_sql = f" ORDER BY {col} {dir_sql}"

    sql = f"SELECT * FROM {table} WHERE {' AND '.join(where_clauses)}{order_sql}"
    with _connect(db_path) as conn:
        rows = conn.execute(sql, values).fetchall()
    return [_normalize_row(table, r) for r in rows]


def local_demo_insert(
    table: str,
    payload: dict[str, Any],
    user_id: str,
    db_path: Path | None = None,
) -> dict[str, Any]:
    ensure_local_demo_seeded(db_path)
    now_iso = time.strftime("%Y-%m-%dT%H:%M:%S+00:00", time.gmtime())
    record = {**payload, "id": payload.get("id") or str(uuid4()), "user_id": user_id, "is_demo": 1}

    if table == "plants":
        record.setdefault("health_status", "unscanned")
        record.setdefault("last_scanned_at", None)
        record.setdefault("created_at", now_iso)
        record.setdefault("updated_at", now_iso)
    elif table == "plant_scans":
        record.setdefault("scanned_at", now_iso)
        record.setdefault("created_at", now_iso)
        if record.get("is_healthy") is not None:
            record["is_healthy"] = 1 if record["is_healthy"] else 0
    elif table == "scan_images":
        record.setdefault("created_at", now_iso)

    cols = list(record.keys())
    placeholders = ", ".join("?" for _ in cols)
    sql = f"INSERT INTO {table} ({', '.join(cols)}) VALUES ({placeholders})"

    with _connect(db_path) as conn:
        conn.execute(sql, [record[c] for c in cols])
        conn.commit()
        row = conn.execute(f"SELECT * FROM {table} WHERE id = ?", (record["id"],)).fetchone()
    return _normalize_row(table, row)


def local_demo_update(
    table: str,
    filters: dict[str, str],
    payload: dict[str, Any],
    user_id: str,
    db_path: Path | None = None,
) -> list[dict[str, Any]]:
    ensure_local_demo_seeded(db_path)
    now_iso = time.strftime("%Y-%m-%dT%H:%M:%S+00:00", time.gmtime())
    updates = {**payload}
    if table in ("profiles", "plants"):
        updates["updated_at"] = now_iso

    for b in ("is_completed", "is_read"):
        if b in updates:
            updates[b] = 1 if updates[b] else 0

    set_parts = [f"{k} = ?" for k in updates]
    values: list[Any] = [updates[k] for k in updates]

    where_clauses = ["is_demo = 1"]
    if table == "profiles":
        where_clauses.append("id = ?")
        values.append(user_id)
    else:
        where_clauses.append("user_id = ?")
        values.append(user_id)

    for key, raw_val in filters.items():
        if raw_val.startswith("eq."):
            where_clauses.append(f"{key} = ?")
            values.append(raw_val[3:])

    with _connect(db_path) as conn:
        conn.execute(
            f"UPDATE {table} SET {', '.join(set_parts)} WHERE {' AND '.join(where_clauses)}",
            values,
        )
        conn.commit()
        select_vals = values[len(updates):]
        rows = conn.execute(
            f"SELECT * FROM {table} WHERE {' AND '.join(where_clauses)}",
            select_vals,
        ).fetchall()
    return [_normalize_row(table, r) for r in rows]


def local_demo_delete(
    table: str,
    filters: dict[str, str],
    user_id: str,
    db_path: Path | None = None,
) -> list[dict[str, Any]]:
    ensure_local_demo_seeded(db_path)
    where_clauses = ["is_demo = 1", "user_id = ?"]
    values: list[Any] = [user_id]
    for key, raw_val in filters.items():
        if raw_val.startswith("eq."):
            where_clauses.append(f"{key} = ?")
            values.append(raw_val[3:])

    with _connect(db_path) as conn:
        rows = conn.execute(
            f"SELECT * FROM {table} WHERE {' AND '.join(where_clauses)}",
            values,
        ).fetchall()
        if rows:
            conn.execute(
                f"DELETE FROM {table} WHERE {' AND '.join(where_clauses)}",
                values,
            )
            conn.commit()
    return [_normalize_row(table, r) for r in rows]
