from datetime import datetime, timedelta, timezone
from io import BytesIO

from PIL import Image
from app.models.user import DoctorProfile, PharmacistProfile, User, RoleEnum, UserStatusEnum
from app.models.vault import Prescription
from app.core.qr import build_prescription_qr_payload
from tests.test_dashboard_endpoints import auth, make_patient


def professional(db, role, phone, profile):
    user = User(email=role.value.lower()+"@example.org", phone=phone, password_hash="unused",
                role=role, status=UserStatusEnum.ACTIVE, full_name="Demo Provider")
    db.add(user)
    db.flush()
    db.add(profile(user_id=user.user_id, license_number="MD-32190"))
    db.commit()
    return user


def test_patient_upload_and_records(client, db):
    user, _ = make_patient(db, "DemoPatient", "9812345671")
    other, _ = make_patient(db, "OtherPatient", "9812345672")
    db.commit()
    buf = BytesIO()
    Image.new("RGB", (48, 48), "green").save(buf, "PNG")
    raw = buf.getvalue()
    response = client.post("/api/v1/vault/upload-document", headers=auth(user),
                           data={"patient_id": user.user_id}, files={"file": ("demo.png", raw, "image/png")})
    assert response.status_code == 201, response.text
    doc = response.json()["document_id"]
    path = f"/api/v1/vault/documents/{doc}/download"
    assert client.get(path, headers=auth(user)).content == raw
    assert client.get(path, headers=auth(other)).status_code == 404
    assert client.get("/api/v1/vault/documents", headers=auth(user)).json()[0]["available"]
    for name, payload in [("allergies", {"allergen": "Demo pollen", "severity": "MILD"}),
                          ("vaccinations", {"vaccine_name": "Demo Vaccine"})]:
        url = f"/api/v1/vault/{name}?patient_id={user.user_id}"
        assert client.post(url, headers=auth(user), json=payload).status_code == 201
        assert len(client.get(url, headers=auth(user)).json()) == 1
        assert client.get(url, headers=auth(other)).status_code == 403
    for message in ["Explain in simple Tamil", "\u0ba4\u0bae\u0bbf\u0bb4\u0bcd"]:
        result = client.post("/api/v1/ai/chat", headers=auth(user), json={"message": message})
        assert result.json()["source"] == "guardrail"


def test_booking_and_signed_prescription(client, db):
    patient, profile = make_patient(db, "DemoPatient", "9812345671")
    doctor = professional(db, RoleEnum.DOCTOR, "9812345672", DoctorProfile)
    pharmacist = professional(db, RoleEnum.PHARMACIST, "9812345673", PharmacistProfile)
    base = "/api/v1/appointments"
    assert client.get(base+"/doctors", headers=auth(patient)).json()[0]["id"] == doctor.user_id
    stamp = (datetime.now(timezone.utc) + timedelta(days=1)).isoformat().replace("+00:00", "Z")
    booking = dict(patient_id=patient.user_id, doctor_id=doctor.user_id, scheduled_datetime=stamp)
    assert client.post(base, headers=auth(pharmacist), json=booking).status_code == 403
    result = client.post(base, headers=auth(patient), json=booking)
    assert result.status_code == 201, result.text
    assert client.get(base, headers=auth(doctor)).json()["appointments"][0]["scheduled_datetime"] == stamp
    assert client.post(base, headers=auth(patient), json=booking).status_code == 409
    consent = client.post("/api/v1/consent/request", headers=auth(doctor),
                          json=dict(patient_id=profile.patient_id, resource_type="prescriptions", permission="BOTH"))
    cid = consent.json()["consent_id"]
    assert client.put(f"/api/v1/consent/{cid}/approve", headers=auth(patient), json={"duration_days": 1}).is_success
    rx = client.post("/api/v1/vault/prescriptions", headers=auth(doctor),
                     json=dict(patient_id=profile.patient_id, diagnosis="Synthetic test", items=[dict(medicine_name="Demo Item")]))
    assert rx.status_code == 201, rx.text
    row = db.get(Prescription, rx.json()["prescription_id"])
    qr = {"qr_payload": build_prescription_qr_payload(row.prescription_id, row.digital_signature)}
    qr_url = f"/api/v1/vault/prescriptions/{row.prescription_id}/qr"
    assert client.get(qr_url, headers=auth(patient)).content.startswith(b"\x89PNG")
    assert client.get(qr_url+"?as_text=true", headers=auth(patient)).text == qr["qr_payload"]
    verify = "/api/v1/pharmacy/verify-qr"
    assert client.post(verify, headers=auth(patient), json=qr).status_code == 403
    bad = client.post(verify, headers=auth(pharmacist), json={"qr_payload":"invalid"})
    assert bad.status_code in (400,403,422,404) or bad.json().get("verified") is False
    result = client.post(verify, headers=auth(pharmacist), json=qr)
    assert result.json()["items"][0]["medicine_name"]=="Demo Item" and result.json()["status"]=="ACTIVE"
    assert result.is_success and result.json()["verified"], result.text
    dispense = f"/api/v1/pharmacy/{row.prescription_id}/dispense"
    result = client.post(dispense, headers=auth(pharmacist), json=qr)
    assert result.is_success and result.json()["status"] == "DISPENSED", result.text
    assert not client.post(dispense, headers=auth(pharmacist), json=qr).is_success


def test_interaction_rules_are_pharmacist_only(client, db):
    patient, _ = make_patient(db, "TestPatient", "9812345671")
    pharmacist = professional(db, RoleEnum.PHARMACIST, "9812345673", PharmacistProfile)
    path = "/api/v1/pharmacy/interaction-rules"
    assert client.get(path, headers=auth(patient)).status_code == 403
    response = client.get(path, headers=auth(pharmacist))
    assert response.status_code == 200
    rules = response.json()
    assert rules and all(set(rule) == {"a", "b", "severity"} for rule in rules)


def test_nurse_administration(client, db):
    from app.models.user import NurseProfile
    patient, profile = make_patient(db, "Synthetic", "9812345671")
    doctor = professional(db, RoleEnum.DOCTOR, "9812345672", DoctorProfile)
    nurse = professional(db, RoleEnum.NURSE, "9812345674", NurseProfile)
    consent = client.post("/api/v1/consent/request", headers=auth(doctor),
                          json=dict(patient_id=profile.patient_id, resource_type="prescriptions", permission="BOTH"))
    cid = consent.json()["consent_id"]
    assert client.put(f"/api/v1/consent/{cid}/approve", headers=auth(patient), json={"duration_days": 1}).is_success
    rx = client.post("/api/v1/vault/prescriptions", headers=auth(doctor),
                     json=dict(patient_id=profile.patient_id, diagnosis="Synthetic test", items=[dict(medicine_name="Demo Item")]))
    assert rx.status_code == 201, rx.text
    row = db.get(Prescription, rx.json()["prescription_id"])

    path = f"/api/v1/nursing/patients/{profile.patient_id}/administrations"
    body = dict(item_id=rx.json()["items"][0]["item_id"], given_at=datetime.now(timezone.utc).isoformat())
    for resource in ["prescriptions", "medication_administrations"]:
        assert client.post(path, headers=auth(nurse), json=body).status_code == 403
        r = client.post("/api/v1/consent/request", headers=auth(nurse),
                        json=dict(patient_id=profile.patient_id, resource_type=resource, permission="BOTH" if resource != "prescriptions" else "READ"))
        assert r.is_success, r.text
        assert client.put("/api/v1/consent/"+r.json()["consent_id"]+"/approve", headers=auth(patient), json={"duration_days":1}).is_success
    assert client.post(path, headers=auth(doctor), json=body).status_code == 403
    assert client.post(path, headers=auth(nurse), json=dict(body,item_id="invalid")).status_code == 404
    assert client.post(path, headers=auth(nurse), json=dict(body,given_at=(datetime.now(timezone.utc)+timedelta(days=1)).isoformat())).status_code == 422
    assert client.post(path, headers=auth(nurse), json=body).status_code == 201
    assert client.post(path, headers=auth(nurse), json=body).status_code == 409
    rows = client.get(path, headers=auth(nurse)).json()
    assert len(rows)==1 and rows[0]["medicine"]=="Demo Item" and rows[0]["nurse"]==nurse.user_id


import pytest

@pytest.mark.parametrize("kind,ext,mime", [
    ("XRAY","png","image/png"), ("MRI","jpeg","image/jpeg"), ("CT_SCAN","png","image/png"),
    ("LAB_SUMMARY","txt","text/plain"), ("LAB_SUMMARY","csv","text/csv"),
    ("PDF_REPORT","pdf","application/pdf"), ("OTHER","png","image/png")])
def test_lab_workflow(client, db, kind, ext, mime):
    from app.models.user import LabProfile
    patient, profile = make_patient(db, "SamplePatient", "9812345661")
    lab = professional(db, RoleEnum.LAB, "9812345662", LabProfile)
    other, _ = make_patient(db, "OtherSample", "9812345663")
    db.commit()
    base = "/api/v1/lab/requests"
    req = client.post(base, headers=auth(patient), json=dict(patient_id=patient.user_id,test_name="Demo Test"))
    assert req.status_code==201,req.text
    url = base+"/"+req.json()["request_id"]
    assert client.get(base,headers=auth(lab)).json()==[]
    assert client.put(url+"/start",headers=auth(lab)).status_code==403
    c = client.post("/api/v1/consent/request",headers=auth(lab),json=dict(patient_id=profile.patient_id,resource_type="lab_requests",permission="BOTH"))
    assert c.is_success,c.text
    assert client.put("/api/v1/consent/"+c.json()["consent_id"]+"/approve",headers=auth(patient),json={"duration_days":1}).is_success
    def queue():
        return client.get(base,headers=auth(lab)).json()[0]
    assert queue()["test_name"]=="Demo Test" and not queue()["assigned_to_me"]
    assert client.put(url+"/start",headers=auth(lab)).is_success
    assert queue()["assigned_to_me"] and queue()["status"]=="IN_PROGRESS"
    assert client.put(url+"/start",headers=auth(lab)).status_code==409
    buf=BytesIO()
    if ext in ["txt","csv"]:
        raw=b"Demo,Result\nSample,Example\n"
    else:
        Image.new("RGB",(48,48),"blue").save(buf,ext.upper())
        raw=buf.getvalue()
    def upload(kind):
        return client.post(url+"/report",headers=auth(lab),data=dict(document_type=kind,summary_text="Synthetic report"),files={"file":("test."+ext,raw,mime)})
    assert upload("XRAY" if ext=="pdf" else "PDF_REPORT").status_code==400
    r=upload(kind)
    assert r.status_code==201,r.text
    assert r.json()["file_size_bytes"]==len(raw)
    assert upload(kind).status_code==409
    assert queue()["status"]=="COMPLETED"
    reports="/api/v1/lab/reports"
    assert client.get(reports,headers=auth(patient)).json()[0]["test_name"]=="Demo Test"
    path=reports+"/"+r.json()["report_id"]
    assert client.get(path,headers=auth(other)).status_code==403
    assert client.get(path,headers=auth(patient)).json()["summary"]=="Synthetic report"


@pytest.mark.parametrize("role,license_no,phone,path",[
    ("INSURER","INS-50003","9876123403","/insurance/claims"),
    ("BLOOD_BANK","BB-60003","9876123404","/blood-bank/inventory"),
    ("LAB","LT-30023","9876123401","/lab/requests"),
    ("PHARMACIST","PH-40023","9876123402","/pharmacy/interaction-rules")])
def test_staff_session(client,role,license_no,phone,path):
    import pyotp, secrets
    login=dict(email=role.lower()+"23@example.org",password="Demo!9A"+secrets.token_hex(10))
    r=client.post("/api/v1/auth/register",json=dict(**login,role=role,license_number=license_no,organization_name="Demo Clinic",full_name="Demo Staff",phone=phone))
    assert r.status_code==201,r.text
    session=client.post("/api/v1/auth/login",json=login)
    assert session.is_success,session.status_code
    data=session.json()
    if data.get("requires_otp"):
        assert "dev_otp" in data and data["dev_otp"]
        session=client.post("/api/v1/auth/login",json=dict(**login,otp_code=data["dev_otp"]))
        assert session.is_success,session.status_code
        data=session.json()
    if data.get("requires_mfa_enrollment"):
        otp=pyotp.parse_uri(data["mfa_provisioning_uri"]).now()
        r=client.post("/api/v1/auth/enroll-mfa",headers={"Authorization":"Bearer "+data["preauth_token"]},json={"otp_code":otp})
        assert r.is_success,r.status_code
        data=r.json()
    assert bool(data.get("access_token"))
    headers={"Authorization":"Bearer "+data["access_token"],"X-Requested-With":"XMLHttpRequest"}
    assert client.get("/api/v1/auth/me",headers=headers).json()["role"]==role
    assert client.get("/api/v1"+path,headers=headers).status_code==200
    assert client.post("/api/v1/auth/logout",headers=headers).is_success
