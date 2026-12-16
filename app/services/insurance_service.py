"""
Insurance claims service.

Phase 2 Step 6 audit trail: all three functions (create_claim, list_claims,
update_claim_status) now write AccessLog entries. Previously this was the
only service with zero audit coverage — every claim creation, read, and
status decision was invisible to the audit trail.
"""

from fastapi import HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from app.core.rbac import CurrentUser
from app.core.audit import write_access_log as _write_access_log_base
from app.models.audit import AccessActionEnum
from app.models.insurance import ClaimStatusEnum, InsuranceClaim
from app.models.notification import Notification, NotificationTypeEnum
from app.models.user import InsurerProfile, PatientProfile, RoleEnum, User, UserStatusEnum
from app.models.vault import LabReport, Prescription
from app.schemas.insurance import ClaimCreateRequest, ClaimInsurerOption, ClaimOptionsResponse, ClaimResourceOption


def _write_access_log(db, user_id, action, resource_id=None, patient_id=None):
    return _write_access_log_base(
        db, user_id=user_id, resource_type="insurance_claims",
        action=action, resource_id=resource_id, patient_id=patient_id,
    )



def _get_patient_id(db: Session, user_id: str) -> str:
    profile = db.query(PatientProfile).filter(PatientProfile.user_id == user_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Patient profile not found.")
    return profile.patient_id


def _get_insurer_id(db: Session, user_id: str) -> str:
    profile = db.query(InsurerProfile).filter(InsurerProfile.user_id == user_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Insurer profile not found.")
    return profile.insurer_id


def _claim_insurers(db: Session):
    return db.query(InsurerProfile, User.full_name).join(User).filter(
        InsurerProfile.verified.is_(True), User.status == UserStatusEnum.ACTIVE
    )


def claim_options(db: Session, current_user: CurrentUser) -> ClaimOptionsResponse:
    patient_id = _get_patient_id(db, current_user.id)
    insurers = [
        ClaimInsurerOption(insurer_id=profile.insurer_id, name=profile.company_name or full_name)
        for profile, full_name in _claim_insurers(db).order_by(InsurerProfile.company_name, User.full_name).all()
    ]
    prescriptions = db.query(Prescription.prescription_id, Prescription.created_at).filter(
        Prescription.patient_id == patient_id
    ).all()
    reports = db.query(LabReport.report_id, LabReport.uploaded_at).filter(
        LabReport.patient_id == patient_id
    ).all()
    resources = [
        ClaimResourceOption(resource_id=resource_id, resource_type=resource_type, recorded_at=recorded_at)
        for resource_type, records in (("prescriptions", prescriptions), ("lab_reports", reports))
        for resource_id, recorded_at in records
    ]
    resources.sort(key=lambda resource: resource.recorded_at, reverse=True)
    return ClaimOptionsResponse(insurers=insurers, resources=resources)


def create_claim(db: Session, current_user: CurrentUser, payload: ClaimCreateRequest) -> InsuranceClaim:
    if current_user.role != RoleEnum.PATIENT.value:
        raise HTTPException(status_code=403, detail="Only patients can create claims.")

    patient_id = _get_patient_id(db, current_user.id)

    insurer = _claim_insurers(db).filter(InsurerProfile.insurer_id == payload.insurer_id).first()
    if not insurer:
        raise HTTPException(status_code=404, detail="Insurer not found.")

    resources = {"prescriptions": (Prescription, Prescription.prescription_id),
                 "lab_reports": (LabReport, LabReport.report_id)}
    resource = resources.get(payload.resource_type)
    if resource is None:
        raise HTTPException(status_code=422, detail="Choose a prescription or lab report.")
    model, id_column = resource
    if not db.query(id_column).filter(id_column == payload.resource_id, model.patient_id == patient_id).first():
        raise HTTPException(status_code=404, detail="Claim record not found.")

    claim = InsuranceClaim(
        patient_id=patient_id,
        insurer_id=payload.insurer_id,
        resource_type=payload.resource_type,
        resource_id=payload.resource_id,
        amount=payload.amount,
        status=ClaimStatusEnum.PENDING,
    )
    db.add(claim)
    db.flush()

    _write_access_log(db, current_user.id, AccessActionEnum.WRITE, resource_id=claim.claim_id, patient_id=patient_id)
    db.commit()
    db.refresh(claim)
    return claim


def list_claims(db: Session, current_user: CurrentUser) -> list[InsuranceClaim]:
    if current_user.role == RoleEnum.PATIENT.value:
        patient_id = _get_patient_id(db, current_user.id)
        claims = (
            db.query(InsuranceClaim)
            .filter(InsuranceClaim.patient_id == patient_id)
            .order_by(InsuranceClaim.created_at.desc())
            .all()
        )
        _write_access_log(db, current_user.id, AccessActionEnum.READ, patient_id=patient_id)
        db.commit()
        return claims

    elif current_user.role == RoleEnum.INSURER.value:
        insurer_id = _get_insurer_id(db, current_user.id)
        claims = (
            db.query(InsuranceClaim)
            .filter(InsuranceClaim.insurer_id == insurer_id)
            .order_by(InsuranceClaim.created_at.desc())
            .all()
        )
        _write_access_log(db, current_user.id, AccessActionEnum.READ)
        db.commit()
        return claims

    else:
        raise HTTPException(status_code=403, detail="Role not authorized to list claims.")


def update_claim_status(
    db: Session,
    current_user: CurrentUser,
    claim_id: str,
    new_status: ClaimStatusEnum,
) -> InsuranceClaim:
    if current_user.role != RoleEnum.INSURER.value:
        raise HTTPException(status_code=403, detail="Only insurers can update claim status.")

    insurer_id = _get_insurer_id(db, current_user.id)
    claim = db.query(InsuranceClaim).filter(InsuranceClaim.claim_id == claim_id).first()

    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found.")

    if claim.insurer_id != insurer_id:
        # Log the attempted cross-insurer access before rejecting
        _write_access_log(db, current_user.id, AccessActionEnum.DENIED, resource_id=claim_id, patient_id=claim.patient_id)
        db.commit()
        raise HTTPException(status_code=403, detail="Claim does not belong to your insurer profile.")

    if claim.status != ClaimStatusEnum.PENDING:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot transition from {claim.status} to {new_status}. Claim is immutable after decision.",
        )

    claim.status = new_status

    patient_user_id = (
        db.query(PatientProfile)
        .filter(PatientProfile.patient_id == claim.patient_id)
        .first()
        .user_id
    )
    db.add(Notification(
        recipient_id=patient_user_id,
        type=NotificationTypeEnum.INSURANCE_UPDATE,
        resource_type="insurance_claims",
        resource_id=claim.claim_id,
        message=f"Your insurance claim for {claim.resource_type} has been {new_status.value}.",
    ))

    _write_access_log(db, current_user.id, AccessActionEnum.WRITE, resource_id=claim_id, patient_id=claim.patient_id)
    db.commit()
    db.refresh(claim)
    return claim
