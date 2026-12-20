r"""
Development-only script to seed, reset, or remove the AgriVision AI demo account
(`demo@agrivision.ai`).

Usage (from backend/):
  .\venv\Scripts\python.exe scripts\seed_demo_account.py --seed
  .\venv\Scripts\python.exe scripts\seed_demo_account.py --reset
  .\venv\Scripts\python.exe scripts\seed_demo_account.py --remove
"""

import argparse
import sys
from pathlib import Path

import httpx

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import get_settings
from app.services.demo_seed_data import (
    DEMO_EMAIL,
    DEMO_PASSWORD_DEFAULT,
    DEMO_PROFILE_DATA,
    build_demo_dataset,
)
from app.services.local_demo_service import remove_local_demo_db, seed_local_demo_db


def _admin_headers(service_key: str) -> dict[str, str]:
    return {
        "apikey": service_key,
        "Authorization": f"Bearer {service_key}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }


def _find_supabase_demo_user(base_url: str, service_key: str) -> str | None:
    resp = httpx.get(
        f"{base_url}/auth/v1/admin/users",
        headers=_admin_headers(service_key),
        params={"page": 1, "per_page": 200},
        timeout=10.0,
    )
    resp.raise_for_status()
    users = resp.json().get("users") or []
    for u in users:
        if str(u.get("email") or "").lower() == DEMO_EMAIL:
            return str(u["id"])
    return None


def _ensure_supabase_demo_user(base_url: str, service_key: str) -> str:
    existing_id = _find_supabase_demo_user(base_url, service_key)
    payload = {
        "email": DEMO_EMAIL,
        "password": DEMO_PASSWORD_DEFAULT,
        "email_confirm": True,
        "user_metadata": {"full_name": DEMO_PROFILE_DATA["full_name"]},
        "app_metadata": {"role": "user", "account_type": "demo"},
    }
    if existing_id:
        meta_payload = {
            "email_confirm": True,
            "user_metadata": {"full_name": DEMO_PROFILE_DATA["full_name"]},
            "app_metadata": {"role": "user", "account_type": "demo"},
        }
        resp = httpx.put(
            f"{base_url}/auth/v1/admin/users/{existing_id}",
            headers=_admin_headers(service_key),
            json=meta_payload,
            timeout=10.0,
        )
        resp.raise_for_status()
        return existing_id

    resp = httpx.post(
        f"{base_url}/auth/v1/admin/users",
        headers=_admin_headers(service_key),
        json=payload,
        timeout=10.0,
    )
    resp.raise_for_status()
    return str(resp.json()["id"])


def _delete_supabase_demo_records(base_url: str, service_key: str, user_id: str) -> None:
    headers = _admin_headers(service_key)
    for table in ("notifications", "recommendations", "disease_records", "scan_images", "plant_scans", "plants"):
        resp = httpx.delete(
            f"{base_url}/rest/v1/{table}",
            headers=headers,
            params={"user_id": f"eq.{user_id}", "is_demo": "eq.true"},
            timeout=10.0,
        )
        resp.raise_for_status()


def _seed_supabase(base_url: str, service_key: str, reset: bool) -> None:
    headers = {**_admin_headers(service_key), "Prefer": "resolution=merge-duplicates,return=minimal"}
    user_id = _ensure_supabase_demo_user(base_url, service_key)

    profile_resp = httpx.post(
        f"{base_url}/rest/v1/profiles",
        headers=headers,
        json=[{"id": user_id, **DEMO_PROFILE_DATA}],
        timeout=10.0,
    )
    profile_resp.raise_for_status()

    if reset:
        _delete_supabase_demo_records(base_url, service_key, user_id)
    else:
        existing_scans = httpx.get(
            f"{base_url}/rest/v1/plant_scans",
            headers=_admin_headers(service_key),
            params={"user_id": f"eq.{user_id}", "is_demo": "eq.true", "select": "id"},
            timeout=10.0,
        )
        existing_scans.raise_for_status()
        if existing_scans.json():
            print(f"Supabase demo records already exist for {DEMO_EMAIL}. Use --reset to recreate.")
            return

    dataset = build_demo_dataset(user_id)
    for table in ("plants", "plant_scans", "disease_records", "recommendations", "notifications"):
        rows = dataset[table]
        if not rows:
            continue
        resp = httpx.post(
            f"{base_url}/rest/v1/{table}",
            headers=headers,
            json=rows,
            timeout=15.0,
        )
        resp.raise_for_status()

    print(
        f"Seeded Supabase demo account {DEMO_EMAIL} (id={user_id}): "
        f"{len(dataset['plants'])} plants, {len(dataset['plant_scans'])} scans, "
        f"{len(dataset['disease_records'])} disease records."
    )


def _remove_supabase(base_url: str, service_key: str) -> None:
    user_id = _find_supabase_demo_user(base_url, service_key)
    if not user_id:
        print("No Supabase demo account found.")
        return
    _delete_supabase_demo_records(base_url, service_key, user_id)
    resp = httpx.delete(
        f"{base_url}/auth/v1/admin/users/{user_id}",
        headers=_admin_headers(service_key),
        timeout=10.0,
    )
    resp.raise_for_status()
    print(f"Removed Supabase demo account {DEMO_EMAIL} and all is_demo=true records.")


def main() -> int:
    parser = argparse.ArgumentParser(description="AgriVision AI Demo Account Seeder (Dev Only)")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--seed", action="store_true", help="Create demo account & sample data")
    group.add_argument("--reset", action="store_true", help="Reset demo data cleanly")
    group.add_argument("--remove", action="store_true", help="Remove demo account & demo records")
    args = parser.parse_args()

    settings = get_settings()
    if not settings.demo_mode_allowed:
        print(
            "REFUSED: Demo seeding is disabled. Requires APP_ENV=development and ENABLE_DEMO_MODE=true.",
            file=sys.stderr,
        )
        return 1

    has_supabase_admin = bool(
        settings.SUPABASE_URL.strip() and settings.SUPABASE_SERVICE_ROLE_KEY.strip()
    )

    if has_supabase_admin:
        base_url = settings.SUPABASE_URL.strip().rstrip("/")
        service_key = settings.SUPABASE_SERVICE_ROLE_KEY.strip()
        if args.remove:
            _remove_supabase(base_url, service_key)
        else:
            _seed_supabase(base_url, service_key, reset=args.reset)
        return 0

    print(
        "Notice: SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not configured in backend/.env. "
        "Managing isolated local development demo store (backend/data/demo_local.db)."
    )
    if args.remove:
        removed = remove_local_demo_db()
        print("Removed local demo database." if removed else "No local demo database present.")
    else:
        counts = seed_local_demo_db(reset=args.reset)
        print(f"Local demo store ready for {DEMO_EMAIL}: {counts}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
