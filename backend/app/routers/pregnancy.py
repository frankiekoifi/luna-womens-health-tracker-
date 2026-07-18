from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from datetime import date, datetime
from app.database import get_db
from app.models.user import User
from app.models.pregnancy import PregnancyLog
from app.schemas.pregnancy import PregnancyLogCreate, PregnancyLogRead, PregnancyLogUpdate
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/pregnancy", tags=["Pregnancy"])

@router.get("/", response_model=PregnancyLogRead)
def get_pregnancy_log(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = db.query(PregnancyLog).filter(
        PregnancyLog.user_id == current_user.id
    ).order_by(PregnancyLog.created_at.desc()).first()
    
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pregnancy log not found")
    
    return log

@router.post("/", response_model=PregnancyLogRead, status_code=status.HTTP_201_CREATED)
def create_pregnancy_log(
    log_in: PregnancyLogCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Calculate trimester based on current week
    weeks = log_in.current_week or 0
    trimester = "1st" if weeks <= 12 else "2nd" if weeks <= 27 else "3rd"
    
    new_log = PregnancyLog(
        **log_in.model_dump(exclude={'trimester'}),
        trimester=trimester,
        user_id=current_user.id
    )
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    return new_log

@router.put("/", response_model=PregnancyLogRead)
def update_pregnancy_log(
    log_in: PregnancyLogUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = db.query(PregnancyLog).filter(
        PregnancyLog.user_id == current_user.id
    ).first()
    
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pregnancy log not found")

    update_data = log_in.model_dump(exclude_unset=True)
    
    # Recalculate trimester if current_week changed
    if 'current_week' in update_data:
        weeks = update_data['current_week']
        update_data['trimester'] = "1st" if weeks <= 12 else "2nd" if weeks <= 27 else "3rd"
    
    for field, val in update_data.items():
        setattr(log, field, val)

    db.add(log)
    db.commit()
    db.refresh(log)
    return log

@router.delete("/", status_code=status.HTTP_204_NO_CONTENT)
def delete_pregnancy_log(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = db.query(PregnancyLog).filter(
        PregnancyLog.user_id == current_user.id
    ).first()
    
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pregnancy log not found")
    
    db.delete(log)
    db.commit()
    return None