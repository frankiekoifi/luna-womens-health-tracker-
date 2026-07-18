from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from app.database import get_db
from app.models.user import User
from app.models.for_her import ForHerItem
from app.schemas.for_her import ForHerItemCreate, ForHerItemRead, ForHerItemUpdate
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/for-her", tags=["For Her ❤️ Special Features"])

@router.get("/", response_model=List[ForHerItemRead])
def get_for_her_items(
    item_type: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(ForHerItem).filter(ForHerItem.user_id == current_user.id)
    if item_type:
        query = query.filter(ForHerItem.type == item_type)
    return query.all()

@router.post("/", response_model=ForHerItemRead, status_code=status.HTTP_201_CREATED)
def create_for_her_item(
    item_in: ForHerItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = ForHerItem(**item_in.model_dump(), user_id=current_user.id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.put("/{item_id}", response_model=ForHerItemRead)
def update_for_her_item(
    item_id: UUID,
    item_in: ForHerItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(ForHerItem).filter(ForHerItem.id == item_id, ForHerItem.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    
    for k, v in item_in.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_for_her_item(
    item_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(ForHerItem).filter(ForHerItem.id == item_id, ForHerItem.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    db.delete(item)
    db.commit()
    return None
