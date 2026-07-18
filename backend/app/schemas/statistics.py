from pydantic import BaseModel
from typing import List, Dict, Any
from datetime import datetime

class SymptomFrequency(BaseModel):
    symptom: str
    count: int

class CycleStats(BaseModel):
    month: str
    length: int

class MoodHistory(BaseModel):
    date: str
    score: int

class StatisticsResponse(BaseModel):
    average_cycle_length: float
    average_period_length: float
    longest_cycle: int
    shortest_cycle: int
    total_cycles_tracked: int
    cycle_history: List[CycleStats]
    mood_history: List[MoodHistory]
    symptom_frequency: List[SymptomFrequency]
    sleep_history: List[Dict[str, Any]]
    water_history: List[Dict[str, Any]]
    weight_history: List[Dict[str, Any]]