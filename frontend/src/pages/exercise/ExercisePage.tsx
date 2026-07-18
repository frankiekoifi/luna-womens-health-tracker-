import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Check, Clock, Flame, Plus, X } from "lucide-react";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { useApp } from "../../context/AppContext";
import { dailyLogsApi } from "../../repositories/apiRepository";
import type { ExerciseType, ExerciseLog } from "../../types";

const exerciseOptions: {
  type: ExerciseType;
  label: string;
  emoji: string;
  color: string;
  caloriesPerMin: number;
}[] = [
  {
    type: "walking",
    label: "Walking",
    emoji: "🚶",
    color: "#66BB6A",
    caloriesPerMin: 4,
  },
  {
    type: "yoga",
    label: "Yoga",
    emoji: "🧘",
    color: "#CDB4DB",
    caloriesPerMin: 3,
  },
  {
    type: "running",
    label: "Running",
    emoji: "🏃",
    color: "#F06292",
    caloriesPerMin: 10,
  },
  {
    type: "cycling",
    label: "Cycling",
    emoji: "🚴",
    color: "#42A5F5",
    caloriesPerMin: 8,
  },
  {
    type: "swimming",
    label: "Swimming",
    emoji: "🏊",
    color: "#00BCD4",
    caloriesPerMin: 9,
  },
  {
    type: "gym",
    label: "Gym",
    emoji: "💪",
    color: "#FF7043",
    caloriesPerMin: 7,
  },
  {
    type: "pilates",
    label: "Pilates",
    emoji: "🤸",
    color: "#AB47BC",
    caloriesPerMin: 5,
  },
  {
    type: "dance",
    label: "Dance",
    emoji: "💃",
    color: "#EC407A",
    caloriesPerMin: 6,
  },
];

export const ExercisePage: React.FC = () => {
  const { todayLog, updateTodayLog, user } = useApp();
  const [selected, setSelected] = useState<ExerciseType | null>(null);
  const [duration, setDuration] = useState(30);
  const [logs, setLogs] = useState<ExerciseLog[]>([]);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (todayLog?.exercises) {
      setLogs(todayLog.exercises);
    } else {
      setLogs([]);
    }
  }, [todayLog]);

  const selectedEx = exerciseOptions.find((e) => e.type === selected);
  const calories = selectedEx ? selectedEx.caloriesPerMin * duration : 0;

  const addWorkout = async () => {
    if (!selected || !user) return;
    setSaving(true);

    const newExercise: ExerciseLog = {
      id: `ex_${Date.now()}`,
      type: selected,
      duration: duration,
      calories: calories,
    };

    const updatedLogs = [...logs, newExercise];
    setLogs(updatedLogs);

    try {
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          exercises: updatedLogs,
        });
      } else {
        await dailyLogsApi.create({
          log_date: new Date().toISOString().split("T")[0],
          exercises: updatedLogs,
          user_id: user.id,
        });
      }
      updateTodayLog({ exercises: updatedLogs });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error("Failed to save exercise:", error);
    } finally {
      setSaving(false);
    }

    setSelected(null);
    setDuration(30);
  };

  const removeWorkout = async (id: string) => {
    const updatedLogs = logs.filter((l) => l.id !== id);
    setLogs(updatedLogs);

    try {
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          exercises: updatedLogs,
        });
      }
      updateTodayLog({ exercises: updatedLogs });
    } catch (error) {
      console.error("Failed to remove exercise:", error);
    }
  };

  const totalCalories = logs.reduce((sum, l) => sum + (l.calories || 0), 0);
  const totalMins = logs.reduce((sum, l) => sum + l.duration, 0);

  return (
    <AppLayout title="Exercise" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              label: "Workouts",
              value: logs.length.toString(),
              emoji: "🏆",
              color: "#F06292",
            },
            {
              label: "Minutes",
              value: totalMins.toString(),
              emoji: "⏱️",
              color: "#42A5F5",
            },
            {
              label: "Calories",
              value: totalCalories.toString(),
              emoji: "🔥",
              color: "#FFA726",
            },
          ].map(({ label, value, emoji, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card padding="sm" className="text-center">
                <span className="text-xl">{emoji}</span>
                <p className="text-xl font-bold mt-1" style={{ color }}>
                  {value}
                </p>
                <p className="text-[10px] text-[#A89AB8]">{label}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#F06292]" />
            Choose Activity
          </h3>
          <div className="grid grid-cols-4 gap-3">
            {exerciseOptions.map((ex, i) => (
              <motion.button
                key={ex.type}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                onClick={() =>
                  setSelected(ex.type === selected ? null : ex.type)
                }
                className="flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all"
                style={{
                  borderColor: selected === ex.type ? ex.color : "transparent",
                  background:
                    selected === ex.type ? `${ex.color}18` : "rgba(0,0,0,0.03)",
                }}
              >
                <span className="text-2xl">{ex.emoji}</span>
                <span
                  className="text-[10px] font-semibold text-center"
                  style={{ color: selected === ex.type ? ex.color : "#A89AB8" }}
                >
                  {ex.label}
                </span>
              </motion.button>
            ))}
          </div>
        </Card>

        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -10, height: 0 }}
            >
              <Card
                className="border-2"
                style={{ borderColor: selectedEx?.color } as any}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-[#2D1B35] dark:text-white flex items-center gap-2">
                    <span className="text-2xl">{selectedEx?.emoji}</span>
                    {selectedEx?.label}
                  </h3>
                  <button
                    onClick={() => setSelected(null)}
                    className="text-[#A89AB8]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-xs font-semibold text-[#A89AB8] flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Duration
                      </label>
                      <span
                        className="text-xs font-bold"
                        style={{ color: selectedEx?.color }}
                      >
                        {duration} min
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={180}
                      step={5}
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      className="w-full"
                      style={{ accentColor: selectedEx?.color }}
                    />
                    <div className="flex justify-between text-[10px] text-[#A89AB8] mt-1">
                      <span>5 min</span>
                      <span>60 min</span>
                      <span>3 hours</span>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-3 p-3 rounded-2xl"
                    style={{ background: `${selectedEx?.color}10` }}
                  >
                    <Flame
                      className="w-5 h-5"
                      style={{ color: selectedEx?.color }}
                    />
                    <div>
                      <p className="text-xs text-[#A89AB8]">
                        Estimated calories burned
                      </p>
                      <p
                        className="text-lg font-bold"
                        style={{ color: selectedEx?.color }}
                      >
                        {calories} kcal
                      </p>
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    {saved ? (
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-green-50 border border-green-200"
                      >
                        <Check className="w-4 h-4 text-green-500" />
                        <span className="font-bold text-green-600 text-sm">
                          Workout logged!
                        </span>
                      </motion.div>
                    ) : (
                      <button
                        onClick={addWorkout}
                        disabled={saving}
                        className="w-full py-3 rounded-2xl text-white font-bold text-sm transition-transform active:scale-95 disabled:opacity-50"
                        style={{
                          background: `linear-gradient(135deg, ${selectedEx?.color}, ${selectedEx?.color}dd)`,
                        }}
                      >
                        <Plus className="w-4 h-4 inline mr-2" />
                        {saving ? "Saving..." : "Log Workout"}
                      </button>
                    )}
                  </AnimatePresence>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {logs.length > 0 && (
          <Card>
            <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3 text-sm">
              Today's Workouts
            </h3>
            <div className="space-y-2">
              {logs.map((log, i) => {
                const ex = exerciseOptions.find((e) => e.type === log.type);
                return (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-3 p-3 rounded-xl"
                    style={{ background: `${ex?.color}10` }}
                  >
                    <span className="text-2xl">{ex?.emoji}</span>
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-[#2D1B35] dark:text-white">
                        {ex?.label}
                      </p>
                      <p className="text-xs text-[#A89AB8]">
                        {log.duration} min · {log.calories || 0} kcal
                      </p>
                    </div>
                    <button
                      onClick={() => removeWorkout(log.id)}
                      className="text-[#A89AB8] hover:text-red-400 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </Card>
        )}

        <Card gradient>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3 text-sm">
            💡 Cycle-Synced Exercise
          </h3>
          <div className="space-y-2">
            {[
              {
                phase: "Menstrual",
                tip: "Gentle yoga, walks. Be kind to yourself.",
                emoji: "🌑",
              },
              {
                phase: "Follicular",
                tip: "Great time to try new workouts & increase intensity.",
                emoji: "🌒",
              },
              {
                phase: "Ovulation",
                tip: "Peak energy! Perfect for HIIT and strength training.",
                emoji: "🌕",
              },
              {
                phase: "Luteal",
                tip: "Focus on Pilates, swimming, and moderate cardio.",
                emoji: "🌖",
              },
            ].map(({ phase, tip, emoji }, i) => (
              <div key={i} className="flex items-start gap-2 text-xs">
                <span>{emoji}</span>
                <span className="font-bold text-[#2D1B35] dark:text-white w-20 shrink-0">
                  {phase}:
                </span>
                <span className="text-[#6B5B7A] dark:text-[#C9B4D8]">
                  {tip}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
};

export default ExercisePage;
