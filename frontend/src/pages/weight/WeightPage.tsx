import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Weight, Check, TrendingUp, TrendingDown } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { dailyLogsApi } from "../../repositories/apiRepository";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

// Generate fallback weight history
const generateFallbackWeightHistory = () => {
  const data = [];
  const now = new Date();
  let weight = 62.5;
  for (let i = 13; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    weight += (Math.random() - 0.5) * 0.4;
    data.push({
      date: date.toLocaleDateString("en", { month: "short", day: "numeric" }),
      weight: Math.round(weight * 10) / 10,
    });
  }
  return data;
};

export const WeightPage: React.FC = () => {
  const { todayLog, updateTodayLog, user } = useApp();
  const [weight, setWeight] = useState(todayLog?.weight || 62.5);
  const [height, setHeight] = useState(165);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [weightHistory, setWeightHistory] = useState(
    generateFallbackWeightHistory(),
  );
  const unit = user?.units === "imperial" ? "lbs" : "kg";

  // Load weight history from backend
  useEffect(() => {
    const loadWeightHistory = async () => {
      try {
        const logs = await dailyLogsApi.getAll();
        const history = logs
          .filter((log: any) => log.weight)
          .slice(0, 14)
          .map((log: any) => ({
            date: new Date(log.log_date).toLocaleDateString("en", {
              month: "short",
              day: "numeric",
            }),
            weight: log.weight || 0,
          }))
          .reverse();
        if (history.length > 0) {
          setWeightHistory(history);
          // Set initial weight to latest value
          if (history.length > 0) {
            setWeight(history[history.length - 1]?.weight || 62.5);
          }
        }
      } catch (error) {
        console.error("Failed to load weight history:", error);
      }
    };
    loadWeightHistory();
  }, []);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);

    try {
      // Update context
      updateTodayLog({ weight });

      // Save to backend
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          weight: weight,
        });
      } else {
        await dailyLogsApi.create({
          log_date: new Date().toISOString().split("T")[0],
          weight: weight,
          user_id: user.id,
        });
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error("Failed to save weight:", error);
    } finally {
      setSaving(false);
    }
  };

  const bmi = Number((weight / (height / 100) ** 2).toFixed(1));
  const bmiCategory =
    bmi < 18.5
      ? { label: "Underweight", color: "#42A5F5" }
      : bmi < 25
        ? { label: "Normal", color: "#66BB6A" }
        : bmi < 30
          ? { label: "Overweight", color: "#FFA726" }
          : { label: "Obese", color: "#EF5350" };

  const lastWeight =
    weightHistory.length > 1
      ? weightHistory[weightHistory.length - 2]?.weight || weight
      : weight;
  const diff = (weight - lastWeight).toFixed(1);
  const isUp = weight > lastWeight;

  return (
    <AppLayout title="Weight & BMI" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-6 text-center relative overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #CDB4DB20, #F8BBD020)",
          }}
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#CDB4DB] to-[#F06292] flex items-center justify-center mx-auto mb-3 shadow-lg shadow-purple-200/50">
            <Weight className="w-9 h-9 text-white" />
          </div>
          <div className="text-4xl font-bold text-[#2D1B35] dark:text-white mb-1">
            {weight} <span className="text-xl text-[#A89AB8]">{unit}</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-sm">
            {isUp ? (
              <TrendingUp className="w-4 h-4 text-red-400" />
            ) : (
              <TrendingDown className="w-4 h-4 text-green-400" />
            )}
            <span className={isUp ? "text-red-400" : "text-green-400"}>
              {isUp ? "+" : ""}
              {diff} {unit} from last entry
            </span>
          </div>
        </motion.div>

        {/* BMI Card */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
            Body Mass Index (BMI)
          </h3>
          <div className="flex items-center gap-4">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center border-4 shrink-0"
              style={{ borderColor: bmiCategory.color }}
            >
              <div className="text-center">
                <p
                  className="text-xl font-bold"
                  style={{ color: bmiCategory.color }}
                >
                  {bmi}
                </p>
              </div>
            </div>
            <div className="flex-1">
              <p
                className="font-bold text-lg"
                style={{ color: bmiCategory.color }}
              >
                {bmiCategory.label}
              </p>
              <p className="text-xs text-[#A89AB8] mt-1">
                BMI = {bmi} (Normal: 18.5–24.9)
              </p>
              <div className="mt-2 h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden relative">
                <div className="absolute inset-y-0 left-0 right-0 flex">
                  <div
                    className="flex-1 bg-blue-300 rounded-l-full"
                    style={{ maxWidth: "25%" }}
                  />
                  <div
                    className="flex-1 bg-green-300"
                    style={{ maxWidth: "37.5%" }}
                  />
                  <div
                    className="flex-1 bg-yellow-300"
                    style={{ maxWidth: "25%" }}
                  />
                  <div className="flex-1 bg-red-300 rounded-r-full" />
                </div>
                <motion.div
                  initial={{ left: 0 }}
                  animate={{
                    left: `${Math.min(((bmi - 15) / 25) * 100, 95)}%`,
                  }}
                  transition={{ duration: 1 }}
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 shadow-sm"
                  style={{ borderColor: bmiCategory.color }}
                />
              </div>
              <div className="flex justify-between text-[9px] text-[#A89AB8] mt-1">
                <span>15</span>
                <span>18.5</span>
                <span>25</span>
                <span>30</span>
                <span>40</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Weight Input */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
            Log Today's Weight
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A89AB8] mb-2">
                Weight ({unit})
              </label>
              <div className="flex items-center gap-3">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() =>
                    setWeight((w) => Math.max(30, Number((w - 0.1).toFixed(1))))
                  }
                  className="w-10 h-10 rounded-full bg-pink-50 dark:bg-pink-950/30 text-[#F06292] font-bold text-lg flex items-center justify-center"
                >
                  −
                </motion.button>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  step="0.1"
                  className="input-field text-center text-xl font-bold flex-1"
                />
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setWeight((w) => Number((w + 0.1).toFixed(1)))}
                  className="w-10 h-10 rounded-full bg-pink-50 dark:bg-pink-950/30 text-[#F06292] font-bold text-lg flex items-center justify-center"
                >
                  +
                </motion.button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A89AB8] mb-2">
                Height (cm)
              </label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="input-field"
              />
            </div>
          </div>
        </Card>

        {/* Chart */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-1 text-sm">
            Weight History
          </h3>
          <p className="text-xs text-[#A89AB8] mb-4">Last 14 days</p>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={weightHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10, fill: "#A89AB8" }}
                interval={3}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#A89AB8" }}
                domain={["auto", "auto"]}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "none",
                  background: "white",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                }}
                formatter={(v: any) => [
                  `${Number(v).toFixed(1)} ${unit}`,
                  "Weight",
                ]}
              />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#CDB4DB"
                strokeWidth={2.5}
                dot={{ fill: "#CDB4DB", r: 3 }}
              />
              <ReferenceLine
                y={weight}
                stroke="#F06292"
                strokeDasharray="4 4"
                strokeWidth={1}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {saved ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-green-50 dark:bg-green-950/30 border border-green-200"
          >
            <Check className="w-5 h-5 text-green-500" />
            <span className="font-bold text-green-600">Weight logged!</span>
          </motion.div>
        ) : (
          <Button onClick={handleSave} fullWidth size="lg" disabled={saving}>
            <Weight className="w-4 h-4" />
            {saving ? "Saving..." : "Save Weight"}
          </Button>
        )}
      </div>
    </AppLayout>
  );
};

export default WeightPage;
