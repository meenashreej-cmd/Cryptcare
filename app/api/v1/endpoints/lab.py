"""
Phase 3 — Laboratory Management.

Route-level role guards (Phase 2 Step 4 — deny-by-default):
  - GET  /requests          → LAB only
  - POST /requests          → DOCTOR, PATIENT
  - PUT  /requests/{id}/start   → LAB only
  - POST /requests/{id}/report  → LAB only
  - GET  /reports/{id}          → DOCTOR, NURSE, PATIENT, LAB
"""

from fastapi import APIRouter, Depends, Form, Query, UploadFile
from sqlalchemy.orm import Session

from app.core.rbac import CurrentUser, require_role
from app.core.file_security import validate_uploaded_file
from app.db.session import get_db
from app.models.vault import DocumentTypeEnum, LabReport
from app.models.lab import LabRequestStatusEnum, LabTestRequest
from app.models.user import PatientProfile
from app.schemas.lab import LabReportListItem, LabReportResponse, LabTestRequestCreate, LabTestRequestResponse, LabQueueItemResponse
from app.services import lab_service

from fastapi import HTTPException
router = APIRouter(prefix="/lab", tags=["Phase 3 — Laboratory"])


@router.get("/requests", response_model=list[LabQueueItemResponse])
def get_lab_requests(
    status_filter: LabRequestStatusEnum | None = None,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("LAB")),
):
    return lab_service.get_lab_requests(db, current_user, status_filter, skip, limit)


@router.post("/requests", response_model=LabTestRequestResponse, status_code=201)
def create_request(
    payload: LabTestRequestCreate,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("DOCTOR", "PATIENT")),
):
    if current_user.role == "PATIENT" and payload.patient_id == current_user.id:
        profile = db.query(PatientProfile).filter_by(user_id=current_user.id).one_or_none()
        if not profile:
            raise HTTPException(404, "Patient profile unavailable")
        payload = payload.model_copy(update={"patient_id": profile.patient_id})
    return lab_service.create_lab_test_request(db, current_user, payload)


@router.put("/requests/{request_id}/start", response_model=LabTestRequestResponse)
def start_processing(
    request_id: str,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("LAB")),
):
    return lab_service.start_processing(db, current_user, request_id)


@router.post("/requests/{request_id}/report", response_model=LabReportResponse, status_code=201)
async def upload_report(
    request_id: str,
    summary_text: str = Form(...),
    document_type: DocumentTypeEnum = Form(DocumentTypeEnum.LAB_SUMMARY),
    file: UploadFile = Depends(validate_uploaded_file),
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("LAB")),
):
    report = await lab_service.upload_report(db, current_user, request_id, file, summary_text, document_type)
    return LabReportResponse(
        report_id=report.report_id,
        patient_id=report.patient_id,
        lab_test_request_id=report.lab_test_request_id,
        document_type=report.document_type,
        file_size_bytes=report.file_size_bytes,
        summary=None,
        uploaded_by=report.uploaded_by,
        uploaded_at=report.uploaded_at,
    )


@router.get("/reports", response_model=list[LabReportListItem])
def list_own_reports(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("PATIENT")),
):
    """Return only the signed-in patient's report metadata, not report contents."""
    rows = (
        db.query(LabReport.report_id, LabTestRequest.test_name,
                 LabReport.document_type, LabReport.uploaded_at)
        .join(PatientProfile, PatientProfile.patient_id == LabReport.patient_id)
        .join(LabTestRequest, LabTestRequest.request_id == LabReport.lab_test_request_id)
        .filter(PatientProfile.user_id == current_user.id)
        .order_by(LabReport.uploaded_at.desc(), LabReport.report_id)
        .offset(skip).limit(limit).all()
    )
    return [LabReportListItem.model_validate(row, from_attributes=True) for row in rows]


@router.get("/reports/{report_id}", response_model=LabReportResponse)
def get_report(
    report_id: str,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(require_role("DOCTOR", "NURSE", "PATIENT", "LAB")),
):
    report = lab_service.get_report(db, current_user, report_id)
    return LabReportResponse(
        report_id=report.report_id,
        patient_id=report.patient_id,
        lab_test_request_id=report.lab_test_request_id,
        document_type=report.document_type,
        file_size_bytes=report.file_size_bytes,
        summary=report.report_summary_encrypted,
        uploaded_by=report.uploaded_by,
        uploaded_at=report.uploaded_at,
    )
