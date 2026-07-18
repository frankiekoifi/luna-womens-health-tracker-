from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from datetime import datetime, timedelta
from app.database import get_db
from app.models.user import User
from app.models.period_log import PeriodLog
from app.models.daily_log import DailyLog
from app.models.weight_log import WeightLog
from app.schemas.statistics import StatisticsResponse, CycleStats, MoodHistory, SymptomFrequency
from app.auth.dependencies import get_current_user
from sqlalchemy import func, extract

router = APIRouter(prefix="/statistics", tags=["Statistics"])

@router.get("/", response_model=StatisticsResponse)
def get_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Get period logs
    periods = db.query(PeriodLog).filter(
        PeriodLog.user_id == current_user.id
    ).all()

    # Calculate cycle stats
    cycle_lengths = []
    for log in periods:
        if log.end_date:
            days = (log.end_date - log.start_date).days + 1
            cycle_lengths.append(days)

    avg_cycle = round(sum(cycle_lengths) / len(cycle_lengths), 1) if cycle_lengths else 28
    avg_period = round(sum(cycle_lengths) / len(cycle_lengths), 1) if cycle_lengths else 5
    longest = max(cycle_lengths) if cycle_lengths else 30
    shortest = min(cycle_lengths) if cycle_lengths else 25

    # Get cycle history (last 6 months)
    six_months_ago = datetime.now() - timedelta(days=180)
    cycle_history = db.query(
        func.date_trunc('month', PeriodLog.start_date).label('month'),
        func.avg(func.date_part('day', PeriodLog.end_date - PeriodLog.start_date) + 1).label('length')
    ).filter(
        PeriodLog.user_id == current_user.id,
        PeriodLog.start_date >= six_months_ago,
        PeriodLog.end_date.isnot(None)
    ).group_by('month').order_by('month').all()

    cycle_history_data = [
        CycleStats(
            month=month.strftime('%b'),
            length=int(length)
        ) for month, length in cycle_history
    ]

    # Get daily logs for mood and symptom frequency
    daily_logs = db.query(DailyLog).filter(
        DailyLog.user_id == current_user.id
    ).all()

    # Symptom frequency
    symptom_counts = {}
    for log in daily_logs:
        if log.symptoms:
            for symptom in log.symptoms:
                symptom_counts[symptom] = symptom_counts.get(symptom, 0) + 1

    symptom_freq = [
        SymptomFrequency(symptom=sym, count=count)
        for sym, count in sorted(symptom_counts.items(), key=lambda x: x[1], reverse=True)[:6]
    ]

    # Mood history (last 7 days)
    seven_days_ago = datetime.now() - timedelta(days=7)
    mood_logs = db.query(DailyLog).filter(
        DailyLog.user_id == current_user.id,
        DailyLog.log_date >= seven_days_ago,
        DailyLog.mood.isnot(None)
    ).order_by(DailyLog.log_date).all()

    mood_map = {
        'happy': 5, 'excited': 6, 'romantic': 5, 'energetic': 6,
        'neutral': 4, 'tired': 3, 'lazy': 2, 'sad': 2,
        'crying': 1, 'angry': 1, 'anxious': 2, 'stressed': 2,
        'lonely': 2
    }
    mood_history_data = [
        MoodHistory(
            date=log.log_date.strftime('%a'),
            score=mood_map.get(log.mood, 3)
        ) for log in mood_logs
    ]

    # Sleep history (last 14 days)
    fourteen_days_ago = datetime.now() - timedelta(days=14)
    sleep_logs = db.query(DailyLog).filter(
        DailyLog.user_id == current_user.id,
        DailyLog.log_date >= fourteen_days_ago,
        DailyLog.sleep_hours.isnot(None)
    ).order_by(DailyLog.log_date).all()

    sleep_history = [
        {
            'date': log.log_date.strftime('%b %d'),
            'hours': float(log.sleep_hours) if log.sleep_hours else 0
        } for log in sleep_logs
    ]

    # Water history (last 14 days)
    water_logs = db.query(DailyLog).filter(
        DailyLog.user_id == current_user.id,
        DailyLog.log_date >= fourteen_days_ago,
        DailyLog.water_intake.isnot(None)
    ).order_by(DailyLog.log_date).all()

    water_history = [
        {
            'date': log.log_date.strftime('%b %d'),
            'intake': log.water_intake or 0,
            'goal': log.water_goal or 2000
        } for log in water_logs
    ]

    # Weight history (last 14 days)
    weight_logs = db.query(WeightLog).filter(
        WeightLog.user_id == current_user.id,
        WeightLog.log_date >= fourteen_days_ago
    ).order_by(WeightLog.log_date).all()

    weight_history = [
        {
            'date': log.log_date.strftime('%b %d'),
            'weight': log.weight
        } for log in weight_logs
    ]

    return StatisticsResponse(
        average_cycle_length=avg_cycle,
        average_period_length=avg_period,
        longest_cycle=longest,
        shortest_cycle=shortest,
        total_cycles_tracked=len(cycle_lengths),
        cycle_history=cycle_history_data,
        mood_history=mood_history_data,
        symptom_frequency=symptom_freq,
        sleep_history=sleep_history,
        water_history=water_history,
        weight_history=weight_history
    )