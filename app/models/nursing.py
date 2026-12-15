"""
Phase 6 — Nurse role: vital signs recording.

One row per observation (not one row per patient updated in place) — same
append-only-per-event reasoning as LabReport/AccessLog: a patient's vitals
history is itself clinically meaningful (trend over time), so overwriting a
previous reading would destroy data a doctor might need.
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Enum, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models.consent import PermissionEnum, ResourceTypeEnum


class VitalSign(Base):
    __tablename__ = "vital_signs"

    vital_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    patient_id: Mapped[str] = mapped_column(String(36), ForeignKey("patient_profiles.patient_id"), nullable=False)
    # References users.user_id directly, not nurse_profiles.nurse_id — same
    # convention as DispenseRecord.pharmacist_id and LabReport.uploaded_by.
    recorded_by: Mapped[str] = mapped_column(String(36), ForeignKey("users.user_id"), nullable=False)

    heart_rate_bpm: Mapped[int | None] = mapped_column(Integer, nullable=True)
    blood_pressure_systolic: Mapped[int | None] = mapped_column(Integer, nullable=True)
    blood_pressure_diastolic: Mapped[int | None] = mapped_column(Integer, nullable=True)
    temperature_celsius: Mapped[float | None] = mapped_column(Float, nullable=True)
    respiratory_rate: Mapped[int | None] = mapped_column(Integer, nullable=True)
    spo2_percent: Mapped[int | None] = mapped_column(Integer, nullable=True)
    # Free-text nursing observations can contain PHI narrative (symptoms,
    # patient-reported complaints) — encrypted at rest like every other
    # clinical free-text field in the vault (diagnosis, prescription notes).
    notes_encrypted: Mapped[str | None] = mapped_column(String(2048), nullable=True)

    recorded_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())





class Administration(Base):
    __tablename__ = "medication_administrations"
    item_id: Mapped[str] = mapped_column(ForeignKey("prescription_items.item_id"), primary_key=True)
    given_at: Mapped[datetime] = mapped_column(DateTime, primary_key=True)
    nurse_id: Mapped[str] = mapped_column(String(36), nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
