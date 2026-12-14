from collections import defaultdict
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query

from app.core.auth import AuthContext, get_auth_context
from app.core.config import Settings, get_settings
from app.schemas.domain import (
    DailyScanTrendPoint,
    DashboardAnalyticsResponse,
    DashboardSummaryResponse,
    DistributionSegment,
    TopDiseaseItem,
)
from app.services.supabase_service import postgrest_select

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get(
    "/summary",
    response_model=DashboardSummaryResponse,
    summary="Get real dashboard KPI statistics",
)
def get_dashboard_summary(
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> DashboardSummaryResponse:
    """Compute dashboard KPI counts directly from authenticated user's Supabase rows."""
    scans = postgrest_select(
        "plant_scans",
        auth.access_token,
        settings,
        params={"select": "id,is_healthy,overall_severity"},
    )
    plants = postgrest_select(
        "plants",
        auth.access_token,
        settings,
        params={"select": "id"},
    )
    notifications = postgrest_select(
        "notifications",
        auth.access_token,
        settings,
        params={"select": "id,is_read"},
    )

    total_scans = len(scans)
    healthy_scans = sum(1 for scan in scans if scan.get("is_healthy") is True)
    diseases_detected = sum(1 for scan in scans if scan.get("is_healthy") is False)
    high_risk_alerts = sum(
        1 for scan in scans if scan.get("overall_severity") == "high"
    )
    unread_notifications = sum(
        1 for item in notifications if item.get("is_read") is False
    )

    return DashboardSummaryResponse(
        total_scans=total_scans,
        healthy_scans=healthy_scans,
        diseases_detected=diseases_detected,
        high_risk_alerts=high_risk_alerts,
        total_plants=len(plants),
        unread_notifications=unread_notifications,
    )


@router.get(
    "/analytics",
    response_model=DashboardAnalyticsResponse,
    summary="Get real scan & disease analytics",
)
def get_dashboard_analytics(
    days: int = Query(default=7, ge=1, le=90),
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> DashboardAnalyticsResponse:
    """Build time-series scan trends and disease distribution from actual database records."""
    cutoff = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()

    scans = postgrest_select(
        "plant_scans",
        auth.access_token,
        settings,
        params={
            "select": "id,is_healthy,overall_severity,scanned_at",
            "scanned_at": f"gte.{cutoff}",
            "order": "scanned_at.asc",
        },
    )
    diseases = postgrest_select(
        "disease_records",
        auth.access_token,
        settings,
        params={
            "select": "id,disease_name,severity,detected_at",
            "detected_at": f"gte.{cutoff}",
            "order": "detected_at.desc",
        },
    )

    total_scans = len(scans)
    if total_scans == 0:
        return DashboardAnalyticsResponse(
            days=days,
            has_data=False,
            total_scans=0,
            healthy_scans=0,
            diseases_detected=0,
            daily_trends=[],
            distribution=[],
            top_diseases=[],
        )

    daily_counts: dict[str, dict[str, int]] = defaultdict(
        lambda: {"scans": 0, "healthy": 0, "diseased": 0}
    )
    healthy_scans = 0
    diseases_detected = 0
    moderate_count = 0
    high_count = 0

    for scan in scans:
        raw_ts = str(scan.get("scanned_at") or "")
        date_key = raw_ts[:10] if len(raw_ts) >= 10 else "unknown"
        daily_counts[date_key]["scans"] += 1
        if scan.get("is_healthy") is True:
            healthy_scans += 1
            daily_counts[date_key]["healthy"] += 1
        elif scan.get("is_healthy") is False:
            diseases_detected += 1
            daily_counts[date_key]["diseased"] += 1

        sev = scan.get("overall_severity")
        if sev == "moderate":
            moderate_count += 1
        elif sev == "high":
            high_count += 1

    daily_trends: list[DailyScanTrendPoint] = []
    start_day = datetime.now(timezone.utc).date() - timedelta(days=days - 1)
    for offset in range(days):
        day_date = start_day + timedelta(days=offset)
        key = day_date.isoformat()
        bucket = daily_counts[key]
        label = day_date.strftime("%a") if days <= 7 else day_date.strftime("%b %d")
        daily_trends.append(
            DailyScanTrendPoint(
                date=key,
                label=label,
                scans=bucket["scans"],
                healthy=bucket["healthy"],
                diseased=bucket["diseased"],
            )
        )

    distribution: list[DistributionSegment] = []
    if total_scans > 0:
        pending_or_low = max(0, total_scans - healthy_scans - moderate_count - high_count)
        raw_segments = [
            ("Healthy", healthy_scans),
            ("Moderate Risk", moderate_count + pending_or_low),
            ("High Risk", high_count),
        ]
        for name, count in raw_segments:
            if count > 0:
                distribution.append(
                    DistributionSegment(
                        name=name,
                        count=count,
                        percentage=round((count / total_scans) * 100, 1),
                    )
                )

    severity_rank = {"low": 1, "moderate": 2, "high": 3}
    disease_agg: dict[str, dict[str, object]] = {}
    for rec in diseases:
        name = str(rec.get("disease_name") or "Unknown")
        sev = str(rec.get("severity") or "low")
        if name not in disease_agg:
            disease_agg[name] = {"count": 0, "highest_severity": sev}
        disease_agg[name]["count"] = int(disease_agg[name]["count"]) + 1
        current_best = str(disease_agg[name]["highest_severity"])
        if severity_rank.get(sev, 0) > severity_rank.get(current_best, 0):
            disease_agg[name]["highest_severity"] = sev

    top_diseases = [
        TopDiseaseItem(
            disease_name=name,
            count=int(info["count"]),
            highest_severity=str(info["highest_severity"]),
        )
        for name, info in sorted(
            disease_agg.items(), key=lambda pair: int(pair[1]["count"]), reverse=True
        )[:5]
    ]

    return DashboardAnalyticsResponse(
        days=days,
        has_data=True,
        total_scans=total_scans,
        healthy_scans=healthy_scans,
        diseases_detected=diseases_detected,
        daily_trends=daily_trends,
        distribution=distribution,
        top_diseases=top_diseases,
    )
