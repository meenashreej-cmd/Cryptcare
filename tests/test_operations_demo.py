from datetime import date,datetime,timedelta
import pytest
from app.models.user import User,InsurerProfile,BloodBankProfile,HospitalAdminProfile,DoctorProfile
from app.models.notification import Notification
from app.models.blood_bank import BroadcastCooldown
from tests.test_dashboard_endpoints import make_patient,auth

def staff(db,role,i,profile=None,**kw):
    u=User(role=role,email=f"staff{i}@example.org",phone=f"981111110{i}",status="ACTIVE",full_name=f"Demo {i}",password_hash="unused")
    db.add(u)
    db.flush()
    if profile:
        db.add(profile(user_id=u.user_id,**kw))
    db.commit()
    return auth(u)

@pytest.mark.parametrize("status",["APPROVED","REJECTED"])
def test_claim(db,client,status):
    p,profile=make_patient(db,"Demo","9834567811")
    a=staff(db,"INSURER",1,InsurerProfile,license_number="INS-10001",verified=True)
    b=staff(db,"INSURER",2,InsurerProfile,license_number="INS-10002")
    path="/api/v1/insurance/claims"
    iid=db.query(InsurerProfile).filter_by(license_number="INS-10001").one().insurer_id
    from app.models.vault import Prescription
    staff(db,"DOCTOR",3,DoctorProfile,license_number="MD-22333")
    doctor=db.query(DoctorProfile).one()
    rx=Prescription(patient_id=profile.patient_id,doctor_id=doctor.doctor_id)
    db.add(rx)
    db.commit()
    assert client.get("/api/v1/insurance/providers",headers=auth(p)).json()[0]["id"]==iid
    payload=dict(insurer_id=iid,resource_type="prescriptions",resource_id=rx.prescription_id,amount=25)
    other,_=make_patient(db,"Other","9834567812")
    db.commit()
    assert client.post(path,headers=auth(other),json=payload).status_code==404
    r=client.post(path,headers=auth(p),json=payload)
    assert r.status_code==201,r.text
    assert client.get(path,headers=b).json()==[]
    assert client.get(path,headers=a).json()[0]["status"]=="PENDING"
    url=path+"/"+r.json()["claim_id"]+"/status"
    assert client.put(url,headers=b,json=dict(status=status)).status_code==403
    assert client.put(url,headers=a,json=dict(status=status)).is_success
    assert client.get(path,headers=auth(p)).json()[0]["status"]==status
    assert client.put(url,headers=a,json=dict(status=status)).status_code==400

def test_blood(db,client):
    p,_=make_patient(db,"Demo","9834567811")
    h=staff(db,"BLOOD_BANK",1,BloodBankProfile,license_number="BB-30001")
    base="/api/v1/blood-bank/"
    body=dict(blood_group="O+",component="WHOLE_BLOOD")
    unit=dict(**body,collection_date=str(date.today()-timedelta(days=1)),expiry_date=str(date.today()+timedelta(days=10)))
    assert client.post(base+"units",headers=auth(p),json=unit).status_code==403
    r=client.post(base+"units",headers=h,json=unit)
    assert r.status_code==201,r.text
    assert client.get(base+"inventory",headers=h).json()[0]["available_units"]==1
    def request():
        r=client.post(base+"requests",headers=auth(p),json=dict(**body,units_needed=1,urgency="URGENT"))
        assert r.status_code==201,r.text
        return base+"requests/"+r.json()["request_id"]
    url=request()
    assert client.get(base+"requests",headers=h).json()[0]["status"]=="PENDING"
    r=client.put(url+"/fulfill",headers=h)
    assert r.json()["status"]=="FULFILLED",r.text
    assert not client.put(url+"/fulfill",headers=h).is_success
    assert not any(x["available_units"] for x in client.get(base+"inventory",headers=h).json())
    url=request()
    assert not client.put(url+"/fulfill",headers=h).is_success
    r=client.put(url+"/reject",headers=h,json={"reason":"Demo unavailable"})
    assert r.json()["status"]=="REJECTED",r.text
    db.merge(BroadcastCooldown(**body,last_broadcast_at=datetime.utcnow()-timedelta(hours=1)))
    db.commit()
    for _ in range(2):
        r=client.post(request()+"/reject-and-broadcast",headers=h)
        assert r.json()["status"]=="REJECTED",r.text
        assert db.query(Notification).filter_by(type="URGENT_BLOOD_SHORTAGE").count()==1

@pytest.mark.parametrize("approve",[True,False])
def test_admin(db,client,approve):
    a=staff(db,"ADMIN",1)
    h=staff(db,"HOSPITAL_ADMIN",2,HospitalAdminProfile,hospital_name="Demo")
    staff(db,"DOCTOR",3,DoctorProfile,license_number="MD-30001",hospital_name="Demo")
    staff(db,"DOCTOR",4,DoctorProfile,license_number="MD-30002",hospital_name="Other")
    staff(db,"INSURER",5,InsurerProfile,license_number="INS-30001",company_name="Example")
    base="/api/v1/"
    assert len(client.get(base+"hospital/staff",headers=h).json())==1
    assert client.get(base+"hospital/network",headers=h).is_success
    u=db.query(User).filter_by(email="staff3@example.org").one()
    u.status="PENDING_VERIFICATION"
    db.commit()
    for path in ["admin/users","admin/pending-verifications","audit/logs","audit/stats","fraud/alerts"]:
        assert client.get(base+path,headers=h).status_code==403
        r=client.get(base+path,headers=a)
        assert r.is_success,r.text
    url=base+"auth/verify-license/"+u.user_id
    r=client.put(url,headers=a,params={"approve":approve})
    assert r.is_success,r.text
    assert (r.json()["status"]=="ACTIVE")==approve
