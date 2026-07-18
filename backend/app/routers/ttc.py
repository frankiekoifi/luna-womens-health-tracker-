from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from datetime import date
from app.database import get_db
from app.models.user import User
from app.models.ttc_log import TTCLog
from app.schemas.ttc import TTCLogCreate, TTCLogRead, TTCLogUpdate
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/ttc", tags=["Trying to Conceive"])

@router.get("/", response_model=List[TTCLogRead])
def get_ttc_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    logs = db.query(TTCLog).filter(
        TTCLog.user_id == current_user.id
    ).order_by(TTCLog.log_date.desc()).all()
    return logs

@router.get("/{log_date}", response_model=TTCLogRead)
def get_ttc_log_by_date(
    log_date: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = db.query(TTCLog).filter(
        TTCLog.log_date == log_date,
        TTCLog.user_id == current_user.id
    ).first()
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="TTC log not found for this date")
    return log

@router.post("/", response_model=TTCLogRead, status_code=status.HTTP_201_CREATED)
def create_ttc_log(
    log_in: TTCLogCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_log = TTCLog(**log_in.model_dump(), user_id=current_user.id)
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    return new_log

@router.put("/{log_id}", response_model=TTCLogRead)
def update_ttc_log(
    log_id: UUID,
    log_in: TTCLogUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = db.query(TTCLog).filter(
        TTCLog.id == log_id,
        TTCLog.user_id == current_user.id
    ).first()
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="TTC log not found")

    update_data = log_in.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(log, field, val)

    db.add(log)
    db.commit()
    db.refresh(log)
    return log

@router.delete("/{log_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ttc_log(
    log_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = db.query(TTCLog).filter(
        TTCLog.id == log_id,
        TTCLog.user_id == current_user.id
    ).first()
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="TTC log not found")
    db.delete(log)
    db.commit()
    return None