from typing import List, Optional, Literal
from pydantic import BaseModel, Field


class FamilySetupRequest(BaseModel):
    family_name: str = Field(..., min_length=1, max_length=80)
    timezone: str = Field("UTC", max_length=64)
    consent_policy_version: str = Field("1.0")
    parent_pin: Optional[str] = Field(None, min_length=4, max_length=4, pattern=r"^\d{4}$")


class CreateChildRequest(BaseModel):
    nickname: str = Field(..., min_length=1, max_length=40)
    avatar_preset: str = Field("🦁", max_length=20)
    birth_month: int = Field(..., ge=1, le=12)
    birth_year: int = Field(..., ge=2010, le=2030)
    seed_templates: bool = Field(True)


class CreateRoutineRequest(BaseModel):
    child_id: str
    title: str = Field(..., min_length=1, max_length=80)
    icon_preset: str = Field("sparkles", max_length=40)
    time_of_day: Literal["morning", "afternoon", "evening", "anytime"] = "morning"
    days_of_week: List[int] = Field(default_factory=lambda: [1, 2, 3, 4, 5, 6, 7])
    star_value: int = Field(1, ge=1, le=5)
    needs_approval: bool = True


class RejectCompletionRequest(BaseModel):
    reason: Optional[str] = Field(None, max_length=200)


class CreateRewardRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=80)
    star_cost: int = Field(..., ge=1, le=500)


class RedeemRewardRequest(BaseModel):
    child_id: str


class CalendarEventInput(BaseModel):
    child_id: Optional[str] = None
    title: str = Field(..., min_length=1, max_length=160)
    description: Optional[str] = Field(None, max_length=500)
    start_time: str  # ISO 8601 string or YYYY-MM-DD
    end_time: Optional[str] = None
    is_all_day: bool = False
    kind: Literal["school", "homework", "fee", "activity", "other"] = "school"
    source: Literal["manual", "ai_circular"] = "manual"
    circular_scan_id: Optional[str] = None
    reminder_minutes_before: int = 60


class CreateCalendarEventsRequest(BaseModel):
    events: List[CalendarEventInput]
    circular_scan_id: Optional[str] = None


class CreateJournalEntryRequest(BaseModel):
    child_id: str
    entry_date: str  # YYYY-MM-DD
    note: str = Field(..., min_length=1, max_length=2000)
    label: Literal[
        "first_steps",
        "first_words",
        "new_skill",
        "lost_tooth",
        "first_day_of_school",
        "other",
    ] = "other"


class KidCompleteRoutineRequest(BaseModel):
    routine_id: str
    completion_date: str  # YYYY-MM-DD
    client_idempotency_key: str = Field(..., min_length=8, max_length=128)
