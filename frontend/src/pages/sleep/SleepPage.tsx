import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Moon, Star, Check } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { dailyLogsApi } from "../../repositories/apiRepository";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const qualityLabels = ["", "Terrible", "Poor", "Okay", "Good", "Excellent"];
const qualityColors = [
  "",
  "#EF5350",
  "#FF7043",
  "#FFA726",
  "#66BB6A",
  "#42A5F5",
];

// Generate sleep history from backend or fallback
const generateFallbackSleepHistory = () => {
  const data = [];
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toLocaleDateString("en", { month: "short", day: "numeric" }),
      hours: 6 + Math.random() * 3.5,
    });
  }
  return data;
};

export const SleepPage: React.FC = () => {
  const { todayLog, updateTodayLog, user } = useApp();
  const [hours, setHours] = useState(todayLog?.sleepHours || 7);
  const [quality, setQuality] = useState(todayLog?.sleepQuality || 3);
  const [bedtime, setBedtime] = useState("22:30");
  const [wakeTime, setWakeTime] = useState("06:30");
  const [saved, setSaved] = useState(false);
  const [sleepHistory, setSleepHistory] = useState(
    generateFallbackSleepHistory(),
  );
  const [saving, setSaving] = useState(false);

  // Load sleep history from backend
  useEffect(() => {
    const loadSleepHistory = async () => {
      try {
        const logs = await dailyLogsApi.getAll();
        const history = logs
          .filter((log: any) => log.sleep_hours)
          .slice(0, 14)
          .map((log: any) => ({
            date: new Date(log.log_date).toLocaleDateString("en", {
              month: "short",
              day: "numeric",
            }),
            hours: log.sleep_hours || 0,
          }))
          .reverse();
        if (history.length > 0) {
          setSleepHistory(history);
        }
      } catch (error) {
        console.error("Failed to load sleep history:", error);
      }
    };
    loadSleepHistory();
  }, []);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);

    try {
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          sleep_hours: hours,
          sleep_quality: quality,
        });
      } else {
        await dailyLogsApi.create({
          log_date: new Date().toISOString().split("T")[0],
          sleep_hours: hours,
          sleep_quality: quality,
          user_id: user.id,
        });
      }
      updateTodayLog({ sleepHours: hours, sleepQuality: quality });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error("Failed to save sleep log:", error);
    } finally {
      setSaving(false);
    }
  };

  const getSleepMessage = () => {
    if (hours >= 8) return "✨ Perfect sleep duration!";
    if (hours >= 7) return "👍 Good sleep amount";
    if (hours >= 6) return "😴 A bit low, aim for 7-9h";
    return "🥱 Too little sleep, rest more";
  };

  return (
    <AppLayout title="Sleep Tracker" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        {/* Visual */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-8 text-center relative overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #1a237e, #283593, #3949AB)",
          }}
        >
          <div className="absolute inset-0 opacity-20">
            {Array.from({ length: 20 }).map((_, i) => (
              <Star
                key={i}
                className="absolute text-white fill-white"
                style={{
                  width: Math.random() * 8 + 4,
                  height: Math.random() * 8 + 4,
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  opacity: Math.random(),
                }}
              />
            ))}
          </div>
          <Moon className="w-16 h-16 text-yellow-200 mx-auto mb-3 fill-yellow-200/30" />
          <div className="text-white">
            <div className="text-5xl font-bold mb-1">{hours}h</div>
            <p className="text-indigo-200 text-sm font-medium">
              {getSleepMessage()}
            </p>
            <div className="flex items-center justify-center gap-1 mt-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${i <= quality ? "fill-yellow-300 text-yellow-300" : "text-indigo-400"}`}
                />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Hours Slider */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
            Hours Slept
          </h3>
          <div className="flex items-center gap-4">
            <Moon className="w-5 h-5 text-indigo-400 shrink-0" />
            <input
              type="range"
              min={0}
              max={12}
              step={0.5}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="flex-1"
              style={{ accentColor: "#818CF8" }}
            />
            <span className="font-bold text-[#2D1B35] dark:text-white w-12 text-center">
              {hours}h
            </span>
          </div>
          <div className="flex justify-between text-xs text-[#A89AB8] mt-1 px-6">
            <span>0h</span>
            <span>6h</span>
            <span>12h</span>
          </div>
        </Card>

        {/* Bedtime & Wake Time */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
            Sleep Schedule
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#A89AB8] mb-2">
                🌙 Bedtime
              </label>
              <input
                type="time"
                value={bedtime}
                onChange={(e) => setBedtime(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A89AB8] mb-2">
                ☀️ Wake Up
              </label>
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        </Card>

        {/* Quality Rating */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
            Sleep Quality
          </h3>
          <div className="flex justify-between gap-2">
            {[1, 2, 3, 4, 5].map((q) => (
              <motion.button
                key={q}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setQuality(q)}
                className="flex-1 flex flex-col items-center gap-2 p-3 rounded-2xl transition-all"
                style={{
                  background:
                    quality >= q ? `${qualityColors[q]}20` : "rgba(0,0,0,0.03)",
                  border: `2px solid ${quality === q ? qualityColors[q] : "transparent"}`,
                }}
              >
                <Star
                  className="w-6 h-6"
                  style={{
                    fill: quality >= q ? qualityColors[q] : "none",
                    color: quality >= q ? qualityColors[q] : "#E8E0F0",
                  }}
                />
                <span
                  className="text-[9px] font-bold"
                  style={{ color: quality >= q ? qualityColors[q] : "#A89AB8" }}
                >
                  {qualityLabels[q]}
                </span>
              </motion.button>
            ))}
          </div>
        </Card>

        {/* 2-Week Chart */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-1 text-sm">
            Sleep History
          </h3>
          <p className="text-xs text-[#A89AB8] mb-4">Last 14 days</p>
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={sleepHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#A89AB8" }} />
              <YAxis
                tick={{ fontSize: 10, fill: "#A89AB8" }}
                domain={[4, 10]}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "none",
                  background: "white",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                }}
                formatter={(v: any) => [`${Number(v).toFixed(1)}h`, "Sleep"]}
              />
              <defs>
                <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818CF8" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#818CF8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="hours"
                stroke="#818CF8"
                strokeWidth={2}
                fill="url(#sleepGrad)"
                dot={{ fill: "#818CF8", r: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Save */}
        {saved ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-green-50 dark:bg-green-950/30 border border-green-200"
          >
            <Check className="w-5 h-5 text-green-500" />
            <span className="font-bold text-green-600">Sleep logged!</span>
          </motion.div>
        ) : (
          <Button onClick={handleSave} fullWidth size="lg" disabled={saving}>
            <Moon className="w-4 h-4" />
            {saving ? "Saving..." : "Save Sleep Log"}
          </Button>
        )}
      </div>
    </AppLayout>
  );
};

export default SleepPage;
