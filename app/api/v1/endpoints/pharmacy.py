from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.core.rbac import CurrentUser, get_current_user, require_role
from app.db.session import get_db
from app.models.user import RoleEnum
from app.data.drug_knowledge_base import DRUG_INTERACTIONS
from app.schemas.pharmacy import DispenseRequest, DispenseResponse, QRVerifyRequest, QRVerifyResponse
from app.services.pharmacy_service import dispense_prescription, verify_prescription_qr

router = APIRouter()


@router.post("/verify-qr", response_model=QRVerifyResponse)
def verify_qr(
    payload: QRVerifyRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role(RoleEnum.PHARMACIST.value)),
):
    """
    Verify a patient's prescription QR code payload and return the decrypted details.
    Restricted to PHARMACIST role. The signature must verify — an invalid/tampered
    QR is rejected outright rather than returned with a warning (see pharmacy_service).
    """
    client_ip = request.client.host if request.client else "unknown"
    return verify_prescription_qr(db, current_user, payload, ip_address=client_ip)


@router.post("/{prescription_id}/dispense", response_model=DispenseResponse)
def dispense(
    prescription_id: str,
    payload: DispenseRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role(RoleEnum.PHARMACIST.value)),
):
    """
    Mark a prescription as DISPENSED to prevent duplicate dispenses.
    Restricted to PHARMACIST role. Requires the same QR payload scanned in
    verify-qr so the signature can be independently re-checked immediately
    before dispensing (status alone is no longer sufficient).
    """
    client_ip = request.client.host if request.client else "unknown"
    return dispense_prescription(db, current_user, prescription_id, payload.qr_payload, ip_address=client_ip)


@router.get("/interaction-rules")
def interaction_rules(
    current_user: CurrentUser = Depends(require_role(RoleEnum.PHARMACIST.value)),
):
    """Limited teaching dataset. No patient information is needed."""
    return [{"a": rule["a"], "b": rule["b"], "severity": rule["severity"]}
            for rule in DRUG_INTERACTIONS]
