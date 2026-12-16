import datetime
from typing import List, Dict, Any

from app.core.config import settings
from app.core.deps import get_supabase_admin, compute_age_band
from app.core.security import (
    generate_pairing_code,
    hash_pairing_code,
    generate_device_token,
    hash_device_token,
    hash_parent_pin,
    verify_parent_pin,
)
from app.schemas.pairing import RedeemPairingCodeResponse


class PairingService:
    @property
    def supabase(self):
        return get_supabase_admin()

    def create_pairing_code(self, child_id: str) -> str:
        """Generates and stores an 8-character single-use pairing code valid for 10 minutes."""
        code = generate_pairing_code()
        code_hash = hash_pairing_code(code)
        expires_at = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(
            minutes=settings.PAIRING_CODE_TTL_MINUTES
        )

        self.supabase.table("kd_pairing_codes").update({"is_used": True}).eq("child_id", child_id).eq("is_used", False).execute()
        self.supabase.table("kd_pairing_codes").insert({
            "child_id": child_id,
            "code_hash": code_hash,
            "expires_at": expires_at.isoformat(),
            "is_used": False,
        }).execute()
        return code

    def redeem_pairing_code(self, code: str, device_name: str) -> RedeemPairingCodeResponse:
        """Validates the pairing code and issues a secure device token."""
        code_hash = hash_pairing_code(code)
        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()

        response = (
            self.supabase.table("kd_pairing_codes")
            .select("id, child_id, expires_at, is_used, kd_children(nickname, avatar_preset, birth_year, birth_month, kd_families(timezone))")
            .eq("code_hash", code_hash)
            .eq("is_used", False)
            .gt("expires_at", now_iso)
            .limit(1)
            .execute()
        )

        if not response.data:
            raise ValueError("Invalid or expired pairing code. Please generate a new code in the Parent Hub.")

        record = response.data[0]
        child_id = record["child_id"]
        child_data = record["kd_children"]
        family_data = child_data.get("kd_families") or {}

        self.supabase.table("kd_pairing_codes").update({"is_used": True}).eq("id", record["id"]).execute()

        device_token = generate_device_token()
        token_hash = hash_device_token(device_token)

        self.supabase.table("kd_kid_devices").insert({
            "child_id": child_id,
            "device_token_hash": token_hash,
            "device_name": device_name[:80],
            "is_revoked": False,
        }).execute()

        age_band = compute_age_band(child_data["birth_year"], child_data["birth_month"])

        return RedeemPairingCodeResponse(
            device_token=device_token,
            child_id=child_id,
            child_nickname=child_data["nickname"],
            child_avatar_preset=child_data["avatar_preset"],
            child_age_band=age_band,
            family_timezone=family_data.get("timezone", "UTC"),
        )

    def list_devices(self, child_id: str) -> List[Dict[str, Any]]:
        res = (
            self.supabase.table("kd_kid_devices")
            .select("id, child_id, device_name, is_revoked, last_sync_at, created_at")
            .eq("child_id", child_id)
            .eq("is_revoked", False)
            .order("created_at", desc=True)
            .execute()
        )
        return res.data or []

    def revoke_device(self, device_id: str, family_id: str) -> bool:
        dev = (
            self.supabase.table("kd_kid_devices")
            .select("id, kd_children(family_id)")
            .eq("id", device_id)
            .limit(1)
            .execute()
        )
        if not dev.data:
            return False
        child_info = dev.data[0].get("kd_children") or {}
        if child_info.get("family_id") != family_id:
            return False
        self.supabase.table("kd_kid_devices").update({"is_revoked": True}).eq("id", device_id).execute()
        return True

    def set_parent_pin(self, user_id: str, family_id: str, pin: str):
        """Sets the hashed 4-digit Parent PIN for exiting Kids Zone on shared devices."""
        pin_hash = hash_parent_pin(pin)
        self.supabase.table("kd_family_members").update({
            "parent_pin_hash": pin_hash
        }).eq("user_id", user_id).eq("family_id", family_id).execute()

    def verify_parent_pin(self, user_id: str, family_id: str, pin: str) -> bool:
        """Verifies the entered 4-digit Parent PIN."""
        res = (
            self.supabase.table("kd_family_members")
            .select("parent_pin_hash")
            .eq("user_id", user_id)
            .eq("family_id", family_id)
            .limit(1)
            .execute()
        )
        if not res.data or not res.data[0].get("parent_pin_hash"):
            return False
        return verify_parent_pin(pin, res.data[0]["parent_pin_hash"])
