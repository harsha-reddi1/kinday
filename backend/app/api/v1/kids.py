from typing import Optional
from fastapi import APIRouter, Header, HTTPException, status

from app.core.deps import get_supabase_admin, get_supabase_for_user, compute_age_band
from app.core.security import hash_device_token
from app.schemas.family import KidCompleteRoutineRequest

router = APIRouter(prefix="/kids", tags=["Kids Zone"])


def _resolve_kids_client_and_hash(
    authorization: Optional[str],
    x_device_token: Optional[str],
):
    if x_device_token and x_device_token.strip():
        return get_supabase_admin(), hash_device_token(x_device_token.strip())
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1].strip()
        if token:
            return get_supabase_for_user(token), ""
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Missing pairing device token or parent session.",
    )


@router.get("/{child_id}/today")
async def get_kids_today(
    child_id: str,
    authorization: Optional[str] = Header(None),
    x_device_token: Optional[str] = Header(None, alias="X-Device-Token"),
):
    """Returns today's routines, completion states, star balance, and read-only rewards."""
    sb, token_hash = _resolve_kids_client_and_hash(authorization, x_device_token)
    res = sb.rpc("kd_get_kids_today", {
        "p_child_id": child_id,
        "p_device_token_hash": token_hash,
    }).execute()

    data = res.data or {}
    if not data.get("authorized"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Device pairing revoked or unauthorized.",
        )

    child = data["child"]
    return {
        "child": {
            "id": child["id"],
            "family_id": child["family_id"],
            "nickname": child["nickname"],
            "avatar_preset": child["avatar_preset"],
            "age_band": compute_age_band(child["birth_year"], child["birth_month"]),
        },
        "today_date": data["today_date"],
        "timezone": child["timezone"],
        "star_balance": data["star_balance"],
        "routines": data["routines"],
        "rewards": data["rewards"],
        "mode": data["mode"],
    }


@router.post("/{child_id}/complete")
async def complete_routine(
    child_id: str,
    req: KidCompleteRoutineRequest,
    authorization: Optional[str] = Header(None),
    x_device_token: Optional[str] = Header(None, alias="X-Device-Token"),
):
    """Idempotently records a routine completion (offline-safe via client_idempotency_key)."""
    sb, token_hash = _resolve_kids_client_and_hash(authorization, x_device_token)
    res = sb.rpc("kd_complete_kid_routine", {
        "p_child_id": child_id,
        "p_routine_id": req.routine_id,
        "p_completion_date": req.completion_date,
        "p_idempotency_key": req.client_idempotency_key,
        "p_device_token_hash": token_hash,
    }).execute()

    data = res.data or {}
    if not data.get("authorized"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Device pairing revoked or unauthorized.",
        )

    return {
        "completion": data["completion"],
        "star_balance": data["star_balance"],
    }
