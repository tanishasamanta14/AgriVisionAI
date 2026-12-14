from datetime import datetime, timedelta, timezone
from typing import Any
from uuid import NAMESPACE_URL, uuid5

DEMO_EMAIL = "demo@agrivision.ai"
DEMO_PASSWORD_DEFAULT = "AgriVision@Demo123"
DEMO_LOCAL_USER_ID = "00000000-0000-4000-8000-00000000d3m0"

DEMO_PROFILE_DATA = {
    "email": DEMO_EMAIL,
    "full_name": "Alex Green",
    "role": "user",
    "account_type": "demo",
    "is_demo": True,
    "location": "Kolkata, IN",
}


def _demo_uuid(key: str) -> str:
    return str(uuid5(NAMESPACE_URL, f"agrivision-demo-{key}"))


def build_demo_dataset(user_id: str, now: datetime | None = None) -> dict[str, list[dict[str, Any]]]:
    """Build deterministic realistic demo records (5 plants, 24 scans: 18 healthy, 6 diseased, 2 high)."""
    ref = (now or datetime.now(timezone.utc)).replace(minute=0, second=0, microsecond=0)

    plants = [
        {
            "id": _demo_uuid("plant-tomato"),
            "user_id": user_id,
            "name": "Roma Tomato — Plot A1",
            "crop_type": "Tomato",
            "botanical_name": "Solanum lycopersicum",
            "plot_location": "North Bed A1",
            "health_status": "high_risk",
            "last_scanned_at": (ref - timedelta(days=1)).isoformat(),
            "notes": "Demo crop plot monitored for Early Blight on lower leaves.",
            "is_demo": True,
        },
        {
            "id": _demo_uuid("plant-potato"),
            "user_id": user_id,
            "name": "Russet Potato — Bed B2",
            "crop_type": "Potato",
            "botanical_name": "Solanum tuberosum",
            "plot_location": "West Ridge B2",
            "health_status": "high_risk",
            "last_scanned_at": (ref - timedelta(days=2)).isoformat(),
            "notes": "Demo tuber bed flagged for Late Blight moisture screening.",
            "is_demo": True,
        },
        {
            "id": _demo_uuid("plant-chilli"),
            "user_id": user_id,
            "name": "Green Chilli — Row C1",
            "crop_type": "Chilli",
            "botanical_name": "Capsicum annuum",
            "plot_location": "South Tunnel C1",
            "health_status": "moderate_risk",
            "last_scanned_at": (ref - timedelta(days=3)).isoformat(),
            "notes": "Demo chilli row with mild Leaf Spot spots on older foliage.",
            "is_demo": True,
        },
        {
            "id": _demo_uuid("plant-brinjal"),
            "user_id": user_id,
            "name": "Purple Brinjal — Row D2",
            "crop_type": "Brinjal",
            "botanical_name": "Solanum melongena",
            "plot_location": "East Terrace D2",
            "health_status": "healthy",
            "last_scanned_at": (ref - timedelta(days=4)).isoformat(),
            "notes": "Demo eggplant plot showing uniform healthy leaf canopy.",
            "is_demo": True,
        },
        {
            "id": _demo_uuid("plant-cucumber"),
            "user_id": user_id,
            "name": "Garden Cucumber — Trellis E1",
            "crop_type": "Cucumber",
            "botanical_name": "Cucumis sativus",
            "plot_location": "Greenhouse Trellis E1",
            "health_status": "moderate_risk",
            "last_scanned_at": (ref - timedelta(days=5)).isoformat(),
            "notes": "Demo climbing cucumber vine monitored for Leaf Mold in high humidity.",
            "is_demo": True,
        },
    ]

    plant_by_crop = {p["crop_type"]: p for p in plants}

    # 24 scans over the last 21 days:
    # 18 healthy, 6 diseased (2 high, 3 moderate, 1 low)
    scan_specs = [
        # Recent 7 days (12 scans)
        (0, "Brinjal", True, "healthy", None, None, "Healthy upper foliage observed."),
        (0, "Cucumber", True, "healthy", None, None, "Clean leaf surface on new vine growth."),
        (1, "Tomato", False, "high", "Early Blight", 28.5, "Concentric dark rings on lower tomato leaves."),
        (1, "Chilli", True, "healthy", None, None, "No lesions detected on upper chilli canopy."),
        (2, "Potato", False, "high", "Late Blight", 34.0, "Water-soaked lesions near potato leaf margins."),
        (2, "Brinjal", True, "healthy", None, None, "Steady leaf vitality."),
        (3, "Chilli", False, "moderate", "Leaf Spot", 14.2, "Small circular spots on older chilli leaves."),
        (3, "Tomato", True, "healthy", None, None, "Upper tomato canopy remains clear."),
        (4, "Brinjal", True, "healthy", None, None, "Even green coloration across plot D2."),
        (5, "Cucumber", False, "moderate", "Leaf Mold", 16.0, "Pale yellowish patches on shaded leaves."),
        (5, "Potato", True, "healthy", None, None, "New potato shoots appear healthy."),
        (6, "Tomato", True, "healthy", None, None, "Routine morning check passed."),
        # Days 7–20 (12 scans)
        (7, "Chilli", True, "healthy", None, None, "Clean leaf check."),
        (8, "Tomato", False, "moderate", "Early Blight", 12.8, "Early lower-leaf spotting noted."),
        (9, "Cucumber", True, "healthy", None, None, "Healthy vine canopy."),
        (10, "Brinjal", True, "healthy", None, None, "No blight symptoms found."),
        (11, "Potato", True, "healthy", None, None, "Foliage thriving after ridge hilling."),
        (12, "Cucumber", False, "low", "Leaf Spot", 6.5, "Minor isolated leaf spotting."),
        (13, "Tomato", True, "healthy", None, None, "Healthy flower cluster foliage."),
        (14, "Chilli", True, "healthy", None, None, "Balanced leaf turgor."),
        (15, "Brinjal", True, "healthy", None, None, "No pest or fungal marks."),
        (17, "Potato", True, "healthy", None, None, "Healthy early growth stage."),
        (18, "Cucumber", True, "healthy", None, None, "Clear leaf veins."),
        (20, "Tomato", True, "healthy", None, None, "Baseline healthy tomato scan."),
    ]

    plant_scans: list[dict[str, Any]] = []
    disease_records: list[dict[str, Any]] = []
    recommendations: list[dict[str, Any]] = []
    notifications: list[dict[str, Any]] = []

    rec_templates = {
        "Early Blight": (
            "treatment",
            "Prune Affected Lower Tomato Leaves",
            "Remove heavily spotted lower leaves to reduce spore splash and improve air circulation around Plot A1.",
        ),
        "Late Blight": (
            "weather_advisory",
            "Halt Overhead Irrigation on Potato Bed",
            "Switch to early-morning root-level watering and inspect neighboring Solanaceae foliage promptly.",
        ),
        "Leaf Spot": (
            "preventive_care",
            "Apply Preventive Leaf Hygiene",
            "Clear fallen leaf debris beneath Row C1 and avoid handling wet plants during morning dew.",
        ),
        "Leaf Mold": (
            "monitoring",
            "Increase Greenhouse Trellis Airflow",
            "Ventilate around Cucumber Trellis E1 to reduce canopy humidity and slow mold progression.",
        ),
    }

    for idx, (days_ago, crop, is_healthy, severity, disease_name, area_pct, notes) in enumerate(scan_specs):
        scan_id = _demo_uuid(f"scan-{idx + 1}")
        plant = plant_by_crop[crop]
        scanned_ts = (ref - timedelta(days=days_ago, hours=(idx % 6) + 2)).isoformat()

        plant_scans.append(
            {
                "id": scan_id,
                "user_id": user_id,
                "plant_id": plant["id"],
                "crop_identified": crop,
                "is_healthy": is_healthy,
                "overall_severity": severity,
                "model_status": "completed",
                "ai_confidence": 0.94 if is_healthy else 0.89,
                "notes": notes,
                "scanned_at": scanned_ts,
                "created_at": scanned_ts,
                "is_demo": True,
            }
        )

        if not is_healthy and disease_name:
            disease_id = _demo_uuid(f"disease-{idx + 1}")
            disease_records.append(
                {
                    "id": disease_id,
                    "scan_id": scan_id,
                    "user_id": user_id,
                    "disease_name": disease_name,
                    "severity": severity,
                    "confidence": 0.89,
                    "affected_area_pct": area_pct,
                    "detected_at": scanned_ts,
                    "created_at": scanned_ts,
                    "is_demo": True,
                }
            )

            if disease_name in rec_templates and len(recommendations) < 4:
                cat, title, desc = rec_templates[disease_name]
                recommendations.append(
                    {
                        "id": _demo_uuid(f"rec-{idx + 1}"),
                        "scan_id": scan_id,
                        "disease_record_id": disease_id,
                        "user_id": user_id,
                        "category": cat,
                        "title": title,
                        "description": desc,
                        "source": "demo_seed_knowledge_base",
                        "is_completed": False,
                        "created_at": scanned_ts,
                        "is_demo": True,
                    }
                )

            if severity == "high":
                notifications.append(
                    {
                        "id": _demo_uuid(f"notif-{idx + 1}"),
                        "user_id": user_id,
                        "scan_id": scan_id,
                        "title": f"High Risk Alert: {disease_name} on {crop}",
                        "message": f"{plant['name']} showed {severity}-severity {disease_name} indicators in demo scan history.",
                        "severity": "high",
                        "is_read": False,
                        "created_at": scanned_ts,
                        "is_demo": True,
                    }
                )

    notifications.append(
        {
            "id": _demo_uuid("notif-welcome"),
            "user_id": user_id,
            "scan_id": None,
            "title": "Demo Account Active",
            "message": "You are exploring AgriVision AI using isolated demonstration data.",
            "severity": "info",
            "is_read": False,
            "created_at": ref.isoformat(),
            "is_demo": True,
        }
    )

    return {
        "plants": plants,
        "plant_scans": plant_scans,
        "disease_records": disease_records,
        "recommendations": recommendations,
        "notifications": notifications,
    }
