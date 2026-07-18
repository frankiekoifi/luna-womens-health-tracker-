from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, PeriodLog, DailyLog, Medication, JournalEntry
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/search", tags=["Search"])

@router.get("/")
def search(
    q: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    results = []
    
    if not q or len(q) < 2:
        return results
    
    search_term = f"%{q.lower()}%"
    
    # Search journals
    journals = db.query(JournalEntry).filter(
        JournalEntry.user_id == current_user.id,
        (
            JournalEntry.title.ilike(search_term) |
            JournalEntry.content.ilike(search_term)
        )
    ).limit(10).all()
    
    for journal in journals:
        results.append({
            "id": str(journal.id),
            "type": "journal",
            "title": journal.title or "Untitled Entry",
            "subtitle": journal.content[:60] + ("..." if len(journal.content) > 60 else ""),
            "date": journal.entry_date.isoformat() if journal.entry_date else None,
            "color": "#CDB4DB",
            "emoji": "📔"
        })
    
    # Search medications
    meds = db.query(Medication).filter(
        Medication.user_id == current_user.id,
        Medication.name.ilike(search_term)
    ).limit(10).all()
    
    for med in meds:
        results.append({
            "id": str(med.id),
            "type": "medication",
            "title": med.name,
            "subtitle": f"{med.dosage} · {med.frequency.replace('_', ' ')}",
            "date": None,
            "color": "#F06292",
            "emoji": "💊"
        })
    
    # Search symptoms in daily logs
    logs = db.query(DailyLog).filter(
        DailyLog.user_id == current_user.id
    ).limit(20).all()
    
    for log in logs:
        if log.symptoms:
            for symptom in log.symptoms:
                if q.lower() in symptom.lower().replace('_', ' '):
                    results.append({
                        "id": f"{log.id}-{symptom}",
                        "type": "symptom",
                        "title": symptom.replace('_', ' ').title(),
                        "subtitle": f"Logged on {log.log_date.strftime('%b %d, %Y')}",
                        "date": log.log_date.isoformat() if log.log_date else None,
                        "color": "#F06292",
                        "emoji": "📍"
                    })
                    break
    
    return results[:20]