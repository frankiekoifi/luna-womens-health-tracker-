import React, { useState } from "react";
import { motion } from "framer-motion";
import { Thermometer, Check, Info } from "lucide-react";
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
  ReferenceLine,
} from "recharts";
import { subDays, format } from "date-fns";

const generateTempHistory = () => {
  const today = new Date();
  return Array.from({ length: 14 }, (_, i) => ({
    date: format(subDays(today, 13 - i), "MMM d"),
    temp: 36.2 + Math.random() * 0.8,
  }));
};

export const TemperaturePage: React.FC = () => {
  const { todayLog, updateTodayLog, user } = useApp();
  const [temp, setTemp] = useState(todayLog?.temperature || 36.6);
  const [time, setTime] = useState("07:00");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const history = generateTempHistory();

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);

    try {
      // Update context
      updateTodayLog({ temperature: temp });

      // Save to backend
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          temperature: temp,
        });
      } else {
        await dailyLogsApi.create({
          log_date: new Date().toISOString().split("T")[0],
          temperature: temp,
          user_id: user.id,
        });
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error("Failed to save temperature:", error);
    } finally {
      setSaving(false);
    }
  };

  const getStatus = () => {
    if (temp >= 37.5) return { label: "Fever", color: "#EF5350", emoji: "🤒" };
    if (temp >= 37.2)
      return { label: "Slightly elevated", color: "#FFA726", emoji: "🌡️" };
    if (temp >= 36.1) return { label: "Normal", color: "#66BB6A", emoji: "✅" };
    return { label: "Low", color: "#42A5F5", emoji: "❄️" };
  };

  const status = getStatus();

  const ovulationInfo =
    temp > 36.7
      ? "Temperature may indicate post-ovulation. BBT rises 0.2–0.5°C after ovulation."
      : "Track daily to identify ovulation patterns through BBT method.";

  return (
    <AppLayout title="Temperature" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-8 text-center"
          style={{
            background: `linear-gradient(135deg, ${status.color}20, ${status.color}05)`,
          }}
        >
          <div className="text-5xl mb-3">{status.emoji}</div>
          <div className="text-5xl font-bold text-[#2D1B35] dark:text-white mb-1">
            {temp}°C
          </div>
          <span
            className="px-4 py-1.5 rounded-full text-sm font-bold"
            style={{ background: `${status.color}20`, color: status.color }}
          >
            {status.label}
          </span>
          <p className="text-xs text-[#A89AB8] mt-3">Measured at {time}</p>
        </motion.div>

        {/* Input */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4 flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-orange-400" />
            Log Temperature
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A89AB8] mb-2">
                Temperature (°C)
              </label>
              <div className="flex items-center gap-3">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() =>
                    setTemp((t) => Math.max(35, Number((t - 0.1).toFixed(1))))
                  }
                  className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-950/30 text-orange-400 font-bold text-lg flex items-center justify-center"
                >
                  −
                </motion.button>
                <input
                  type="number"
                  value={temp}
                  onChange={(e) => setTemp(Number(e.target.value))}
                  step="0.1"
                  min="35"
                  max="42"
                  className="input-field text-center text-xl font-bold flex-1"
                />
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() =>
                    setTemp((t) => Math.min(42, Number((t + 0.1).toFixed(1))))
                  }
                  className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-950/30 text-orange-400 font-bold text-lg flex items-center justify-center"
                >
                  +
                </motion.button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A89AB8] mb-2">
                ⏰ Time Measured
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        </Card>

        {/* BBT Info */}
        <Card gradient>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
              <Info className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <p className="font-bold text-sm text-[#2D1B35] dark:text-white mb-1">
                BBT Tracking
              </p>
              <p className="text-xs text-[#6B5B7A] dark:text-[#C9B4D8] leading-relaxed">
                {ovulationInfo}
              </p>
            </div>
          </div>
        </Card>

        {/* Chart */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-1 text-sm">
            14-Day Temperature
          </h3>
          <p className="text-xs text-[#A89AB8] mb-4">
            Basal Body Temperature chart
          </p>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10, fill: "#A89AB8" }}
                interval={3}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#A89AB8" }}
                domain={[35.8, 37.8]}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "none",
                  background: "white",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                }}
                formatter={(v: any) => [`${Number(v).toFixed(2)}°C`, "Temp"]}
              />
              <defs>
                <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF7043" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#FF7043" stopOpacity={0} />
                </linearGradient>
              </defs>
              <ReferenceLine
                y={36.7}
                stroke="#F06292"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: "Ovulation line",
                  fill: "#F06292",
                  fontSize: 9,
                }}
              />
              <Area
                type="monotone"
                dataKey="temp"
                stroke="#FF7043"
                strokeWidth={2}
                fill="url(#tempGrad)"
                dot={{ fill: "#FF7043", r: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {saved ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-green-50 border border-green-200"
          >
            <Check className="w-5 h-5 text-green-500" />
            <span className="font-bold text-green-600">
              Temperature logged!
            </span>
          </motion.div>
        ) : (
          <Button onClick={handleSave} fullWidth size="lg" disabled={saving}>
            <Thermometer className="w-4 h-4" />
            {saving ? "Saving..." : "Save Temperature"}
          </Button>
        )}
      </div>
    </AppLayout>
  );
};

export default TemperaturePage;
