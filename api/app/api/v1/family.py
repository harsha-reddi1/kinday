import datetime
from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.config import settings
from app.core.deps import (
    get_current_user,
    get_parent_family,
    get_supabase_admin,
    compute_age_band,
    assert_child_in_family,
)
from app.core.security import hash_parent_pin
from app.schemas.family import FamilySetupRequest, CreateChildRequest

router = APIRouter(prefix="/family", tags=["Family & Onboarding"])


@router.get("/me")
async def get_family_workspace(family: Dict[str, Any] = Depends(get_parent_family)):
    """Returns the full authenticated Parent Hub workspace state."""
    sb = get_supabase_admin()
    family_id = family["family_id"]

    children_res = (
        sb.table("kd_children")
        .select("*")
        .eq("family_id", family_id)
        .eq("is_archived", False)
        .order("created_at", desc=False)
        .execute()
    )
    children_raw = children_res.data or []
    child_ids = [c["id"] for c in children_raw]

    children = []
    routines = []
    pending_completions = []
    journal_entries = []

    for c in children_raw:
        cid = c["id"]
        # Latest star balance
        bal_res = (
            sb.table("kd_star_ledger")
            .select("balance_after")
            .eq("child_id", cid)
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )
        star_balance = bal_res.data[0]["balance_after"] if bal_res.data else 0
        age_band = compute_age_band(c["birth_year"], c["birth_month"])
        children.append({**c, "age_band": age_band, "star_balance": star_balance})

    if child_ids:
        r_res = (
            sb.table("kd_routines")
            .select("*")
            .in_("child_id", child_ids)
            .eq("is_active", True)
            .order("created_at", desc=False)
            .execute()
        )
        routines = r_res.data or []

        comp_res = (
            sb.table("kd_routine_completions")
            .select("*, kd_routines(title, star_value, icon_preset), kd_children(nickname, avatar_preset)")
            .in_("child_id", child_ids)
            .eq("status", "waiting_approval")
            .order("completed_at", desc=True)
            .execute()
        )
        pending_completions = comp_res.data or []

        j_res = (
            sb.table("kd_journal_entries")
            .select("*, kd_children(nickname, avatar_preset)")
            .in_("child_id", child_ids)
            .order("entry_date", desc=True)
            .limit(50)
            .execute()
        )
        journal_entries = j_res.data or []

    rewards_res = (
        sb.table("kd_rewards")
        .select("*")
        .eq("family_id", family_id)
        .eq("is_active", True)
        .order("star_cost", desc=False)
        .execute()
    )

    events_res = (
        sb.table("kd_calendar_events")
        .select("*")
        .eq("family_id", family_id)
        .order("start_time", desc=False)
        .limit(100)
        .execute()
    )

    cards_res = sb.table("kd_activity_cards").select("*").eq("is_curated", True).execute()
    templates_res = sb.table("kd_routine_templates").select("*").execute()

    # Count circular scans used this UTC month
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
    scans_used = scans_res.count or 0

    return {
        "family": {
            "id": family_id,
            "name": family["family_name"],
            "timezone": family["timezone"],
            "has_pin": family["has_pin"],
            "consent_policy_version": family["consent_policy_version"],
            "consent_timestamp": family["consent_timestamp"],
        },
        "children": children,
        "routines": routines,
        "pending_completions": pending_completions,
        "rewards": rewards_res.data or [],
        "calendar_events": events_res.data or [],
        "journal_entries": journal_entries,
        "activity_cards": cards_res.data or [],
        "routine_templates": templates_res.data or [],
        "circular_quota": {
            "used": scans_used,
            "limit": settings.FREE_CIRCULAR_QUOTA_PER_MONTH,
            "remaining": max(0, settings.FREE_CIRCULAR_QUOTA_PER_MONTH - scans_used),
        },
    }


@router.post("/setup")
async def setup_family(
    req: FamilySetupRequest,
    user: Dict[str, Any] = Depends(get_current_user),
):
    """Creates a family and parent membership on first onboarding."""
    sb = get_supabase_admin()
    existing = (
        sb.table("kd_family_members")
        .select("family_id")
        .eq("user_id", user["id"])
        .limit(1)
        .execute()
    )
    if existing.data:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Family already exists for this account.",
        )

    fam_res = sb.table("kd_families").insert({
        "name": req.family_name.strip(),
        "timezone": req.timezone,
    }).execute()
    if not fam_res.data:
        raise HTTPException(status_code=500, detail="Failed to create family.")
    family = fam_res.data[0]

    pin_hash = hash_parent_pin(req.parent_pin) if req.parent_pin else None
    sb.table("kd_family_members").insert({
        "family_id": family["id"],
        "user_id": user["id"],
        "role": "parent",
        "parent_pin_hash": pin_hash,
        "consent_policy_version": req.consent_policy_version,
    }).execute()

    return {"family": family, "has_pin": bool(pin_hash)}


@router.post("/children")
async def add_child(
    req: CreateChildRequest,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    """Adds a child profile (ages 1 to 10) and optionally seeds starter routines."""
    age_band = compute_age_band(req.birth_year, req.birth_month)
    if age_band in ("under_age", "over_10"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="kinDay is designed for children aged 1 to 10.",
        )

    sb = get_supabase_admin()
    child_res = sb.table("kd_children").insert({
        "family_id": family["family_id"],
        "nickname": req.nickname.strip(),
        "avatar_preset": req.avatar_preset,
        "birth_month": req.birth_month,
        "birth_year": req.birth_year,
    }).execute()
    if not child_res.data:
        raise HTTPException(status_code=500, detail="Could not create child profile.")
    child = child_res.data[0]

    # Seed curated starter routines for kids 4-10 if requested
    if req.seed_templates and age_band in ("kid_4_to_6", "kid_7_to_10"):
        tpl_res = sb.table("kd_routine_templates").select("*").eq("age_band", age_band).execute()
        starter_rows = [
            {
                "child_id": child["id"],
                "title": t["title"],
                "icon_preset": t["icon_preset"],
                "time_of_day": t["time_of_day"],
                "star_value": t["default_star_value"],
                "needs_approval": t["needs_approval"],
            }
            for t in (tpl_res.data or [])
        ]
        if starter_rows:
            sb.table("kd_routines").insert(starter_rows).execute()

    return {"child": {**child, "age_band": age_band, "star_balance": 0}}


@router.delete("/children/{child_id}")
async def delete_child(
    child_id: str,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    """Permanently deletes a child and all cascaded routines, stars, and journal entries."""
    assert_child_in_family(child_id, family["family_id"])
    sb = get_supabase_admin()
    sb.table("kd_children").delete().eq("id", child_id).execute()
    return {"deleted": True, "child_id": child_id}
