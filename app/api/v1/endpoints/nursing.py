"""
Phase 6 — Nurse: Vitals & Care Team.

Route-level role guards (Phase 2 Step 4 — deny-by-default):
  - POST /vitals                      → NURSE, PATIENT
  - GET  /patients/{id}/vitals        → DOCTOR, NURSE, PATIENT
  - POST /assign                      → DOCTOR
  - POST /assignments/{id}/remove     → DOCTOR
  - GET  /assignments                 → DOCTOR
  - GET  /my-patients                 → NURSE
"""

from fastapi import APIRouter, Depends, HTTPException
from app.models.user import PatientProfile
from sqlalchemy.orm import Session

from app.core.rbac import CurrentUser, require_role
from app.db.session import get_db
from app.schemas.nursing import (
    VitalSignCreateRequest,
    VitalSignListResponse,
    VitalSignResponse,
    NurseAssignmentRequest,
    NurseAssignmentResponse,
)
from app.services import nursing_service

router = APIRouter(prefix="/nursing", tags=["Phase 6 — Nurse: Vitals"])


def vitals_target(db, current_user, patient_id):
    if current_user.role == "PATIENT" and patient_id == current_user.id:
        profile = db.query(PatientProfile).filter_by(user_id=current_user.id).one_or_none()
        if profile is None:
            raise HTTPException(404, "Patient profile unavailable")
        return profile.patient_id
    return patient_id


@router.post("/vitals", response_model=VitalSignResponse, status_code=201)
def record_vitals(
    payload: VitalSignCreateRequest,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("NURSE", "PATIENT")),
):
    """Nurse (or patient themselves) records a vitals observation.
    Requires an ACTIVE consent grant covering vitals:write — enforced in service."""
    target = vitals_target(db, current_user, payload.patient_id)
    return nursing_service.record_vitals(db, current_user, payload.model_copy(update={"patient_id": target}))


@router.get("/patients/{patient_id}/vitals", response_model=VitalSignListResponse)
def list_vitals(
    patient_id: str,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("DOCTOR", "NURSE", "PATIENT")),
):
    """Read a patient's vitals history — consent-gated in service layer."""
    rows = nursing_service.list_vitals(db, current_user, vitals_target(db, current_user, patient_id))
    return VitalSignListResponse(vitals=rows)


@router.post("/assign", response_model=NurseAssignmentResponse, status_code=201)
def assign_nurse(
    payload: NurseAssignmentRequest,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("DOCTOR")),
):
    """Supervising doctor assigns a nurse to a patient's care team."""
    return nursing_service.assign_nurse(db, current_user, payload)


@router.post("/assignments/{assignment_id}/remove", response_model=NurseAssignmentResponse)
def remove_nurse(
    assignment_id: str,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("DOCTOR")),
):
    """Supervising doctor removes a nurse from a patient's care team."""
    return nursing_service.remove_nurse(db, current_user, assignment_id)


@router.get("/assignments", response_model=list[NurseAssignmentResponse])
def get_assignments(
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("DOCTOR")),
):
    """Doctor retrieves their active care team assignments."""
    return nursing_service.get_assignments(db, current_user)


@router.get("/my-patients")
def get_nurse_patients(
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("NURSE")),
):
    """Nurse retrieves their active assigned patients."""
    return nursing_service.get_nurse_patients(db, current_user)


from datetime import datetime, timezone
from pydantic import BaseModel, AwareDatetime
from sqlalchemy.exc import IntegrityError
from app.models.nursing import Administration
from app.models.vault import Prescription, PrescriptionItem
from app.services.access_control import find_active_consent
from app.core.audit import write_access_log
from app.models.audit import AccessActionEnum


class Given(BaseModel):
    item_id: str
    given_at: AwareDatetime


def administration_access(db, user, patient_id, mode):
    for resource, permission in [("prescriptions", "read"), ("medication_administrations", mode)]:
        if not find_active_consent(db, patient_id, user.id, resource, permission):
            raise HTTPException(403, "Patient consent required")


@router.get("/patients/{patient_id}/administrations")
def history(patient_id: str, db: Session = Depends(get_db), user: CurrentUser = Depends(require_role("NURSE"))):
    administration_access(db, user, patient_id, "read")
    rows = (db.query(Administration, PrescriptionItem).select_from(Administration)
            .join(PrescriptionItem).join(Prescription).filter(Prescription.patient_id == patient_id)
            .order_by(Administration.given_at.desc()).limit(100).all())
    result = [dict(medicine=i.medicine_name, dosage=i.dosage, nurse=a.nurse_id,
                   given_at=a.given_at.replace(tzinfo=timezone.utc)) for a, i in rows]
    write_access_log(db, user_id=user.id, resource_type="administrations", resource_id=patient_id,
                     patient_id=patient_id, action=AccessActionEnum.READ)
    db.commit()
    return result


@router.post("/patients/{patient_id}/administrations", status_code=201)
def record_given(patient_id: str, payload: Given, db: Session = Depends(get_db),
                 user: CurrentUser = Depends(require_role("NURSE"))):
    administration_access(db, user, patient_id, "write")
    rx = (db.query(Prescription).join(PrescriptionItem)
          .filter(Prescription.patient_id == patient_id, PrescriptionItem.item_id == payload.item_id,
                  Prescription.status == "ACTIVE").one_or_none())
    if not rx:
        raise HTTPException(404, "Active prescription item unavailable")
    stamp = payload.given_at.astimezone(timezone.utc).replace(tzinfo=None, second=0, microsecond=0)
    if stamp > datetime.utcnow() or stamp < rx.created_at.replace(second=0, microsecond=0):
        raise HTTPException(422, "Choose a time between prescription issue and now")
    try:
        with db.begin_nested():
            db.add(Administration(item_id=payload.item_id, nurse_id=user.id, given_at=stamp))
            db.flush()
    except IntegrityError:
        raise HTTPException(409, "Already recorded for this medicine and minute")
    write_access_log(db, user_id=user.id, resource_type="administrations", resource_id=payload.item_id,
                     patient_id=patient_id, action=AccessActionEnum.WRITE)
    db.commit()
    return {"item_id": payload.item_id}
