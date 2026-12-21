import base64
import json
from typing import Any, Literal

from fastapi import HTTPException, status
from google import genai
from pydantic import BaseModel, Field

from app.core.config import Settings

FALLBACK_MODELS: tuple[str, ...] = (
    "gemini-3.5-flash-lite",
    "gemini-4-hydrogen",
    "gemini-3.1-flash-lite",
)
INTERACTION_TIMEOUT_SECONDS = 25.0


class DetectedDiseaseSchema(BaseModel):
    disease_name: str = Field(..., description="Specific plant disease or pest condition name.")
    severity: Literal["low", "moderate", "high"]
    confidence: float = Field(..., ge=0.0, le=1.0)
    affected_area_pct: float = Field(..., ge=0.0, le=100.0)


class CareRecommendationSchema(BaseModel):
    category: Literal[
        "preventive_care",
        "treatment",
        "irrigation",
        "monitoring",
        "weather_advisory",
    ]
    title: str = Field(..., description="Short actionable recommendation heading.")
    description: str = Field(..., description="Concrete field guidance for the grower.")


class LeafDiagnosisSchema(BaseModel):
    is_plant_leaf: bool = Field(
        ...,
        description="True if the image shows a plant, leaf, stem, fruit, or crop foliage; False otherwise.",
    )
    crop_identified: str = Field(
        ...,
        description="Identified crop or plant species (e.g., Tomato, Potato, Chilli, Rice, Unknown Plant).",
    )
    is_healthy: bool = Field(
        ...,
        description="True if no significant disease, fungal blight, pest damage, or severe deficiency is present.",
    )
    overall_severity: Literal["healthy", "low", "moderate", "high"]
    confidence: float = Field(..., ge=0.0, le=1.0)
    summary: str = Field(
        ...,
        description="2-3 sentence diagnostic explanation of visible leaf symptoms and overall plant condition.",
    )
    diseases: list[DetectedDiseaseSchema] = Field(
        default_factory=list,
        description="List of detected diseases or disorders (empty list if plant is healthy or not a plant).",
    )
    recommendations: list[CareRecommendationSchema] = Field(
        default_factory=list,
        description="2 to 4 practical, safe agricultural care recommendations.",
    )


def _get_model_chain(settings: Settings) -> list[str]:
    primary = settings.GEMINI_MODEL.strip() or FALLBACK_MODELS[0]
    chain: list[str] = [primary]
    for model in FALLBACK_MODELS:
        if model not in chain:
            chain.append(model)
    return chain


def _ensure_gemini_client(settings: Settings) -> genai.Client:
    api_key = settings.GEMINI_API_KEY.strip()
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Gemini AI is not configured. Set GEMINI_API_KEY on the backend.",
        )
    return genai.Client(api_key=api_key)


def _create_interaction_with_fallback(
    *,
    client: genai.Client,
    models: list[str],
    kwargs_builder,
) -> tuple[Any, str]:
    last_error: Exception | None = None
    for model_name in models:
        try:
            kwargs = kwargs_builder(model_name)
            interaction = client.interactions.create(
                model=model_name,
                timeout=INTERACTION_TIMEOUT_SECONDS,
                **kwargs,
            )
            return interaction, model_name
        except Exception as exc:  # noqa: BLE001
            last_error = exc
            err_text = str(exc).lower()
            is_retryable = any(
                token in err_text
                for token in (
                    "503",
                    "429",
                    "service_unavailable",
                    "high demand",
                    "rate limit",
                    "overloaded",
                    "timeout",
                    "timed out",
                    "not found",
                )
            )
            if not is_retryable:
                break

    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail=f"Gemini AI request failed: {last_error}",
    ) from last_error


LANGUAGE_INSTRUCTIONS: dict[str, str] = {
    "en": (
        "Respond in simple, warm, everyday English that any farmer can easily follow without heavy "
        "scientific jargon."
    ),
    "hi": (
        "Respond strictly in clear, simple, everyday Hindi (हिन्दी, Devanagari script) that rural "
        "farmers can easily understand — including crop_identified, disease_name, summary, "
        "recommendations[].title, recommendations[].description, and all chat replies. "
        "Keep ONLY strict JSON enum values (overall_severity, severity, category) in English."
    ),
    "bn": (
        "Respond strictly in clear, simple, everyday Bengali (বাংলা, Bengali script) that rural "
        "farmers can easily understand — including crop_identified, disease_name, summary, "
        "recommendations[].title, recommendations[].description, and all chat replies. "
        "Keep ONLY strict JSON enum values (overall_severity, severity, category) in English."
    ),
}


def analyze_leaf_image(
    *,
    image_bytes: bytes,
    mime_type: str,
    settings: Settings,
    plant_name: str = "",
    crop_hint: str = "",
    notes: str = "",
    language: str = "en",
) -> tuple[LeafDiagnosisSchema, str]:
    """Analyze a plant or leaf photo using Gemini Vision with structured JSON output."""
    client = _ensure_gemini_client(settings)
    models = _get_model_chain(settings)
    b64_image = base64.b64encode(image_bytes).decode("ascii")

    safe_mime = mime_type.strip().lower()
    if safe_mime not in ("image/jpeg", "image/png", "image/webp"):
        safe_mime = "image/jpeg"

    context_lines = []
    if plant_name:
        context_lines.append(f"Tracked plant record: {plant_name}")
    if crop_hint:
        context_lines.append(f"Expected crop species: {crop_hint}")
    if notes:
        context_lines.append(f"Grower field notes: {notes}")
    context_block = "\n".join(context_lines) if context_lines else "No additional grower context provided."

    system_instruction = (
        "You are AgriVision AI, an expert agricultural plant pathologist and crop diagnostics specialist. "
        "Carefully inspect the submitted photo. If the image is NOT a plant, leaf, stem, fruit, or crop, "
        "set is_plant_leaf=false, crop_identified='Not a Plant Image', is_healthy=true, overall_severity='healthy', "
        "diseases=[], and explain clearly in summary to upload a clear plant leaf photo. "
        "When it IS a plant/leaf, identify the crop as accurately as possible, diagnose visible foliar diseases, "
        "blights, mildew, leaf spots, viral mottling, nutrient deficiencies, or pest damage honestly without guessing "
        "diseases that are not visually present. Always write a clear 2-sentence plain-language summary of the "
        "current plant state AND always include 2 to 4 concrete, step-by-step practical care recommendations "
        "(even for healthy crops, include preventive watering and monitoring steps — preferring IPM, sanitation, "
        "root watering, and safe organic/fungicide options). "
        f"{LANGUAGE_INSTRUCTIONS.get(language, LANGUAGE_INSTRUCTIONS['en'])}"
    )

    prompt_text = (
        "Analyze this plant image for crop species, overall health, visible diseases, severity, confidence, "
        "and practical care recommendations. Return strictly valid JSON matching the schema.\n\n"
        f"{context_block}"
    )

    schema = LeafDiagnosisSchema.model_json_schema()

    interaction, model_used = _create_interaction_with_fallback(
        client=client,
        models=models,
        kwargs_builder=lambda _m: {
            "system_instruction": system_instruction,
            "input": [
                {"type": "text", "text": prompt_text},
                {"type": "image", "data": b64_image, "mime_type": safe_mime},
            ],
            "response_format": {
                "type": "text",
                "mime_type": "application/json",
                "schema": schema,
            },
            "store": False,
        },
    )

    raw_text = (interaction.output_text or "").strip()
    if not raw_text:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini AI returned an empty diagnosis response.",
        )

    try:
        parsed = LeafDiagnosisSchema.model_validate(json.loads(raw_text))
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini AI returned an unexpected diagnosis format.",
        ) from exc

    # Normalize invariants cleanly
    if not parsed.is_plant_leaf:
        parsed.is_healthy = True
        parsed.overall_severity = "healthy"
        parsed.diseases = []
    elif parsed.is_healthy:
        parsed.overall_severity = "healthy"
        parsed.diseases = []
    elif parsed.overall_severity == "healthy" and parsed.diseases:
        parsed.overall_severity = parsed.diseases[0].severity

    return parsed, model_used


def chat_with_agronomist(
    *,
    message: str,
    farm_context: str,
    settings: Settings,
    previous_interaction_id: str | None = None,
    history: list[dict[str, str]] | None = None,
    language: str = "en",
) -> dict[str, Any]:
    """Run a grounded multi-turn agricultural advisory conversation via Gemini Interactions API."""
    client = _ensure_gemini_client(settings)
    models = _get_model_chain(settings)

    lang_rule = LANGUAGE_INSTRUCTIONS.get(language, LANGUAGE_INSTRUCTIONS["en"])
    system_instruction = (
        "You are AgriVision AI Agronomist, a practical, friendly, science-backed crop health advisor. "
        "Use the grower's real farm context below (their tracked plants, recent scans, and local weather) "
        "when answering. Never invent scan records or diseases not in the provided context. "
        "Format replies cleanly with short paragraphs or concise bullet points. Include both organic/cultural "
        "and targeted treatment guidance where helpful, and remind growers to follow local label instructions "
        f"for chemical sprays. {lang_rule}\n\n"
        f"GROWER FARM CONTEXT:\n{farm_context}"
    )

    # First attempt stateful continuation if previous_interaction_id was supplied
    if previous_interaction_id:
        try:
            interaction, model_used = _create_interaction_with_fallback(
                client=client,
                models=models,
                kwargs_builder=lambda _m: {
                    "system_instruction": system_instruction,
                    "input": message,
                    "previous_interaction_id": previous_interaction_id,
                    "store": True,
                },
            )
            reply = (interaction.output_text or "").strip()
            if reply:
                return {
                    "reply": reply,
                    "interaction_id": getattr(interaction, "id", None),
                    "model_used": model_used,
                }
        except HTTPException:
            # Fall through to stateless transcript replay if stored interaction expired or switched model
            pass

    transcript_parts: list[str] = []
    for turn in (history or [])[-8:]:
        role_label = "Grower" if turn.get("role") == "user" else "Agronomist"
        content = str(turn.get("content") or "").strip()
        if content:
            transcript_parts.append(f"{role_label}: {content}")
    transcript_parts.append(f"Grower: {message}")
    combined_input = "\n\n".join(transcript_parts)

    interaction, model_used = _create_interaction_with_fallback(
        client=client,
        models=models,
        kwargs_builder=lambda _m: {
            "system_instruction": system_instruction,
            "input": combined_input,
            "store": True,
        },
    )

    reply = (interaction.output_text or "").strip()
    if not reply:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini AI returned an empty reply.",
        )

    return {
        "reply": reply,
        "interaction_id": getattr(interaction, "id", None),
        "model_used": model_used,
    }
