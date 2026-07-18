from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
from app.database import get_db
from app.models.user import User
from app.models.period_log import PeriodLog
from app.models.daily_log import DailyLog
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/insights", tags=["Insights"])

@router.get("/")
def get_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    insights = []
    
    # Get user's period logs
    periods = db.query(PeriodLog).filter(
        PeriodLog.user_id == current_user.id
    ).order_by(PeriodLog.start_date.desc()).all()
    
    # Get user's daily logs (last 30 days)
    thirty_days_ago = datetime.now() - timedelta(days=30)
    daily_logs = db.query(DailyLog).filter(
        DailyLog.user_id == current_user.id,
        DailyLog.log_date >= thirty_days_ago
    ).all()
    
    # Insight 1: Cycle Regularity
    if len(periods) >= 2:
        cycle_lengths = []
        for i in range(len(periods) - 1):
            days = (periods[i].start_date - periods[i+1].start_date).days
            cycle_lengths.append(days)
        
        if cycle_lengths:
            avg_cycle = sum(cycle_lengths) / len(cycle_lengths)
            if avg_cycle < 26:
                insights.append({
                    "id": "1",
                    "type": "pattern",
                    "title": "Short Cycle Detected",
                    "description": f"Your average cycle is {avg_cycle:.0f} days. A shorter cycle is typically 21-25 days. Consider tracking your ovulation more closely.",
                    "icon": "📊",
                    "color": "#42A5F5"
                })
            elif avg_cycle > 35:
                insights.append({
                    "id": "2",
                    "type": "pattern",
                    "title": "Long Cycle Detected",
                    "description": f"Your average cycle is {avg_cycle:.0f} days. A longer cycle is typically 35+ days. This might be normal for you, but keep tracking.",
                    "icon": "📊",
                    "color": "#FFA726"
                })
            else:
                insights.append({
                    "id": "3",
                    "type": "pattern",
                    "title": "Regular Cycle Pattern",
                    "description": f"Your cycles average {avg_cycle:.0f} days. This is within the normal range of 26-35 days.",
                    "icon": "✅",
                    "color": "#66BB6A"
                })
    
    # Insight 2: Symptoms patterns
    if daily_logs:
        symptom_counts = {}
        for log in daily_logs:
            if log.symptoms:
                for symptom in log.symptoms:
                    symptom_counts[symptom] = symptom_counts.get(symptom, 0) + 1
        
        if symptom_counts:
            most_common = max(symptom_counts, key=symptom_counts.get)
            count = symptom_counts[most_common]
            if count >= 3:
                insights.append({
                    "id": "4",
                    "type": "health",
                    "title": f"Common Symptom: {most_common.replace('_', ' ').title()}",
                    "description": f"You've reported {most_common.replace('_', ' ')} {count} times in the last 30 days. Consider tracking if it correlates with your cycle phase.",
                    "icon": "🔍",
                    "color": "#F06292"
                })
    
    # Insight 3: Sleep pattern
    sleep_logs = [log for log in daily_logs if log.sleep_hours]
    if sleep_logs:
        avg_sleep = sum(log.sleep_hours for log in sleep_logs) / len(sleep_logs)
        if avg_sleep < 6:
            insights.append({
                "id": "5",
                "type": "health",
                "title": "Low Sleep Duration",
                "description": f"You're averaging {avg_sleep:.1f} hours of sleep. Consider aiming for 7-9 hours for better recovery.",
                "icon": "😴",
                "color": "#818CF8"
            })
        elif avg_sleep > 9:
            insights.append({
                "id": "6",
                "type": "health",
                "title": "High Sleep Duration",
                "description": f"You're averaging {avg_sleep:.1f} hours of sleep. This might indicate fatigue or recovery needs.",
                "icon": "🛌",
                "color": "#818CF8"
            })
        else:
            insights.append({
                "id": "7",
                "type": "health",
                "title": "Good Sleep Pattern",
                "description": f"You're averaging {avg_sleep:.1f} hours of sleep. This is within the recommended range.",
                "icon": "✅",
                "color": "#66BB6A"
            })
    
    # Insight 4: Hydration
    water_logs = [log for log in daily_logs if log.water_intake]
    if water_logs:
        avg_water = sum(log.water_intake for log in water_logs) / len(water_logs)
        if avg_water < 1500:
            insights.append({
                "id": "8",
                "type": "tip",
                "title": "Low Hydration",
                "description": f"You're averaging {avg_water:.0f}ml of water daily. Consider increasing to 2000ml for optimal hydration.",
                "icon": "💧",
                "color": "#42A5F5"
            })
        else:
            insights.append({
                "id": "9",
                "type": "tip",
                "title": "Good Hydration",
                "description": f"You're averaging {avg_water:.0f}ml of water daily. Keep up the great work!",
                "icon": "💧",
                "color": "#66BB6A"
            })
    
    # Insight 5: Predicted next period
    if periods:
        last_period = periods[0]
        if last_period.end_date:
            next_period = last_period.end_date + timedelta(days=current_user.cycle_length)
            days_until = (next_period - datetime.now().date()).days
            if days_until <= 7:
                insights.append({
                    "id": "10",
                    "type": "prediction",
                    "title": "Period Approaching",
                    "description": f"Your next period is predicted in {days_until} days. You may want to prepare for PMS symptoms.",
                    "icon": "🩸",
                    "color": "#F06292"
                })
    
    # Insight 6: General tip if no data
    if not insights:
        insights.append({
            "id": "11",
            "type": "tip",
            "title": "Start Tracking",
            "description": "Log your periods, symptoms, and daily habits to get personalized insights. The more you track, the better the predictions!",
            "icon": "📝",
            "color": "#CDB4DB"
        })
    
    return insights