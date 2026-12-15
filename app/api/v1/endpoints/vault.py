"""
Phase 2 — Cryptographic Health Vault.

Route-level role guards added (Phase 2 Step 4 — deny-by-default):
  - POST /prescriptions     → DOCTOR only
  - GET  /prescriptions/qr  → DOCTOR, NURSE, PATIENT, PHARMACIST
  - GET  /prescriptions     → DOCTOR, NURSE, PATIENT, PHARMACIST
  - POST /allergies         → DOCTOR, NURSE, PATIENT
  - GET  /allergies         → DOCTOR, NURSE, PATIENT
  - POST /vaccinations      → DOCTOR, NURSE, PATIENT
  - GET  /vaccinations      → DOCTOR, NURSE, PATIENT
  - POST /upload-document   → DOCTOR, NURSE, PATIENT (file upload)

These route-level guards are an early HTTP-layer rejection that prevent
roles such as INSURER or BLOOD_BANK from even reaching the service's
consent-gate logic. The service layer still enforces ownership/consent
independently — the two layers together form defence-in-depth.
"""

import base64
import uuid
from app.models.user import PatientProfile
from app.models.vault import PatientDocument, DocumentContent, PatientDocumentCategoryEnum
from app.core.encryption import encrypt, decrypt
from app.core.file_security import secure_file_handler, FileSecurityError, FILE_SIZE_LIMITS
from fastapi import APIRouter, Depends, Response, HTTPException, status, File, UploadFile, Form
from sqlalchemy.orm import Session

from app.core.rbac import CurrentUser, require_role
from app.core.file_security import validate_uploaded_file
from app.db.session import get_db
from app.schemas.vault import (
    AllergyCreateRequest,
    AllergyResponse,
    PrescriptionCreateRequest,
    PrescriptionResponse,
    VaccinationCreateRequest,
    VaccinationResponse,
)
from app.services import vault_service

router = APIRouter(prefix="/vault", tags=["Phase 2 — Health Vault"])

# Roles that have any legitimate reason to read/write vault data.
_VAULT_READERS = ("DOCTOR", "NURSE", "PATIENT", "PHARMACIST")
_VAULT_WRITERS = ("DOCTOR", "NURSE", "PATIENT")


def patient_target(db, user, requested):
    if user.role != "PATIENT":
        return requested
    profile = db.query(PatientProfile).filter_by(user_id=user.id).one_or_none()
    if not profile or requested not in (None, user.id, profile.patient_id):
        raise HTTPException(403, "Access to this vault is denied")
    return profile.patient_id


@router.post("/prescriptions", response_model=PrescriptionResponse, status_code=201)
def create_prescription(
    payload: PrescriptionCreateRequest,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("DOCTOR")),
):
    prescription, safety = vault_service.create_prescription(db, current_user, payload)
    return _to_prescription_response(prescription, safety)


@router.get("/prescriptions/{prescription_id}/qr")
def get_prescription_qr(
    prescription_id: str,
    as_text: bool = False,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role(*_VAULT_READERS)),
):
    """Returns a PNG QR code — a signed reference to this prescription, not its
    contents. Access-gated identically to reading the prescription itself."""
    if as_text:
        payload = vault_service.generate_prescription_qr(db, current_user, prescription_id, as_text=True)
        return Response(payload, media_type="text/plain", headers={"Cache-Control": "no-store"})
    png_bytes = vault_service.generate_prescription_qr(db, current_user, prescription_id)
    return Response(content=png_bytes, media_type="image/png")


@router.get("/prescriptions", response_model=list[PrescriptionResponse])
def list_prescriptions(
    patient_id: str | None = None,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role(*_VAULT_READERS)),
):
    target_id = patient_target(db, current_user, patient_id)
    if not target_id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "patient_id query parameter is required")
    rows = vault_service.get_prescriptions(db, current_user, target_id)
    return [_to_prescription_response(r) for r in rows]


def _to_prescription_response(p, safety: dict | None = None) -> PrescriptionResponse:
    safety_warnings = None
    if safety and (
        safety["interactions"]["results"] or safety["duplicates"]["duplicates"] or safety["unmatched_drugs"]
    ):
        safety_warnings = {k: v for k, v in safety.items() if k != "blocking"}

    return PrescriptionResponse(
        prescription_id=p.prescription_id,
        patient_id=p.patient_id,
        doctor_id=p.doctor_id,
        diagnosis=p.diagnosis_encrypted,
        notes=p.notes_encrypted,
        status=p.status,
        created_at=p.created_at,
        items=[
            {
                "item_id": i.item_id,
                "medicine_name": i.medicine_name,
                "dosage": i.dosage,
                "frequency": i.frequency,
                "duration_days": i.duration_days,
            }
            for i in p.items
        ],
        safety_warnings=safety_warnings,
    )


@router.post("/allergies", response_model=AllergyResponse, status_code=201)
def add_allergy(
    patient_id: str,
    payload: AllergyCreateRequest,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role(*_VAULT_WRITERS)),
):
    return vault_service.add_allergy(db, current_user, patient_target(db, current_user, patient_id), payload)


@router.get("/allergies", response_model=list[AllergyResponse])
def list_allergies(
    patient_id: str | None = None,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role(*_VAULT_READERS)),
):
    target_id = patient_target(db, current_user, patient_id)
    if not target_id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "patient_id query parameter is required")
    return vault_service.get_allergies(db, current_user, target_id)


@router.post("/vaccinations", response_model=VaccinationResponse, status_code=201)
def add_vaccination(
    patient_id: str,
    payload: VaccinationCreateRequest,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role(*_VAULT_WRITERS)),
):
    return vault_service.add_vaccination(db, current_user, patient_target(db, current_user, patient_id), payload)


@router.get("/vaccinations", response_model=list[VaccinationResponse])
def list_vaccinations(
    patient_id: str | None = None,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role(*_VAULT_READERS)),
):
    target_id = patient_target(db, current_user, patient_id)
    if not target_id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "patient_id query parameter is required")
    return vault_service.get_vaccinations(db, current_user, target_id)


@router.post("/upload-document", status_code=201)
async def upload_document(
    patient_id: str = Form(...),
    note: str = Form("", max_length=500),
    category: PatientDocumentCategoryEnum = Form(PatientDocumentCategoryEnum.PRESCRIPTION),
    file: UploadFile = Depends(validate_uploaded_file),
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("PATIENT")),
):
    owner = patient_target(db, current_user, patient_id)
    mime = file.content_type
    raw = await file.read(FILE_SIZE_LIMITS.get(mime, 1024 * 1024) + 1)
    if not raw:
        raise HTTPException(400, "Empty file")
    try:
        secure_file_handler.validate_file_size(len(raw), mime)
        secure_file_handler.validate_mime_type(raw, mime, file.filename)
    except FileSecurityError as exc:
        raise HTTPException(400, str(exc)) from exc
    key = str(uuid.uuid4())
    doc = PatientDocument(
        document_id=key, patient_id=owner, category=category,
        filename_encrypted=encrypt(file.filename), file_path_encrypted=encrypt("db/" + key),
        file_size_bytes=len(raw), mime_type=mime, uploaded_by=current_user.id,
        note_encrypted=encrypt(note) if note else None,
    )
    content = encrypt(base64.b64encode(raw).decode("ascii"), aad=f"{owner}:{key}")
    try:
        db.add(doc)
        db.flush()
        db.add(DocumentContent(document_id=key, encrypted_data=content))
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(500, "Upload could not be saved")
    return dict(document_id=key, filename=file.filename, size=len(raw), patient_id=owner,
                category=category.value, note=note, uploaded_at=doc.uploaded_at, message="Document saved")


@router.get("/documents")
def list_patient_documents(
    patient_id: str | None = None, db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("PATIENT")),
):
    owner = patient_target(db, current_user, patient_id)
    rows = db.query(PatientDocument, DocumentContent.document_id).outerjoin(
        DocumentContent, DocumentContent.document_id == PatientDocument.document_id
    ).filter(PatientDocument.patient_id.in_([owner, current_user.id])).order_by(PatientDocument.uploaded_at.desc())
    return [dict(document_id=d.document_id, category=d.category.value, filename=decrypt(d.filename_encrypted),
                 file_size_bytes=d.file_size_bytes, mime_type=d.mime_type, available=bool(content_id),
                 note=decrypt(d.note_encrypted) if d.note_encrypted else None, uploaded_at=d.uploaded_at)
            for d, content_id in rows]


@router.get("/documents/{document_id}/download")
def download_document(
    document_id: str, db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("PATIENT")),
):
    owner = patient_target(db, current_user, None)
    content = db.query(DocumentContent).join(PatientDocument).filter(
        PatientDocument.patient_id == owner, DocumentContent.document_id == document_id
    ).one_or_none()
    if not content:
        raise HTTPException(404, "File unavailable")
    raw = base64.b64decode(decrypt(content.encrypted_data, aad=f"{owner}:{document_id}"))
    return Response(raw, media_type="application/octet-stream",
                    headers={"Content-Disposition": "attachment", "Cache-Control": "no-store"})
