from app.core.security import create_access_token
from app.models.lab import LabTestRequest
from app.models.notification import Notification, NotificationTypeEnum
from app.models.user import PatientProfile, RoleEnum, User, UserStatusEnum
from app.models.vault import LabReport


def make_patient(db, name, phone):
    user = User(email=f"{name}@example.org", phone=phone, password_hash="not-used-in-this-test",
                full_name=name, role=RoleEnum.PATIENT, status=UserStatusEnum.ACTIVE)
    db.add(user)
    db.flush()
    profile = PatientProfile(user_id=user.user_id)
    db.add(profile)
    db.flush()
    return user, profile


def auth(user):
    return {"Authorization": f"Bearer {create_access_token(user.user_id, user.role.value, [])}"}


def test_dashboard_lists_own_lab_metadata_and_marks_own_notifications(client, db):
    first, first_profile = make_patient(db, "FirstPatient", "9834567811")
    second, second_profile = make_patient(db, "SecondPatient", "9834567812")
    for user, profile in ((first, first_profile), (second, second_profile)):
        request = LabTestRequest(patient_id=profile.patient_id, test_name=user.full_name + " panel")
        db.add(request)
        db.flush()
        db.add(LabReport(patient_id=profile.patient_id, lab_test_request_id=request.request_id,
                         uploaded_by=user.user_id, report_summary_encrypted="not-for-list-response"))
        db.add(Notification(recipient_id=user.user_id, type=NotificationTypeEnum.LAB_RESULT,
                            message="Synthetic report available"))
    db.commit()

    listed = client.get("/api/v1/lab/reports", headers=auth(first))
    assert listed.status_code == 200
    assert [item["test_name"] for item in listed.json()] == ["FirstPatient panel"]
    assert set(listed.json()[0]) == {"report_id", "test_name", "document_type", "uploaded_at"}

    marked = client.put("/api/v1/notifications/mark-all-read", headers=auth(first))
    assert marked.status_code == 200 and marked.json() == {"unread_count": 0}
    remaining = client.get("/api/v1/notifications/unread-count", headers=auth(second))
    assert remaining.status_code == 200 and remaining.json() == {"unread_count": 1}
