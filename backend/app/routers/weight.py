from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from app.database import get_db
from app.models.user import User
from app.models.weight_log import WeightLog
from app.schemas.weight import WeightLogCreate, WeightLogRead, WeightLogUpdate
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/weight", tags=["Weight & BMI"])

@router.get("/", response_model=List[WeightLogRead])
def get_weight_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    logs = db.query(WeightLog).filter(
        WeightLog.user_id == current_user.id
    ).order_by(WeightLog.log_date.desc()).all()
    return logs

@router.post("/", response_model=WeightLogRead, status_code=status.HTTP_201_CREATED)
def create_weight_log(
    log_in: WeightLogCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Calculate BMI if height is provided
    bmi = None
    if log_in.height:
        height_m = log_in.height / 100
        bmi = round(log_in.weight / (height_m * height_m), 1)

    new_log = WeightLog(
        **log_in.model_dump(exclude={'bmi'}),
        bmi=bmi,
        user_id=current_user.id
    )
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    return new_log

@router.put("/{log_id}", response_model=WeightLogRead)
def update_weight_log(
    log_id: UUID,
    log_in: WeightLogUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = db.query(WeightLog).filter(
        WeightLog.id == log_id,
        WeightLog.user_id == current_user.id
    ).first()
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Weight log not found")

    update_data = log_in.model_dump(exclude_unset=True)
    
    # Recalculate BMI if weight or height changed
    if 'weight' in update_data or 'height' in update_data:
        weight = update_data.get('weight', log.weight)
        height = update_data.get('height', log.height)
        if height:
            height_m = height / 100
            update_data['bmi'] = round(weight / (height_m * height_m), 1)

    for field, val in update_data.items():
        setattr(log, field, val)

    db.add(log)
    db.commit()
    db.refresh(log)
    return log

@router.delete("/{log_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_weight_log(
    log_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = db.query(WeightLog).filter(
        WeightLog.id == log_id,
        WeightLog.user_id == current_user.id
    ).first()
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Weight log not found")
    db.delete(log)
    db.commit()
    return None