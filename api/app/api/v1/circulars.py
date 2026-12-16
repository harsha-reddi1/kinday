import datetime
from typing import Dict, Any
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends, status

from app.core.config import settings
from app.core.deps import get_parent_family, get_supabase_admin
from app.services.gemini_extractor import GeminiCircularExtractor
from app.schemas.circular import CircularExtractionResponse

router = APIRouter(prefix="/circulars", tags=["Circulars"])
extractor = GeminiCircularExtractor()


@router.post("/extract", response_model=CircularExtractionResponse)
async def extract_circular_events(
    file: UploadFile = File(...),
    family_timezone: str = Form("UTC"),
    family: Dict[str, Any] = Depends(get_parent_family),
):
    """Authenticated parent endpoint to upload a school circular (PDF, PNG, JPEG, WebP)
    and receive structured events parsed via Gemini multimodal AI.
    Zero child identifiers are sent to Gemini, and free quota is charged only on success.
    """
    if file.content_type not in ["application/pdf", "image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file format. Please upload a PDF or an image (JPEG, PNG, WebP).",
        )

    sb = get_supabase_admin()
    family_id = family["family_id"]

    # Check monthly scan quota (only successful scans count)
    month_start = datetime.datetime.now(datetime.timezone.utc).replace(
        day=1, hour=0, minute=0, second=0, microsecond=0
    ).isoformat()
    scans_res = (
        sb.table("kd_circular_scans")
        .select("id", count="exact")
        .eq("family_id", family_id)
        .in_("status", ["ready_for_review", "confirmed"])
        .gte("created_at", month_start)
        .execute()
    )
    used = scans_res.count or 0
    if used >= settings.FREE_CIRCULAR_QUOTA_PER_MONTH:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Monthly free quota of {settings.FREE_CIRCULAR_QUOTA_PER_MONTH} circular scans reached.",
        )

    file_bytes = await file.read()
    page_count = 1
    if file.content_type == "application/pdf":
        try:
            page_count = extractor._validate_pdf_page_count(file_bytes)
        except ValueError as ve:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))

    try:
        extraction_result = await extractor.extract_events(
            file_bytes=file_bytes,
            mime_type=file.content_type,
            family_timezone=family_timezone or family["timezone"],
        )

        # Log successful scan (zero raw file retention on server if inline, path records metadata only)
        scan_insert = sb.table("kd_circular_scans").insert({
            "family_id": family_id,
            "uploaded_by": family["user_id"],
            "storage_path": f"inline/{file.filename or 'circular'}",
            "status": "ready_for_review",
            "page_count": page_count,
            "raw_extracted_json": extraction_result.model_dump(),
        }).execute()

        extraction_result.scan_id = scan_insert.data[0]["id"] if scan_insert.data else None
        extraction_result.quota_remaining = max(0, settings.FREE_CIRCULAR_QUOTA_PER_MONTH - (used + 1))
        return extraction_result
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Circular extraction failed: {str(e)}",
        )
