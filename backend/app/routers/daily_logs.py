from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import date
from uuid import UUID
from app.database import get_db
from app.models.user import User
from app.models.daily_log import DailyLog
from app.schemas.daily_log import DailyLogCreate, DailyLogRead, DailyLogUpdate
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/daily-logs", tags=["Daily Logs"])

@router.get("/", response_model=List[DailyLogRead])
def get_daily_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    logs = db.query(DailyLog).filter(DailyLog.user_id == current_user.id).order_by(DailyLog.log_date.desc()).all()
    return logs

@router.get("/{log_date}", response_model=DailyLogRead)
def get_daily_log_by_date(
    log_date: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = db.query(DailyLog).filter(DailyLog.log_date == log_date, DailyLog.user_id == current_user.id).first()
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Daily log not found for this date")
    return log

@router.post("/", response_model=DailyLogRead, status_code=status.HTTP_201_CREATED)
def create_or_update_daily_log(
    log_in: DailyLogCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(DailyLog).filter(
        DailyLog.log_date == log_in.log_date,
        DailyLog.user_id == current_user.id
    ).first()

    if existing:
        update_data = log_in.model_dump(exclude_unset=True)
        for k, v in update_data.items():
            setattr(existing, k, v)
        db.add(existing)
        db.commit()
        db.refresh(existing)
        return existing

    new_log = DailyLog(**log_in.model_dump(), user_id=current_user.id)
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    return new_log
