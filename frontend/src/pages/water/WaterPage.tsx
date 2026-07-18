import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Droplets, Plus, Minus, Check } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { dailyLogsApi } from "../../repositories/apiRepository";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const quickAmounts = [150, 200, 250, 350, 500];

// Generate water history from backend or fallback
const generateWaterHistory = () => {
  const data = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toLocaleDateString("en", { weekday: "short" }),
      intake: 1000 + Math.random() * 1500,
    });
  }
  return data;
};

export const WaterPage: React.FC = () => {
  const { todayLog, updateTodayLog, user } = useApp();
  const [waterHistory, setWaterHistory] = useState(generateWaterHistory());
  const intake = todayLog?.waterIntake || 0;
  const goal = todayLog?.waterGoal || 2000;
  const percent = Math.min(Math.round((intake / goal) * 100), 100);

  // Load water history from backend
  useEffect(() => {
    const loadWaterHistory = async () => {
      try {
        const logs = await dailyLogsApi.getAll();
        const history = logs
          .filter((log: any) => log.water_intake)
          .slice(0, 7)
          .map((log: any) => ({
            date: new Date(log.log_date).toLocaleDateString("en", {
              weekday: "short",
            }),
            intake: log.water_intake || 0,
          }))
          .reverse();
        if (history.length > 0) {
          setWaterHistory(history);
        }
      } catch (error) {
        console.error("Failed to load water history:", error);
      }
    };
    loadWaterHistory();
  }, []);

  const add = async (amount: number) => {
    const newIntake = Math.min(intake + amount, goal * 1.5);
    updateTodayLog({ waterIntake: newIntake });

    try {
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          water_intake: newIntake,
        });
      } else if (user) {
        await dailyLogsApi.create({
          log_date: new Date().toISOString().split("T")[0],
          water_intake: newIntake,
          user_id: user.id,
        });
      }
    } catch (error) {
      console.error("Failed to save water intake:", error);
    }
  };

  const remove = async (amount: number) => {
    const newIntake = Math.max(0, intake - amount);
    updateTodayLog({ waterIntake: newIntake });

    try {
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          water_intake: newIntake,
        });
      }
    } catch (error) {
      console.error("Failed to save water intake:", error);
    }
  };

  const updateGoal = async (newGoal: number) => {
    updateTodayLog({ waterGoal: newGoal });

    try {
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          water_goal: newGoal,
        });
      } else if (user) {
        await dailyLogsApi.create({
          log_date: new Date().toISOString().split("T")[0],
          water_goal: newGoal,
          user_id: user.id,
        });
      }
    } catch (error) {
      console.error("Failed to save water goal:", error);
    }
  };

  const getWaterColor = () => {
    if (percent >= 100) return "#66BB6A";
    if (percent >= 60) return "#42A5F5";
    if (percent >= 30) return "#FFA726";
    return "#EF5350";
  };

  const getMessage = () => {
    if (percent >= 100) return "🎉 Goal achieved! Great job!";
    if (percent >= 75) return "💪 Almost there, keep going!";
    if (percent >= 50) return "👍 Halfway there!";
    if (percent >= 25) return "💧 Keep drinking!";
    return "🌵 Don't forget to hydrate!";
  };

  return (
    <AppLayout title="Water Tracker" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        {/* Main visual */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden"
          style={{ background: "linear-gradient(135deg, #E3F2FD, #BBDEFB)" }}
        >
          <div className="absolute inset-0 dark:bg-blue-950/60" />
          <div className="relative p-8 flex flex-col items-center">
            {/* Water bottle visualization */}
            <div className="relative w-28 h-44 mb-4">
              {/* Bottle outline */}
              <div className="absolute inset-0 rounded-[40px] border-4 border-blue-300 dark:border-blue-500" />
              {/* Water fill */}
              <div className="absolute inset-0 rounded-[40px] overflow-hidden">
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: `${100 - percent}%` }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                  className="absolute bottom-0 left-0 right-0 top-0"
                  style={{
                    background: `linear-gradient(180deg, ${getWaterColor()}60 0%, ${getWaterColor()} 100%)`,
                  }}
                >
                  {/* Wave effect */}
                  <svg
                    className="absolute top-0 left-0 right-0"
                    viewBox="0 0 120 20"
                    preserveAspectRatio="none"
                    style={{ width: "100%" }}
                  >
                    <motion.path
                      d="M0,10 C20,0 40,20 60,10 C80,0 100,20 120,10 L120,20 L0,20 Z"
                      fill={`${getWaterColor()}40`}
                      animate={{
                        d: [
                          "M0,10 C20,0 40,20 60,10 C80,0 100,20 120,10 L120,20 L0,20 Z",
                          "M0,10 C20,20 40,0 60,10 C80,20 100,0 120,10 L120,20 L0,20 Z",
                        ],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatType: "reverse",
                      }}
                    />
                  </svg>
                </motion.div>
              </div>
              {/* Percentage */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold text-blue-700 dark:text-blue-200">
                  {percent}%
                </span>
              </div>
            </div>

            <div className="text-center">
              <div className="flex items-baseline gap-1 justify-center mb-1">
                <span className="text-4xl font-bold text-blue-700 dark:text-blue-200">
                  {(intake / 1000).toFixed(1)}
                </span>
                <span className="text-lg text-blue-500">
                  / {(goal / 1000).toFixed(1)}L
                </span>
              </div>
              <p className="text-sm text-blue-600 dark:text-blue-300 font-medium">
                {getMessage()}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Quick Add */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3 flex items-center gap-2">
            <Droplets className="w-4 h-4 text-blue-400" />
            Quick Add
          </h3>
          <div className="flex gap-2 flex-wrap">
            {quickAmounts.map((amount) => (
              <motion.button
                key={amount}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => add(amount)}
                className="flex-1 min-w-[60px] py-3 rounded-2xl bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 font-bold text-sm hover:bg-blue-100 transition-colors"
              >
                +{amount}ml
              </motion.button>
            ))}
          </div>
        </Card>

        {/* Manual controls */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
            Manual Control
          </h3>
          <div className="flex items-center justify-between gap-4">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => remove(250)}
              className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/30 flex items-center justify-center text-red-400"
            >
              <Minus className="w-5 h-5" />
            </motion.button>
            <div className="flex-1 text-center">
              <div className="text-4xl font-bold text-[#2D1B35] dark:text-white">
                {intake}
              </div>
              <div className="text-xs text-[#A89AB8]">ml consumed</div>
            </div>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => add(250)}
              className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center text-blue-400"
            >
              <Plus className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Progress bar */}
          <div className="mt-4 h-3 bg-blue-100 dark:bg-blue-900/30 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, #42A5F5, ${getWaterColor()})`,
              }}
            />
          </div>
          <div className="flex justify-between text-xs text-[#A89AB8] mt-1">
            <span>0</span>
            <span>{goal / 2}ml</span>
            <span>{goal}ml</span>
          </div>
        </Card>

        {/* Goal Setting */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3">
            Daily Goal
          </h3>
          <div className="flex gap-2">
            {[1500, 2000, 2500, 3000].map((g) => (
              <motion.button
                key={g}
                whileTap={{ scale: 0.95 }}
                onClick={() => updateGoal(g)}
                className="flex-1 py-2.5 rounded-2xl text-xs font-bold transition-all"
                style={{
                  background:
                    goal === g
                      ? "linear-gradient(135deg, #42A5F5, #1E88E5)"
                      : "rgba(66,165,245,0.1)",
                  color: goal === g ? "white" : "#42A5F5",
                }}
              >
                {g / 1000}L
              </motion.button>
            ))}
          </div>
        </Card>

        {/* Week History Chart */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-1 text-sm">
            This Week
          </h3>
          <p className="text-xs text-[#A89AB8] mb-4">Daily water intake</p>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={waterHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#A89AB8" }} />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "none",
                  background: "white",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                }}
                formatter={(v: any) => [`${v}ml`]}
              />
              <Bar dataKey="intake" fill="#42A5F5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Achievement */}
        {percent >= 100 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 p-4 rounded-2xl bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800"
          >
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <Check className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="font-bold text-green-700 dark:text-green-400">
                Daily goal achieved! 🎉
              </p>
              <p className="text-xs text-green-600/70">
                Keep up the great work!
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
};

export default WaterPage;
