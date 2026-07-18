import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, Calendar, Info, Bell } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { dailyLogsApi } from "../../repositories/apiRepository";
import { format, parseISO, addDays } from "date-fns";
import { CircularProgress } from "../../components/ui/CircularProgress";
import type { MucusType } from "../../types";

export const TTCPage: React.FC = () => {
  const { cycleData, user, todayLog, updateTodayLog } = useApp();
  const [intercourseLog, setIntercourseLog] = useState<string[]>([]);
  const [showTestReminder, setShowTestReminder] = useState(false);
  const [mucus, setMucus] = useState<MucusType | "">("");
  const [loading, setLoading] = useState(true);

  const today = format(new Date(), "yyyy-MM-dd");

  // Load TTC data from today's log
  useEffect(() => {
    if (todayLog) {
      setIntercourseLog(todayLog.intercourseDates || []);
      setMucus(todayLog.cervicalMucus || "");
      setShowTestReminder(todayLog.testReminder || false);
    }
    setLoading(false);
  }, [todayLog]);

  const toggleIntercourse = async () => {
    const updated = intercourseLog.includes(today)
      ? intercourseLog.filter((d) => d !== today)
      : [...intercourseLog, today];
    setIntercourseLog(updated);

    try {
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          intercourseDates: updated,
        });
      } else if (user) {
        await dailyLogsApi.create({
          log_date: today,
          intercourseDates: updated,
          user_id: user.id,
        });
      }
      updateTodayLog({ intercourseDates: updated });
    } catch (error) {
      console.error("Failed to save intercourse log:", error);
    }
  };

  const updateMucus = async (value: MucusType) => {
    setMucus(value);

    try {
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          cervicalMucus: value,
        });
      } else if (user) {
        await dailyLogsApi.create({
          log_date: today,
          cervicalMucus: value,
          user_id: user.id,
        });
      }
      updateTodayLog({ cervicalMucus: value });
    } catch (error) {
      console.error("Failed to save mucus:", error);
    }
  };

  const toggleTestReminder = async () => {
    const updated = !showTestReminder;
    setShowTestReminder(updated);

    try {
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          testReminder: updated,
        });
      } else if (user) {
        await dailyLogsApi.create({
          log_date: today,
          testReminder: updated,
          user_id: user.id,
        });
      }
      updateTodayLog({ testReminder: updated });
    } catch (error) {
      console.error("Failed to save test reminder:", error);
    }
  };

  const fertilityScore = cycleData
    ? cycleData.currentDay >= 10 && cycleData.currentDay <= 17
      ? 90
      : cycleData.currentDay >= 8 && cycleData.currentDay <= 19
        ? 60
        : 20
    : 0;

  const mucusTypes: {
    value: MucusType;
    label: string;
    desc: string;
    color: string;
    emoji: string;
  }[] = [
    {
      value: "dry",
      label: "Dry",
      desc: "Low fertility",
      color: "#90A4AE",
      emoji: "🏜️",
    },
    {
      value: "sticky",
      label: "Sticky",
      desc: "Low fertility",
      color: "#8D6E63",
      emoji: "🍯",
    },
    {
      value: "creamy",
      label: "Creamy",
      desc: "Moderate",
      color: "#FFF176",
      emoji: "🥛",
    },
    {
      value: "watery",
      label: "Watery",
      desc: "High fertility",
      color: "#42A5F5",
      emoji: "💦",
    },
    {
      value: "egg_white",
      label: "Egg White",
      desc: "Peak fertility!",
      color: "#F06292",
      emoji: "🥚",
    },
  ];

  if (loading) {
    return (
      <AppLayout title="Trying to Conceive" showBack>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-4xl mb-4">🍀</div>
            <p className="text-[#A89AB8]">Loading...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Trying to Conceive" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-6 text-center relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, #F3E5F5, #FCE4EC)" }}
        >
          <div className="text-5xl mb-3">🍀</div>
          <h2 className="text-2xl font-bold text-[#880E4F] mb-1">
            Trying to Conceive
          </h2>
          <p className="text-pink-500 text-sm">
            Track your fertility window and optimize your chances
          </p>
        </motion.div>

        {/* Fertility Score */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4 text-center">
            Today's Fertility
          </h3>
          <div className="flex justify-center">
            <CircularProgress
              value={fertilityScore}
              max={100}
              size={150}
              strokeWidth={12}
              color={
                fertilityScore > 70
                  ? "#66BB6A"
                  : fertilityScore > 40
                    ? "#FFA726"
                    : "#90A4AE"
              }
              label="%"
              sublabel="fertile"
            />
          </div>
          <div className="mt-4 text-center">
            <p
              className="font-bold text-lg"
              style={{
                color:
                  fertilityScore > 70
                    ? "#66BB6A"
                    : fertilityScore > 40
                      ? "#FFA726"
                      : "#90A4AE",
              }}
            >
              {fertilityScore > 70
                ? "🌟 Peak Fertility Window!"
                : fertilityScore > 40
                  ? "💛 Moderate Fertility"
                  : "💙 Low Fertility"}
            </p>
            <p className="text-xs text-[#A89AB8] mt-1">
              Based on your cycle day {cycleData?.currentDay || 14}
            </p>
          </div>
        </Card>

        {/* Fertile Window */}
        {cycleData && (
          <Card>
            <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#66BB6A]" />
              Fertile Window
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-green-50 dark:bg-green-950/20 text-center">
                <p className="text-xs text-[#A89AB8] mb-1">Window Opens</p>
                <p className="font-bold text-green-500">
                  {format(parseISO(cycleData.fertileWindowStart), "MMM d")}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/20 text-center">
                <p className="text-xs text-[#A89AB8] mb-1">Ovulation Day</p>
                <p className="font-bold text-blue-500">
                  {format(parseISO(cycleData.ovulationDate), "MMM d")}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/20 text-center">
                <p className="text-xs text-[#A89AB8] mb-1">Window Closes</p>
                <p className="font-bold text-purple-500">
                  {format(parseISO(cycleData.fertileWindowEnd), "MMM d")}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-pink-50 dark:bg-pink-950/20 text-center">
                <p className="text-xs text-[#A89AB8] mb-1">Days Until OV</p>
                <p className="font-bold text-[#F06292]">
                  {cycleData.daysUntilOvulation > 0
                    ? `${cycleData.daysUntilOvulation} days`
                    : "Today!"}
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Intercourse Log */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3 flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#F06292]" />
            Intercourse Log
          </h3>
          <p className="text-xs text-[#A89AB8] mb-3">
            Log intimacy to track optimal timing
          </p>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={toggleIntercourse}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl border-2 transition-all"
            style={{
              borderColor: intercourseLog.includes(today)
                ? "#F06292"
                : "rgba(240,98,146,0.3)",
              background: intercourseLog.includes(today)
                ? "rgba(240,98,146,0.1)"
                : "transparent",
            }}
          >
            <Heart
              className="w-5 h-5"
              style={{
                color: "#F06292",
                fill: intercourseLog.includes(today) ? "#F06292" : "none",
              }}
            />
            <span className="font-bold text-[#F06292]">
              {intercourseLog.includes(today)
                ? "✓ Logged for today"
                : "Log for today"}
            </span>
          </motion.button>
          <p className="text-xs text-[#A89AB8] text-center mt-2">
            {intercourseLog.length} day{intercourseLog.length !== 1 ? "s" : ""}{" "}
            logged this cycle
          </p>
        </Card>

        {/* Cervical Mucus */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
            Cervical Mucus
          </h3>
          <p className="text-xs text-[#A89AB8] mb-3">
            Cervical mucus is a key fertility indicator
          </p>
          <div className="flex gap-2 flex-wrap">
            {mucusTypes.map((m) => (
              <motion.button
                key={m.value}
                whileTap={{ scale: 0.9 }}
                onClick={() => updateMucus(m.value)}
                className="flex flex-col items-center gap-1.5 px-3 py-3 rounded-2xl border-2 flex-1 min-w-[70px] transition-all"
                style={{
                  borderColor: mucus === m.value ? m.color : "transparent",
                  background:
                    mucus === m.value ? `${m.color}15` : "rgba(0,0,0,0.03)",
                }}
              >
                <span className="text-xl">{m.emoji}</span>
                <span
                  className="text-[10px] font-bold"
                  style={{ color: mucus === m.value ? m.color : "#A89AB8" }}
                >
                  {m.label}
                </span>
                <span className="text-[9px]" style={{ color: m.color }}>
                  {m.desc}
                </span>
              </motion.button>
            ))}
          </div>
        </Card>

        {/* Pregnancy Test Reminder */}
        <Card gradient>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-[#2D1B35] dark:text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#F06292]" />
              Pregnancy Test Reminder
            </h3>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={toggleTestReminder}
              className="relative w-11 h-6 rounded-full transition-colors"
              style={{ background: showTestReminder ? "#F06292" : "#E8E0F0" }}
            >
              <motion.div
                animate={{ x: showTestReminder ? 21 : 2 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
              />
            </motion.button>
          </div>
          {cycleData && (
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-[#A89AB8] mt-0.5 shrink-0" />
              <p className="text-xs text-[#6B5B7A] dark:text-[#C9B4D8] leading-relaxed">
                Best time to test:{" "}
                {format(
                  addDays(parseISO(cycleData.nextPeriodDate), 1),
                  "MMMM d",
                )}{" "}
                (1 day after expected period).
                {showTestReminder && " 🔔 Reminder set!"}
              </p>
            </div>
          )}
        </Card>

        {/* Tips */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3 text-sm">
            TTC Tips
          </h3>
          <div className="space-y-2">
            {[
              {
                emoji: "🕐",
                tip: "Have intercourse every 1-2 days during your fertile window",
              },
              { emoji: "🧘", tip: "Reduce stress — it can affect ovulation" },
              {
                emoji: "🥗",
                tip: "Take folic acid 400mcg daily before conception",
              },
              {
                emoji: "🚫",
                tip: "Avoid alcohol, smoking, and excessive caffeine",
              },
              {
                emoji: "💊",
                tip: "Track both ovulation tests and BBT for accuracy",
              },
              { emoji: "🏃", tip: "Moderate exercise supports fertility" },
            ].map(({ emoji, tip }, i) => (
              <div key={i} className="flex items-start gap-2 text-xs">
                <span className="text-base">{emoji}</span>
                <span className="text-[#6B5B7A] dark:text-[#C9B4D8] leading-relaxed">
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

export default TTCPage;
