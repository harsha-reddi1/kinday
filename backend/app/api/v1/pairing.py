from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import get_parent_family, assert_child_in_family
from app.services.pairing_service import PairingService
from app.schemas.pairing import (
    CreatePairingCodeRequest,
    CreatePairingCodeResponse,
    RedeemPairingCodeRequest,
    RedeemPairingCodeResponse,
    SetParentPinRequest,
    VerifyParentPinRequest,
    PinVerificationResponse,
)

router = APIRouter(prefix="/pairing", tags=["Pairing & Security"])
pairing_service = PairingService()


@router.post("/generate", response_model=CreatePairingCodeResponse)
async def generate_code(
    req: CreatePairingCodeRequest,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    """Parent initiates device pairing for a child profile."""
    assert_child_in_family(req.child_id, family["family_id"], family["access_token"])
    try:
        code = pairing_service.create_pairing_code(req.child_id, family["access_token"])
        return CreatePairingCodeResponse(pairing_code=code, child_id=req.child_id)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Could not generate pairing code: {str(e)}",
        )


@router.post("/redeem", response_model=RedeemPairingCodeResponse)
async def redeem_code(req: RedeemPairingCodeRequest):
    """Kid companion device redeems 8-char code to acquire a device token."""
    try:
        return pairing_service.redeem_pairing_code(req.pairing_code, req.device_name)
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Pairing redemption failed: {str(e)}",
        )


@router.get("/devices/{child_id}")
async def list_child_devices(
    child_id: str,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    assert_child_in_family(child_id, family["family_id"], family["access_token"])
    return {"devices": pairing_service.list_devices(child_id, family["access_token"])}


@router.post("/devices/{device_id}/revoke")
async def revoke_child_device(
    device_id: str,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    revoked = pairing_service.revoke_device(device_id, family["access_token"])
    if not revoked:
        raise HTTPException(status_code=404, detail="Device not found in your family.")
    return {"revoked": True}


@router.post("/set-pin")
async def set_pin(
    req: SetParentPinRequest,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    pairing_service.set_parent_pin(family["user_id"], family["family_id"], req.pin, family["access_token"])
    return {"saved": True}


@router.post("/verify-pin", response_model=PinVerificationResponse)
async def verify_pin(
    req: VerifyParentPinRequest,
    family: Dict[str, Any] = Depends(get_parent_family),
):
    """Verifies parent 4-digit PIN when exiting Kids Zone on shared devices."""
    valid = pairing_service.verify_parent_pin(family["user_id"], family["family_id"], req.pin, family["access_token"])
    return PinVerificationResponse(valid=valid)
