import datetime
from typing import List, Dict, Any

from app.core.config import settings
from app.core.deps import get_supabase_admin, get_supabase_for_user, compute_age_band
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
    def create_pairing_code(self, child_id: str, access_token: str) -> str:
        """Generates and stores an 8-character single-use pairing code valid for 10 minutes."""
        code = generate_pairing_code()
        code_hash = hash_pairing_code(code)
        expires_at = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(
            minutes=settings.PAIRING_CODE_TTL_MINUTES
        )
        sb = get_supabase_for_user(access_token)
        sb.rpc("kd_generate_pairing_code", {
            "p_child_id": child_id,
            "p_code_hash": code_hash,
            "p_expires_at": expires_at.isoformat(),
        }).execute()
        return code

    def redeem_pairing_code(self, code: str, device_name: str) -> RedeemPairingCodeResponse:
        """Validates the pairing code via SECURITY DEFINER RPC and issues a secure device token."""
        code_hash = hash_pairing_code(code)
        device_token = generate_device_token()
        token_hash = hash_device_token(device_token)

        sb = get_supabase_admin()
        res = sb.rpc("kd_redeem_pairing_code", {
            "p_code_hash": code_hash,
            "p_device_name": device_name[:80],
            "p_token_hash": token_hash,
        }).execute()

        data = res.data or {}
        if not data.get("success"):
            raise ValueError(data.get("message", "Invalid or expired pairing code."))

        age_band = compute_age_band(data["birth_year"], data["birth_month"])
        return RedeemPairingCodeResponse(
            device_token=device_token,
            child_id=data["child_id"],
            child_nickname=data["child_nickname"],
            child_avatar_preset=data["child_avatar_preset"],
            child_age_band=age_band,
            family_timezone=data.get("family_timezone", "UTC"),
        )

    def list_devices(self, child_id: str, access_token: str) -> List[Dict[str, Any]]:
        sb = get_supabase_for_user(access_token)
        res = sb.rpc("kd_list_kid_devices", {"p_child_id": child_id}).execute()
        return res.data or []

    def revoke_device(self, device_id: str, access_token: str) -> bool:
        sb = get_supabase_for_user(access_token)
        res = sb.rpc("kd_revoke_kid_device", {"p_device_id": device_id}).execute()
        return bool(res.data)

    def set_parent_pin(self, user_id: str, family_id: str, pin: str, access_token: str):
        """Sets the hashed 4-digit Parent PIN for exiting Kids Zone on shared devices."""
        pin_hash = hash_parent_pin(pin)
        sb = get_supabase_for_user(access_token)
        sb.table("kd_family_members").update({
            "parent_pin_hash": pin_hash
        }).eq("user_id", user_id).eq("family_id", family_id).execute()

    def verify_parent_pin(self, user_id: str, family_id: str, pin: str, access_token: str) -> bool:
        """Verifies the entered 4-digit Parent PIN."""
        sb = get_supabase_for_user(access_token)
        res = (
            sb.table("kd_family_members")
            .select("parent_pin_hash")
            .eq("user_id", user_id)
            .eq("family_id", family_id)
            .limit(1)
            .execute()
        )
        if not res.data or not res.data[0].get("parent_pin_hash"):
            return False
        return verify_parent_pin(pin, res.data[0]["parent_pin_hash"])
