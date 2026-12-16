from typing import Optional, Dict, Any
from fastapi import Header, HTTPException, status, Depends
from supabase import create_client, Client

from app.core.config import settings

_supabase_anon: Optional[Client] = None


def get_supabase_admin() -> Client:
    """Lazy-initialized base Supabase client."""
    global _supabase_anon
    if _supabase_anon is None:
        _supabase_anon = create_client(
            settings.SUPABASE_URL,
            settings.SUPABASE_SERVICE_ROLE_KEY,
        )
    return _supabase_anon


def get_supabase_for_user(access_token: str) -> Client:
    """Returns a user-scoped Supabase client whose PostgREST requests execute under the user's JWT (RLS)."""
    client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)
    client.postgrest.auth(access_token)
    return client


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
    """Validates Supabase Bearer JWT and returns authenticated user info + access_token."""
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
            "access_token": token,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Authentication failed: {str(e)}",
        )


def get_parent_family(user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
    """Resolves the authenticated parent's family membership using their RLS-scoped JWT."""
    sb = get_supabase_for_user(user["access_token"])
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
        "access_token": user["access_token"],
        "member_id": member["id"],
        "family_id": member["family_id"],
        "family_name": family.get("name", "My Family"),
        "timezone": family.get("timezone", "UTC"),
        "has_pin": bool(member.get("parent_pin_hash")),
        "consent_policy_version": member.get("consent_policy_version"),
        "consent_timestamp": member.get("consent_timestamp"),
    }


def assert_child_in_family(child_id: str, family_id: str, access_token: Optional[str] = None) -> Dict[str, Any]:
    """Ensures a child belongs to the given family."""
    sb = get_supabase_for_user(access_token) if access_token else get_supabase_admin()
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
