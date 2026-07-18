from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from app.database import get_db
from app.models.user import User
from app.models.period_log import PeriodLog
from app.schemas.period import PeriodLogCreate, PeriodLogRead, PeriodLogUpdate
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/periods", tags=["Period Logs"])

@router.get("/", response_model=List[PeriodLogRead])
def get_period_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    logs = db.query(PeriodLog).filter(PeriodLog.user_id == current_user.id).order_by(PeriodLog.start_date.desc()).all()
    return logs

@router.post("/", response_model=PeriodLogRead, status_code=status.HTTP_201_CREATED)
def create_period_log(
    log_in: PeriodLogCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_log = PeriodLog(**log_in.model_dump(), user_id=current_user.id)
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    return new_log

@router.put("/{log_id}", response_model=PeriodLogRead)
def update_period_log(
    log_id: UUID,
    log_in: PeriodLogUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = db.query(PeriodLog).filter(PeriodLog.id == log_id, PeriodLog.user_id == current_user.id).first()
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Period log not found")
    
    update_data = log_in.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(log, field, val)
    
    db.add(log)
    db.commit()
    db.refresh(log)
    return log

@router.delete("/{log_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_period_log(
    log_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = db.query(PeriodLog).filter(PeriodLog.id == log_id, PeriodLog.user_id == current_user.id).first()
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Period log not found")
    db.delete(log)
    db.commit()
    return None
