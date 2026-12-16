from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import get_parent_family, get_supabase_for_user, assert_child_in_family
from app.schemas.family import (
    CreateRoutineRequest,
    RejectCompletionRequest,
    CreateRewardRequest,
    RedeemRewardRequest,
)

router = APIRouter(prefix="/routines", tags=["Routines & Rewards"])


@router.post("")
async def create_routine(
    req: CreateRoutineRequest,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    assert_child_in_family(req.child_id, family["family_id"], family["access_token"])
    sb = get_supabase_for_user(family["access_token"])
    res = sb.table("kd_routines").insert({
        "child_id": req.child_id,
        "title": req.title.strip(),
        "icon_preset": req.icon_preset,
        "time_of_day": req.time_of_day,
        "days_of_week": req.days_of_week,
        "star_value": req.star_value,
        "needs_approval": req.needs_approval,
    }).execute()
    return {"routine": res.data[0]}


@router.delete("/{routine_id}")
async def delete_routine(
    routine_id: str,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    sb = get_supabase_for_user(family["access_token"])
    existing = sb.table("kd_routines").select("id, child_id").eq("id", routine_id).limit(1).execute()
    if not existing.data:
        raise HTTPException(status_code=404, detail="Routine not found.")
    assert_child_in_family(existing.data[0]["child_id"], family["family_id"], family["access_token"])
    sb.table("kd_routines").update({"is_active": False}).eq("id", routine_id).execute()
    return {"deleted": True}


@router.post("/completions/{completion_id}/approve")
async def approve_completion(
    completion_id: str,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    sb = get_supabase_for_user(family["access_token"])
    comp = sb.table("kd_routine_completions").select("id, child_id").eq("id", completion_id).limit(1).execute()
    if not comp.data:
        raise HTTPException(status_code=404, detail="Completion not found.")
    assert_child_in_family(comp.data[0]["child_id"], family["family_id"], family["access_token"])

    rpc_res = sb.rpc("kd_approve_routine_completion", {
        "p_completion_id": completion_id,
        "p_approver_id": family["user_id"],
    }).execute()
    return rpc_res.data


@router.post("/completions/{completion_id}/reject")
async def reject_completion(
    completion_id: str,
    req: RejectCompletionRequest,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    sb = get_supabase_for_user(family["access_token"])
    comp = sb.table("kd_routine_completions").select("id, child_id, star_credited").eq("id", completion_id).limit(1).execute()
    if not comp.data:
        raise HTTPException(status_code=404, detail="Completion not found.")
    assert_child_in_family(comp.data[0]["child_id"], family["family_id"], family["access_token"])
    if comp.data[0].get("star_credited"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot reject an already credited completion.")

    sb.table("kd_routine_completions").delete().eq("id", completion_id).execute()
    return {"rejected": True, "reason": req.reason}


@router.post("/rewards")
async def create_reward(
    req: CreateRewardRequest,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    sb = get_supabase_for_user(family["access_token"])
    res = sb.table("kd_rewards").insert({
        "family_id": family["family_id"],
        "title": req.title.strip(),
        "star_cost": req.star_cost,
    }).execute()
    return {"reward": res.data[0]}


@router.post("/rewards/{reward_id}/redeem")
async def redeem_reward(
    reward_id: str,
    req: RedeemRewardRequest,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    assert_child_in_family(req.child_id, family["family_id"], family["access_token"])
    sb = get_supabase_for_user(family["access_token"])
    reward_res = sb.table("kd_rewards").select("id, family_id").eq("id", reward_id).limit(1).execute()
    if not reward_res.data or reward_res.data[0]["family_id"] != family["family_id"]:
        raise HTTPException(status_code=404, detail="Reward not found.")

    rpc_res = sb.rpc("kd_redeem_reward", {
        "p_reward_id": reward_id,
        "p_child_id": req.child_id,
    }).execute()
    if not rpc_res.data or not rpc_res.data.get("success"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=rpc_res.data.get("message", "Could not redeem reward") if rpc_res.data else "Redemption failed",
        )
    return rpc_res.data
