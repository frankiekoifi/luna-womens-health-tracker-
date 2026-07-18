import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isWithinInterval,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  parseISO,
  differenceInDays,
  addDays,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  X,
  Droplets,
  Moon,
  Thermometer,
  Activity,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { getMoodInfo, getSymptomInfo } from "../../utils/healthHelpers";

type DayType = "period" | "fertile" | "ovulation" | "predicted" | "normal";

const getDayType = (date: Date, cycleData: any, periodLogs: any[]): DayType => {
  const dateStr = format(date, "yyyy-MM-dd");

  // 1. Check actual period days (pink) - from your logs
  for (const log of periodLogs) {
    if (log.endDate) {
      if (
        isWithinInterval(date, {
          start: parseISO(log.startDate),
          end: parseISO(log.endDate),
        })
      ) {
        return "period";
      }
    } else if (isSameDay(parseISO(log.startDate), date)) {
      return "period";
    }
  }

  if (!cycleData) return "normal";

  // 2. Ovulation (blue)
  if (dateStr === cycleData.ovulationDate) return "ovulation";

  // 3. Fertile window (green)
  if (
    dateStr >= cycleData.fertileWindowStart &&
    dateStr <= cycleData.fertileWindowEnd
  )
    return "fertile";

  // 4. Predicted period (light pink)
  // Check if date is in the future predicted period window
  const nextPeriodStart = parseISO(cycleData.nextPeriodDate);
  const nextPeriodEnd = new Date(nextPeriodStart);
  nextPeriodEnd.setDate(nextPeriodEnd.getDate() + cycleData.periodLength - 1);

  if (isWithinInterval(date, { start: nextPeriodStart, end: nextPeriodEnd })) {
    return "predicted";
  }

  // 5. Check multiple future predicted periods (for months ahead)
  // If user has logged at least one period, we can predict future ones
  if (periodLogs.length > 0) {
    const lastPeriodStart = parseISO(periodLogs[0].startDate);
    const daysSinceLastPeriod = differenceInDays(date, lastPeriodStart);

    // Check if this date falls on a predicted period for future cycles
    if (daysSinceLastPeriod > 0) {
      // How many cycles ahead?
      const cyclesAhead = Math.floor(
        daysSinceLastPeriod / cycleData.cycleLength,
      );
      const cycleStart = addDays(
        lastPeriodStart,
        cyclesAhead * cycleData.cycleLength,
      );
      const cycleEnd = addDays(cycleStart, cycleData.periodLength - 1);

      if (isWithinInterval(date, { start: cycleStart, end: cycleEnd })) {
        return "predicted";
      }
    }
  }

  return "normal";
};

const dayColors: Record<DayType, string> = {
  period: "#F06292", // Pink - actual period
  fertile: "#66BB6A", // Green - fertile window
  ovulation: "#42A5F5", // Blue - ovulation
  predicted: "#F8BBD0", // Light pink - predicted period
  normal: "transparent",
};

const dayTextColors: Record<DayType, string> = {
  period: "white",
  fertile: "white",
  ovulation: "white",
  predicted: "#E91E8C",
  normal: "",
};

export const CalendarPage: React.FC = () => {
  const { cycleData, periodLogs, getLogForDate, navigate, setSelectedDate } =
    useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const calDays = eachDayOfInterval({ start: calStart, end: calEnd });

  const selectedLog = selectedDay
    ? getLogForDate(format(selectedDay, "yyyy-MM-dd"))
    : null;
  const today = new Date();

  const legend = [
    { color: "#F06292", label: "Period" },
    { color: "#66BB6A", label: "Fertile" },
    { color: "#42A5F5", label: "Ovulation" },
    { color: "#F8BBD0", label: "Predicted", border: true },
  ];

  return (
    <AppLayout title="Calendar">
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {/* Month Navigation */}
        <Card padding="sm">
          <div className="flex items-center justify-between mb-4">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="w-9 h-9 rounded-full bg-pink-50 dark:bg-pink-950/30 flex items-center justify-center text-[#F06292]"
            >
              <ChevronLeft className="w-4 h-4" />
            </motion.button>
            <h2 className="font-bold text-lg text-[#2D1B35] dark:text-white">
              {format(currentMonth, "MMMM yyyy")}
            </h2>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="w-9 h-9 rounded-full bg-pink-50 dark:bg-pink-950/30 flex items-center justify-center text-[#F06292]"
            >
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Week headers */}
          <div className="grid grid-cols-7 mb-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <div
                key={day}
                className="text-center text-[10px] font-bold text-[#A89AB8] py-1"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calDays.map((day, idx) => {
              const dayType = getDayType(day, cycleData, periodLogs);
              const isToday = isSameDay(day, today);
              const isSelected = selectedDay && isSameDay(day, selectedDay);
              const inMonth = isSameMonth(day, currentMonth);
              const log = getLogForDate(format(day, "yyyy-MM-dd"));
              const bgColor = dayColors[dayType];
              const textColor = dayTextColors[dayType];

              return (
                <motion.button
                  key={idx}
                  whileTap={{ scale: 0.85 }}
                  onClick={() => setSelectedDay(isSelected ? null : day)}
                  className="relative flex flex-col items-center justify-center aspect-square rounded-xl transition-all"
                  style={{
                    background: isSelected
                      ? "linear-gradient(135deg, #F06292, #CDB4DB)"
                      : bgColor === "transparent"
                        ? undefined
                        : bgColor,
                    border: isToday
                      ? "2px solid #F06292"
                      : dayType === "predicted"
                        ? "1.5px dashed #F06292"
                        : undefined,
                    opacity: inMonth ? 1 : 0.3,
                  }}
                >
                  <span
                    className="text-xs font-semibold leading-none"
                    style={{
                      color: isSelected
                        ? "white"
                        : textColor ||
                          (isToday
                            ? "#F06292"
                            : inMonth
                              ? undefined
                              : "#A89AB8"),
                    }}
                  >
                    {format(day, "d")}
                  </span>
                  {/* Dots for logged data */}
                  {log && inMonth && (
                    <div className="flex gap-0.5 mt-0.5">
                      {log.mood && (
                        <div className="w-1 h-1 rounded-full bg-yellow-400" />
                      )}
                      {log.symptoms.length > 0 && (
                        <div className="w-1 h-1 rounded-full bg-purple-400" />
                      )}
                      {log.waterIntake > 0 && (
                        <div className="w-1 h-1 rounded-full bg-blue-400" />
                      )}
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-pink-100/50 dark:border-pink-900/20 justify-center">
            {legend.map(({ color, label, border }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{
                    background: color,
                    border: border ? "1.5px dashed #F06292" : undefined,
                  }}
                />
                <span className="text-xs text-[#A89AB8] font-medium">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Selected Day Detail */}
        <AnimatePresence>
          {selectedDay && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            >
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-[#2D1B35] dark:text-white">
                    {format(selectedDay, "EEEE, MMMM d")}
                  </h3>
                  <button
                    onClick={() => setSelectedDay(null)}
                    className="w-7 h-7 rounded-full bg-pink-50 dark:bg-pink-950/30 flex items-center justify-center text-[#A89AB8]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>

                {selectedLog ? (
                  <div className="space-y-3">
                    {selectedLog.mood && (
                      <div className="flex items-center gap-3 p-2 rounded-xl bg-yellow-50 dark:bg-yellow-950/20">
                        <span className="text-2xl">
                          {getMoodInfo(selectedLog.mood).emoji}
                        </span>
                        <div>
                          <p className="text-xs text-[#A89AB8]">Mood</p>
                          <p className="font-semibold text-sm text-[#2D1B35] dark:text-white">
                            {getMoodInfo(selectedLog.mood).label}
                          </p>
                        </div>
                      </div>
                    )}

                    {selectedLog.symptoms.length > 0 && (
                      <div>
                        <p className="text-xs text-[#A89AB8] mb-2 flex items-center gap-1">
                          <Activity className="w-3 h-3" /> Symptoms
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedLog.symptoms.map((s) => {
                            const info = getSymptomInfo(s);
                            return (
                              <span
                                key={s}
                                className="px-2 py-1 rounded-full text-xs font-semibold"
                                style={{
                                  background: `${info.color}15`,
                                  color: info.color,
                                }}
                              >
                                {info.emoji} {info.label}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-2">
                      {selectedLog.waterIntake > 0 && (
                        <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-center">
                          <Droplets className="w-4 h-4 text-blue-400 mx-auto mb-1" />
                          <p className="text-xs font-bold text-blue-500">
                            {selectedLog.waterIntake}ml
                          </p>
                          <p className="text-[10px] text-[#A89AB8]">Water</p>
                        </div>
                      )}
                      {selectedLog.sleepHours && (
                        <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 text-center">
                          <Moon className="w-4 h-4 text-indigo-400 mx-auto mb-1" />
                          <p className="text-xs font-bold text-indigo-500">
                            {selectedLog.sleepHours}h
                          </p>
                          <p className="text-[10px] text-[#A89AB8]">Sleep</p>
                        </div>
                      )}
                      {selectedLog.temperature && (
                        <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-950/20 text-center">
                          <Thermometer className="w-4 h-4 text-orange-400 mx-auto mb-1" />
                          <p className="text-xs font-bold text-orange-500">
                            {selectedLog.temperature}°
                          </p>
                          <p className="text-[10px] text-[#A89AB8]">Temp</p>
                        </div>
                      )}
                    </div>

                    {selectedLog.notes && (
                      <div className="p-3 rounded-xl bg-pink-50/50 dark:bg-pink-950/20">
                        <p className="text-xs text-[#A89AB8] mb-1">Notes</p>
                        <p className="text-sm text-[#6B5B7A] dark:text-[#C9B4D8]">
                          {selectedLog.notes}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <div className="text-4xl mb-3">📝</div>
                    <p className="text-sm text-[#A89AB8]">
                      No data logged for this day
                    </p>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setSelectedDate(format(selectedDay, "yyyy-MM-dd"));
                        navigate("log");
                      }}
                      className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-[#F06292] to-[#E91E8C] text-white text-xs font-bold"
                    >
                      Log this day
                    </motion.button>
                  </div>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cycle Summary Cards */}
        {cycleData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 gap-3"
          >
            <Card padding="sm">
              <p className="text-xs text-[#A89AB8] mb-1">Next Period</p>
              <p className="font-bold text-[#F06292]">
                {format(parseISO(cycleData.nextPeriodDate), "MMM d")}
              </p>
              <p className="text-xs text-[#A89AB8]">
                {cycleData.daysUntilPeriod}d away
              </p>
            </Card>
            <Card padding="sm">
              <p className="text-xs text-[#A89AB8] mb-1">Ovulation</p>
              <p className="font-bold text-blue-500">
                {format(parseISO(cycleData.ovulationDate), "MMM d")}
              </p>
              <p className="text-xs text-[#A89AB8]">
                {cycleData.daysUntilOvulation > 0
                  ? `${cycleData.daysUntilOvulation}d away`
                  : "Today!"}
              </p>
            </Card>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
};

export default CalendarPage;
