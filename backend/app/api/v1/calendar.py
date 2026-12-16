from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException

from app.core.deps import get_parent_family, get_supabase_for_user, assert_child_in_family
from app.schemas.family import CreateCalendarEventsRequest, CreateJournalEntryRequest

router = APIRouter(prefix="/calendar", tags=["Calendar & Journal"])


@router.get("/events")
async def list_events(family: Dict[str, Any] = Depends(get_parent_family)):
    sb = get_supabase_for_user(family["access_token"])
    res = (
        sb.table("kd_calendar_events")
        .select("*")
        .eq("family_id", family["family_id"])
        .order("start_time", desc=False)
        .limit(200)
        .execute()
    )
    return {"events": res.data or []}


@router.post("/events")
async def create_events(
    req: CreateCalendarEventsRequest,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    sb = get_supabase_for_user(family["access_token"])
    rows = []
    for ev in req.events:
        if ev.child_id:
            assert_child_in_family(ev.child_id, family["family_id"], family["access_token"])
        start_val = ev.start_time if "T" in ev.start_time else f"{ev.start_time}T09:00:00Z"
        end_val = None
        if ev.end_time:
            end_val = ev.end_time if "T" in ev.end_time else f"{ev.end_time}T17:00:00Z"
        rows.append({
            "family_id": family["family_id"],
            "child_id": ev.child_id,
            "title": ev.title.strip(),
            "description": ev.description,
            "start_time": start_val,
            "end_time": end_val,
            "is_all_day": ev.is_all_day,
            "kind": ev.kind,
            "source": ev.source,
            "circular_scan_id": ev.circular_scan_id or req.circular_scan_id,
            "reminder_minutes_before": ev.reminder_minutes_before,
        })

    res = sb.table("kd_calendar_events").insert(rows).execute()

    if req.circular_scan_id:
        sb.table("kd_circular_scans").update({"status": "confirmed"}).eq("id", req.circular_scan_id).eq("family_id", family["family_id"]).execute()

    return {"events": res.data or []}


@router.delete("/events/{event_id}")
async def delete_event(
    event_id: str,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    sb = get_supabase_for_user(family["access_token"])
    sb.table("kd_calendar_events").delete().eq("id", event_id).eq("family_id", family["family_id"]).execute()
    return {"deleted": True}


@router.post("/journal")
async def create_journal_entry(
    req: CreateJournalEntryRequest,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    assert_child_in_family(req.child_id, family["family_id"], family["access_token"])
    sb = get_supabase_for_user(family["access_token"])
    res = sb.table("kd_journal_entries").insert({
        "child_id": req.child_id,
        "entry_date": req.entry_date,
        "note": req.note.strip(),
        "label": req.label,
    }).execute()
    return {"entry": res.data[0]}


@router.delete("/journal/{entry_id}")
async def delete_journal_entry(
    entry_id: str,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    sb = get_supabase_for_user(family["access_token"])
    existing = sb.table("kd_journal_entries").select("id, child_id").eq("id", entry_id).limit(1).execute()
    if not existing.data:
        raise HTTPException(status_code=404, detail="Journal entry not found.")
    assert_child_in_family(existing.data[0]["child_id"], family["family_id"], family["access_token"])
    sb.table("kd_journal_entries").delete().eq("id", entry_id).execute()
    return {"deleted": True}
