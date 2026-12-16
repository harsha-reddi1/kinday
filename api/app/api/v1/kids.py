import datetime
from typing import Dict, Any
from zoneinfo import ZoneInfo
from fastapi import APIRouter, Depends, HTTPException

from app.core.deps import get_supabase_admin, verify_kid_or_parent_access, compute_age_band
from app.schemas.family import KidCompleteRoutineRequest

router = APIRouter(prefix="/kids", tags=["Kids Zone"])


def _family_today(timezone_name: str) -> datetime.date:
    try:
        tz = ZoneInfo(timezone_name or "UTC")
    except Exception:
        tz = datetime.timezone.utc
    return datetime.datetime.now(tz).date()


@router.get("/{child_id}/today")
async def get_kids_today(
    child_id: str,
    auth_ctx: Dict[str, Any] = Depends(verify_kid_or_parent_access),
):
    """Returns today's routines, completion states, star balance, and read-only rewards."""
    sb = get_supabase_admin()
    child_res = (
        sb.table("kd_children")
        .select("id, family_id, nickname, avatar_preset, birth_year, birth_month, kd_families(timezone)")
        .eq("id", child_id)
        .limit(1)
        .execute()
    )
    if not child_res.data:
        raise HTTPException(status_code=404, detail="Child not found.")
    child = child_res.data[0]
    fam_tz = (child.get("kd_families") or {}).get("timezone", "UTC")
    today_date = _family_today(fam_tz)
    iso_weekday = today_date.isoweekday()  # 1=Mon ... 7=Sun

    routines_res = (
        sb.table("kd_routines")
        .select("*")
        .eq("child_id", child_id)
        .eq("is_active", True)
        .order("created_at", desc=False)
        .execute()
    )
    all_routines = routines_res.data or []
    todays_routines = [
        r for r in all_routines if not r.get("days_of_week") or iso_weekday in r["days_of_week"]
    ]

    comp_res = (
        sb.table("kd_routine_completions")
        .select("*")
        .eq("child_id", child_id)
        .eq("completion_date", today_date.isoformat())
        .execute()
    )
    completions_by_routine = {c["routine_id"]: c for c in (comp_res.data or [])}

    bal_res = (
        sb.table("kd_star_ledger")
        .select("balance_after")
        .eq("child_id", child_id)
        .order("created_at", desc=True)
        .limit(1)
        .execute()
    )
    star_balance = bal_res.data[0]["balance_after"] if bal_res.data else 0

    rewards_res = (
        sb.table("kd_rewards")
        .select("id, title, star_cost")
        .eq("family_id", child["family_id"])
        .eq("is_active", True)
        .order("star_cost", desc=False)
        .execute()
    )

    cards = []
    for r in todays_routines:
        comp = completions_by_routine.get(r["id"])
        if comp:
            ui_status = "done" if comp["status"] == "approved" else "waiting_approval"
        else:
            ui_status = "to_do"
        cards.append({
            "id": r["id"],
            "title": r["title"],
            "icon_preset": r["icon_preset"],
            "time_of_day": r["time_of_day"],
            "star_value": r["star_value"],
            "needs_approval": r["needs_approval"],
            "status": ui_status,
            "completion_id": comp["id"] if comp else None,
        })

    return {
        "child": {
            "id": child["id"],
            "family_id": child["family_id"],
            "nickname": child["nickname"],
            "avatar_preset": child["avatar_preset"],
            "age_band": compute_age_band(child["birth_year"], child["birth_month"]),
        },
        "today_date": today_date.isoformat(),
        "timezone": fam_tz,
        "star_balance": star_balance,
        "routines": cards,
        "rewards": rewards_res.data or [],
        "mode": auth_ctx["mode"],
    }


@router.post("/{child_id}/complete")
async def complete_routine(
    child_id: str,
    req: KidCompleteRoutineRequest,
    auth_ctx: Dict[str, Any] = Depends(verify_kid_or_parent_access),
):
    """Idempotently records a routine completion (offline-safe via client_idempotency_key)."""
    sb = get_supabase_admin()

    # Check if already recorded with this idempotency key or for this routine + date
    existing_key = (
        sb.table("kd_routine_completions")
        .select("*")
        .eq("client_idempotency_key", req.client_idempotency_key)
        .limit(1)
        .execute()
    )
    if existing_key.data:
        bal_res = (
            sb.table("kd_star_ledger")
            .select("balance_after")
            .eq("child_id", child_id)
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )
        return {
            "completion": existing_key.data[0],
            "idempotent_replay": True,
            "star_balance": bal_res.data[0]["balance_after"] if bal_res.data else 0,
        }

    routine_res = (
        sb.table("kd_routines")
        .select("*")
        .eq("id", req.routine_id)
        .eq("child_id", child_id)
        .limit(1)
        .execute()
    )
    if not routine_res.data:
        raise HTTPException(status_code=404, detail="Routine not found for this child.")
    routine = routine_res.data[0]

    existing_daily = (
        sb.table("kd_routine_completions")
        .select("*")
        .eq("routine_id", req.routine_id)
        .eq("completion_date", req.completion_date)
        .limit(1)
        .execute()
    )
    if existing_daily.data:
        bal_res = (
            sb.table("kd_star_ledger")
            .select("balance_after")
            .eq("child_id", child_id)
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )
        return {
            "completion": existing_daily.data[0],
            "already_completed": True,
            "star_balance": bal_res.data[0]["balance_after"] if bal_res.data else 0,
        }

    ins_res = sb.table("kd_routine_completions").insert({
        "routine_id": req.routine_id,
        "child_id": child_id,
        "completion_date": req.completion_date,
        "status": "waiting_approval",
        "star_credited": False,
        "client_idempotency_key": req.client_idempotency_key,
    }).execute()
    completion = ins_res.data[0]

    star_balance = None
    if not routine["needs_approval"]:
        rpc_res = sb.rpc("kd_approve_routine_completion", {
            "p_completion_id": completion["id"],
            "p_approver_id": auth_ctx.get("user_id") or child_id,
        }).execute()
        if rpc_res.data and rpc_res.data.get("success"):
            star_balance = rpc_res.data.get("new_balance")
            completion["status"] = "approved"
            completion["star_credited"] = True

    if star_balance is None:
        bal_res = (
            sb.table("kd_star_ledger")
            .select("balance_after")
            .eq("child_id", child_id)
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )
        star_balance = bal_res.data[0]["balance_after"] if bal_res.data else 0

    return {
        "completion": completion,
        "star_balance": star_balance,
    }
