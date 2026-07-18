import React from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import {
  Droplets,
  Moon,
  Pill,
  ChevronRight,
  Zap,
  Heart,
  Activity,
  Thermometer,
  Plus,
  TrendingUp,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { CircularProgress } from "../../components/ui/CircularProgress";
import {
  getPhaseInfo,
  getMoodInfo,
  getSymptomInfo,
} from "../../utils/healthHelpers";

const stagger = {
  animate: { transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

export const HomePage: React.FC = () => {
  const { user, cycleData, todayLog, medications, navigate } = useApp();
  const today = new Date();
  const phaseInfo = cycleData ? getPhaseInfo(cycleData.currentPhase) : null;
  const moodInfo = todayLog?.mood ? getMoodInfo(todayLog.mood) : null;

  const greeting = () => {
    const hour = today.getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const waterPercent = todayLog
    ? Math.round((todayLog.waterIntake / todayLog.waterGoal) * 100)
    : 0;
  const activeMeds = medications.filter((m) => m.active);

  return (
    <AppLayout>
      <div className="max-w-2xl lg:max-w-none mx-auto px-4 py-4 space-y-5">
        {/* Welcome Header */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          animate="animate"
          className="flex items-center justify-between"
        >
          <div>
            <h2 className="text-sm font-medium text-[#A89AB8]">
              {greeting()},
            </h2>
            <h1 className="text-2xl font-bold text-[#2D1B35] dark:text-white">
              {user?.name || "Sofia"} 🌸
            </h1>
            <p className="text-xs text-[#A89AB8] mt-0.5">
              {format(today, "EEEE, MMMM d")}
            </p>
          </div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            onClick={() => navigate("profile")}
            className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F06292] to-[#CDB4DB] flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-pink-200/50 cursor-pointer"
          >
            {user?.name?.[0] || "S"}
          </motion.div>
        </motion.div>

        {/* Main Cycle Card */}
        {cycleData && phaseInfo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-[24px] overflow-hidden relative"
            style={{
              background: `linear-gradient(135deg, ${phaseInfo.color}22 0%, ${phaseInfo.color}08 100%)`,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 to-white/20 dark:from-black/20 dark:to-black/40" />
            <div className="relative p-5 border border-white/50 dark:border-pink-900/20 rounded-[24px]">
              {/* Phase Badge */}
              <div className="flex items-center justify-between mb-4">
                <span
                  className="px-3 py-1 rounded-full text-xs font-bold"
                  style={{
                    background: `${phaseInfo.color}20`,
                    color: phaseInfo.color,
                  }}
                >
                  {phaseInfo.emoji} {phaseInfo.label}
                </span>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate("log")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 dark:bg-black/30 text-[#F06292] text-xs font-semibold shadow-sm"
                >
                  <Plus className="w-3 h-3" />
                  Log Period
                </motion.button>
              </div>

              <div className="flex items-center gap-6">
                {/* Circular Progress */}
                <CircularProgress
                  value={cycleData.currentDay}
                  max={cycleData.cycleLength}
                  size={120}
                  strokeWidth={10}
                  color={phaseInfo.color}
                  trackColor={`${phaseInfo.color}20`}
                  label="day"
                  sublabel="of cycle"
                />

                {/* Stats Grid */}
                <div className="flex-1 grid grid-cols-2 gap-3">
                  <StatPill
                    label="Next Period"
                    value={
                      cycleData.daysUntilPeriod > 0
                        ? `${cycleData.daysUntilPeriod}d`
                        : "Today"
                    }
                    color="#F06292"
                    emoji="🩸"
                  />
                  <StatPill
                    label="Ovulation"
                    value={
                      cycleData.daysUntilOvulation > 0
                        ? `${cycleData.daysUntilOvulation}d`
                        : "Today"
                    }
                    color="#42A5F5"
                    emoji="🌕"
                  />
                  <StatPill
                    label="Fertile"
                    value={`Day ${format(new Date(cycleData.fertileWindowStart), "d")}-${format(new Date(cycleData.fertileWindowEnd), "d")}`}
                    color="#66BB6A"
                    emoji="🌱"
                  />
                  <StatPill
                    label="Cycle Day"
                    value={`Day ${cycleData.currentDay}`}
                    color="#CDB4DB"
                    emoji="📅"
                  />
                </div>
              </div>

              {/* Phase tip */}
              <div className="mt-4 p-3 rounded-2xl bg-white/50 dark:bg-black/20">
                <p className="text-xs text-[#6B5B7A] dark:text-[#C9B4D8] leading-relaxed">
                  💡 {phaseInfo.description}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Quick Stats Row */}
        <motion.div
          variants={stagger}
          initial="initial"
          animate="animate"
          className="grid grid-cols-2 gap-3"
        >
          {/* Mood Card */}
          <motion.div variants={fadeUp}>
            <Card
              onClick={() => navigate("mood")}
              className="relative overflow-hidden"
              delay={0.15}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#A89AB8]">
                  Today's Mood
                </span>
                <ChevronRight className="w-3 h-3 text-[#A89AB8]" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-3xl">{moodInfo?.emoji || "😐"}</span>
                <div>
                  <p className="font-bold text-[#2D1B35] dark:text-white text-sm">
                    {moodInfo?.label || "Log mood"}
                  </p>
                  <p className="text-xs text-[#A89AB8]">
                    {todayLog?.mood ? "Feeling good" : "Tap to log"}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Water Card */}
          <motion.div variants={fadeUp}>
            <Card onClick={() => navigate("water")} delay={0.2}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#A89AB8]">
                  Water
                </span>
                <Droplets className="w-3 h-3 text-blue-400" />
              </div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold text-[#2D1B35] dark:text-white">
                  {todayLog ? Math.round(todayLog.waterIntake / 100) / 10 : 0}L
                </span>
                <span className="text-xs text-[#A89AB8] mb-0.5">
                  / {todayLog ? todayLog.waterGoal / 1000 : 2}L
                </span>
              </div>
              <div className="mt-2 h-2 bg-blue-100 dark:bg-blue-900/30 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${waterPercent}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="h-full bg-gradient-to-r from-blue-400 to-blue-500 rounded-full"
                />
              </div>
              <p className="text-xs text-[#A89AB8] mt-1">
                {waterPercent}% of goal
              </p>
            </Card>
          </motion.div>

          {/* Sleep Card */}
          <motion.div variants={fadeUp}>
            <Card onClick={() => navigate("sleep")} delay={0.25}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#A89AB8]">
                  Sleep
                </span>
                <Moon className="w-3 h-3 text-indigo-400" />
              </div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold text-[#2D1B35] dark:text-white">
                  {todayLog?.sleepHours || "--"}
                </span>
                <span className="text-xs text-[#A89AB8] mb-0.5">hrs</span>
              </div>
              <div className="flex gap-1 mt-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-1.5 flex-1 rounded-full"
                    style={{
                      background:
                        i <= (todayLog?.sleepQuality || 0)
                          ? "linear-gradient(to right, #818CF8, #6366F1)"
                          : "#E8E0F0",
                    }}
                  />
                ))}
              </div>
              <p className="text-xs text-[#A89AB8] mt-1">
                Quality: {todayLog?.sleepQuality || 0}/5
              </p>
            </Card>
          </motion.div>

          {/* Temperature Card */}
          <motion.div variants={fadeUp}>
            <Card onClick={() => navigate("temperature")} delay={0.3}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#A89AB8]">
                  Temperature
                </span>
                <Thermometer className="w-3 h-3 text-orange-400" />
              </div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold text-[#2D1B35] dark:text-white">
                  {todayLog?.temperature || "--"}
                </span>
                <span className="text-xs text-[#A89AB8] mb-0.5">°C</span>
              </div>
              <p className="text-xs text-[#A89AB8] mt-2">
                {todayLog?.temperature
                  ? todayLog.temperature > 37.2
                    ? "🔥 Slightly elevated"
                    : "✅ Normal range"
                  : "Log temperature"}
              </p>
            </Card>
          </motion.div>
        </motion.div>

        {/* Symptoms Section */}
        {todayLog && todayLog.symptoms.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <Card>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-[#2D1B35] dark:text-white text-sm">
                  Today's Symptoms
                </h3>
                <button
                  onClick={() => navigate("symptoms")}
                  className="text-xs text-[#F06292] font-semibold"
                >
                  Manage →
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {todayLog.symptoms.map((symptom) => {
                  const info = getSymptomInfo(symptom);
                  return (
                    <motion.span
                      key={symptom}
                      whileHover={{ scale: 1.05 }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                      style={{
                        background: `${info.color}15`,
                        color: info.color,
                      }}
                    >
                      {info.emoji} {info.label}
                    </motion.span>
                  );
                })}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Medications - Now using real data from context */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-[#2D1B35] dark:text-white text-sm flex items-center gap-2">
                <Pill className="w-4 h-4 text-[#CDB4DB]" />
                Medications
              </h3>
              <button
                onClick={() => navigate("medication")}
                className="text-xs text-[#F06292] font-semibold"
              >
                View all →
              </button>
            </div>
            <div className="space-y-2">
              {activeMeds.length === 0 ? (
                <p className="text-sm text-[#A89AB8] text-center py-3">
                  No active medications
                </p>
              ) : (
                activeMeds.slice(0, 3).map((med) => (
                  <div
                    key={med.id}
                    className="flex items-center gap-3 p-2 rounded-xl bg-pink-50/50 dark:bg-pink-950/20"
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-green-100">
                      <Pill className="w-4 h-4 text-green-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[#2D1B35] dark:text-white">
                        {med.name}
                      </p>
                      <p className="text-xs text-[#A89AB8]">
                        {med.dosage} · {med.frequency.replace("_", " ")}
                      </p>
                    </div>
                    <span className="text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-600">
                      ✓ Active
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </motion.div>

        {/* Phase Tips */}
        {phaseInfo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <Card gradient>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-[#2D1B35] dark:text-white text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#F06292]" />
                  Phase Tips
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {phaseInfo.tips.map((tip, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + i * 0.08 }}
                    className="flex items-center gap-2 p-2 rounded-xl bg-white/70 dark:bg-black/20"
                  >
                    <span className="text-lg">
                      {i === 0 ? "💆" : i === 1 ? "🏃" : i === 2 ? "🥗" : "💧"}
                    </span>
                    <span className="text-xs font-medium text-[#6B5B7A] dark:text-[#C9B4D8]">
                      {tip}
                    </span>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-5 gap-2"
        >
          {[
            {
              label: "Symptoms",
              icon: Activity,
              page: "symptoms" as const,
              color: "#F06292",
            },
            {
              label: "Journal",
              icon: Heart,
              page: "journal" as const,
              color: "#CDB4DB",
            },
            {
              label: "For Her ❤️",
              icon: Heart,
              page: "forher" as const,
              color: "#E91E8C",
            },
            {
              label: "Insights",
              icon: Zap,
              page: "insights" as const,
              color: "#FFA726",
            },
            {
              label: "Stats",
              icon: TrendingUp,
              page: "statistics" as const,
              color: "#66BB6A",
            },
          ].map(({ label, icon: Icon, page, color }) => (
            <motion.button
              key={page}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(page)}
              className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white dark:bg-[#241529] shadow-sm border border-pink-50 dark:border-pink-900/20 hover:shadow-md transition-shadow"
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: `${color}15` }}
              >
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
              <span className="text-[10px] font-semibold text-[#6B5B7A] dark:text-[#C9B4D8]">
                {label}
              </span>
            </motion.button>
          ))}
        </motion.div>

        {/* For Her ❤️ Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          onClick={() => navigate("forher")}
          className="relative rounded-3xl overflow-hidden cursor-pointer group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-rose-400 via-pink-500 to-purple-500" />
          <div className="absolute inset-0 opacity-30">
            {["💕", "🌸", "✨", "💫", "🌺"].map((em, i) => (
              <motion.span
                key={i}
                animate={{ y: [0, -10, 0], opacity: [0.4, 0.8, 0.4] }}
                transition={{
                  duration: 2 + i * 0.3,
                  repeat: Infinity,
                  delay: i * 0.5,
                }}
                className="absolute text-xl"
                style={{
                  left: `${15 + i * 18}%`,
                  top: `${10 + (i % 2) * 50}%`,
                }}
              >
                {em}
              </motion.span>
            ))}
          </div>
          <div className="relative p-5 text-white flex items-center gap-4">
            <motion.div
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-4xl shrink-0"
            >
              ❤️
            </motion.div>
            <div className="flex-1">
              <p className="font-bold text-lg">For Her ❤️</p>
              <p className="text-white/80 text-xs leading-relaxed">
                Love notes, surprise messages, comfort kit & shared memories
              </p>
            </div>
            <motion.div
              whileHover={{ x: 3 }}
              className="text-white/80 font-bold text-lg"
            >
              →
            </motion.div>
          </div>
        </motion.div>

        {/* Bottom spacer */}
        <div className="h-4" />
      </div>
    </AppLayout>
  );
};

const StatPill: React.FC<{
  label: string;
  value: string;
  color: string;
  emoji: string;
}> = ({ label, value, color, emoji }) => (
  <div
    className="rounded-2xl p-2.5 flex flex-col gap-0.5"
    style={{ background: `${color}12` }}
  >
    <span className="text-[10px] text-[#A89AB8] font-medium">
      {emoji} {label}
    </span>
    <span className="text-sm font-bold" style={{ color }}>
      {value}
    </span>
  </div>
);

export default HomePage;
