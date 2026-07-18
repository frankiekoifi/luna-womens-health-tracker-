from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from app.database import get_db
from app.models.user import User
from app.models.medication import Medication
from app.schemas.medication import MedicationCreate, MedicationRead, MedicationUpdate
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/medications", tags=["Medications"])

@router.get("/", response_model=List[MedicationRead])
def get_medications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    meds = db.query(Medication).filter(Medication.user_id == current_user.id).all()
    return meds

@router.post("/", response_model=MedicationRead, status_code=status.HTTP_201_CREATED)
def create_medication(
    med_in: MedicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_med = Medication(**med_in.model_dump(), user_id=current_user.id)
    db.add(new_med)
    db.commit()
    db.refresh(new_med)
    return new_med

@router.put("/{med_id}", response_model=MedicationRead)
def update_medication(
    med_id: UUID,
    med_in: MedicationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    med = db.query(Medication).filter(Medication.id == med_id, Medication.user_id == current_user.id).first()
    if not med:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Medication not found")
    
    for k, v in med_in.model_dump(exclude_unset=True).items():
        setattr(med, k, v)
    
    db.add(med)
    db.commit()
    db.refresh(med)
    return med

@router.delete("/{med_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_medication(
    med_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    med = db.query(Medication).filter(Medication.id == med_id, Medication.user_id == current_user.id).first()
    if not med:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Medication not found")
    db.delete(med)
    db.commit()
    return None
