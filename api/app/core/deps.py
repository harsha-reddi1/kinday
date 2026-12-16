from typing import Optional, Dict, Any
from fastapi import Header, HTTPException, status, Depends
from supabase import create_client, Client

from app.core.config import settings
from app.core.security import hash_device_token

_supabase_admin: Optional[Client] = None


def get_supabase_admin() -> Client:
    """Lazy-initialized Supabase service-role client."""
    global _supabase_admin
    if _supabase_admin is None:
        _supabase_admin = create_client(
            settings.SUPABASE_URL,
            settings.SUPABASE_SERVICE_ROLE_KEY,
        )
    return _supabase_admin


def compute_age_band(birth_year: int, birth_month: int) -> str:
    """Computes age band ('under_age', 'toddler_1_to_3', 'kid_4_to_6', 'kid_7_to_10', 'over_10')."""
    import datetime
    today = datetime.date.today()
    age_months = (today.year - birth_year) * 12 + (today.month - birth_month)
    age_years = age_months // 12
    if age_years < 1:
        return "under_age"
    if 1 <= age_years <= 3:
        return "toddler_1_to_3"
    if 4 <= age_years <= 6:
        return "kid_4_to_6"
    if 7 <= age_years <= 10:
        return "kid_7_to_10"
    return "over_10"


async def get_current_user(authorization: Optional[str] = Header(None)) -> Dict[str, Any]:
    """Validates Supabase Bearer JWT and returns authenticated user info."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header.",
        )
    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Empty bearer token.",
        )
    sb = get_supabase_admin()
    try:
        user_resp = sb.auth.get_user(token)
        if not user_resp or not user_resp.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired session token.",
            )
        return {
            "id": str(user_resp.user.id),
            "email": user_resp.user.email,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Authentication failed: {str(e)}",
        )


def get_parent_family(user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
    """Resolves the authenticated parent's family membership."""
    sb = get_supabase_admin()
    res = (
        sb.table("kd_family_members")
        .select("id, family_id, role, parent_pin_hash, consent_policy_version, consent_timestamp, kd_families(id, name, timezone)")
        .eq("user_id", user["id"])
        .limit(1)
        .execute()
    )
    if not res.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Family setup required.",
        )
    member = res.data[0]
    family = member.get("kd_families") or {}
    return {
        "user_id": user["id"],
        "email": user.get("email"),
        "member_id": member["id"],
        "family_id": member["family_id"],
        "family_name": family.get("name", "My Family"),
        "timezone": family.get("timezone", "UTC"),
        "has_pin": bool(member.get("parent_pin_hash")),
        "consent_policy_version": member.get("consent_policy_version"),
        "consent_timestamp": member.get("consent_timestamp"),
    }


def assert_child_in_family(child_id: str, family_id: str) -> Dict[str, Any]:
    """Ensures a child belongs to the given family."""
    sb = get_supabase_admin()
    res = (
        sb.table("kd_children")
        .select("*")
        .eq("id", child_id)
        .eq("family_id", family_id)
        .limit(1)
        .execute()
    )
    if not res.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Child not found in your family.",
        )
    return res.data[0]


async def verify_kid_or_parent_access(
    child_id: str,
    authorization: Optional[str] = Header(None),
    x_device_token: Optional[str] = Header(None, alias="X-Device-Token"),
) -> Dict[str, Any]:
    """Authorizes Kids Zone endpoints via either a paired device token or a parent's JWT."""
    sb = get_supabase_admin()

    # 1. Paired Kid Device token path
    if x_device_token:
        token_hash = hash_device_token(x_device_token.strip())
        dev_res = (
            sb.table("kd_kid_devices")
            .select("id, child_id, is_revoked")
            .eq("device_token_hash", token_hash)
            .eq("child_id", child_id)
            .limit(1)
            .execute()
        )
        if not dev_res.data:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Device is not paired.",
            )
        device = dev_res.data[0]
        if device.get("is_revoked"):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Device pairing was revoked by a parent.",
            )
        import datetime
        sb.table("kd_kid_devices").update({
            "last_sync_at": datetime.datetime.now(datetime.timezone.utc).isoformat()
        }).eq("id", device["id"]).execute()
        return {"mode": "device", "device_id": device["id"], "child_id": child_id}

    # 2. Shared Tablet / Parent Browser switch path
    if authorization and authorization.startswith("Bearer "):
        user = await get_current_user(authorization)
        family = get_parent_family(user)
        assert_child_in_family(child_id, family["family_id"])
        return {"mode": "parent_shared", "user_id": user["id"], "family_id": family["family_id"], "child_id": child_id}

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Missing pairing device token or parent session.",
    )
