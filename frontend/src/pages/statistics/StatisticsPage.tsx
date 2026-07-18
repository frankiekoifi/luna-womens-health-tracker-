import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { TrendingUp, Moon, Droplets, Activity, Weight } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { dailyLogsApi, periodsApi } from "../../repositories/apiRepository";

const tabs = ["Cycle", "Sleep", "Water", "Weight", "Mood"];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-[#241529] rounded-2xl p-3 shadow-lg border border-pink-100 dark:border-pink-900/30">
        <p className="text-xs font-bold text-[#2D1B35] dark:text-white">
          {label}
        </p>
        {payload.map((entry: any, i: number) => (
          <p
            key={i}
            className="text-xs font-semibold"
            style={{ color: entry.color }}
          >
            {entry.name}:{" "}
            {typeof entry.value === "number"
              ? entry.value.toFixed(1)
              : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Generate fallback data
const generateMonthlyStats = () => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  return months.map((month) => ({
    month,
    length: 26 + Math.floor(Math.random() * 8),
  }));
};

const generateSleepHistory = () => {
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

const generateWaterHistory = () => {
  const data = [];
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toLocaleDateString("en", { month: "short", day: "numeric" }),
      intake: 1000 + Math.random() * 1500,
      goal: 2000,
    });
  }
  return data;
};

const generateWeightHistory = () => {
  const data = [];
  const now = new Date();
  let weight = 65;
  for (let i = 13; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    weight += (Math.random() - 0.5) * 0.5;
    data.push({
      date: date.toLocaleDateString("en", { month: "short", day: "numeric" }),
      weight: Math.round(weight * 10) / 10,
    });
  }
  return data;
};

const generateMoodHistory = () => {
  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((date) => ({
    date,
    score: Math.floor(Math.random() * 4) + 3,
  }));
};

export const StatisticsPage: React.FC = () => {
  const { periodLogs } = useApp();
  const [activeTab, setActiveTab] = useState("Cycle");
  const [cycleData, setCycleData] = useState(generateMonthlyStats());
  const [sleepData, setSleepData] = useState(generateSleepHistory());
  const [waterData, setWaterData] = useState(generateWaterHistory());
  const [weightData, setWeightData] = useState(generateWeightHistory());
  const [symptomFrequency, setSymptomFrequency] = useState<
    { symptom: string; count: number }[]
  >([]);
  const [loading, setLoading] = useState(true);

  // Calculate stats from real data
  useEffect(() => {
    const loadStats = async () => {
      try {
        const logs = await dailyLogsApi.getAll();
        const periods = await periodsApi.getAll();

        // Calculate symptom frequency from daily logs
        const symptomMap: Record<string, number> = {};
        logs.forEach((log: any) => {
          if (log.symptoms) {
            log.symptoms.forEach((s: string) => {
              symptomMap[s] = (symptomMap[s] || 0) + 1;
            });
          }
        });
        const sorted = Object.entries(symptomMap)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([symptom, count]) => ({ symptom, count }));
        setSymptomFrequency(sorted);

        // Generate cycle data from periods
        if (periods && periods.length > 0) {
          const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
          const cycleLengths = periods.map((p: any) => {
            if (p.end_date) {
              const start = new Date(p.start_date);
              const end = new Date(p.end_date);
              return Math.ceil(
                (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
              );
            }
            return 28;
          });
          const cycleData = months.map((month, i) => ({
            month,
            length: cycleLengths[i % cycleLengths.length] || 28,
          }));
          setCycleData(cycleData);
        }
      } catch (error) {
        console.error("Failed to load statistics:", error);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const symptomColors = [
    "#F06292",
    "#CDB4DB",
    "#FFA726",
    "#66BB6A",
    "#42A5F5",
    "#AB47BC",
  ];

  // Calculate summary stats
  const cycleLengths = periodLogs.map((log) => {
    if (log.endDate) {
      const start = new Date(log.startDate);
      const end = new Date(log.endDate);
      return Math.ceil(
        (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
      );
    }
    return 28;
  });
  const avgCycle =
    cycleLengths.length > 0
      ? Math.round(
          cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length,
        )
      : 28;
  const avgPeriod =
    periodLogs.length > 0
      ? Math.round(
          periodLogs.reduce((a, b) => a + (b.endDate ? 5 : 3), 0) /
            periodLogs.length,
        )
      : 5;
  const longestCycle = cycleLengths.length > 0 ? Math.max(...cycleLengths) : 28;
  const shortestCycle =
    cycleLengths.length > 0 ? Math.min(...cycleLengths) : 28;

  if (loading) {
    return (
      <AppLayout title="Statistics">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-4xl mb-4">📊</div>
            <p className="text-[#A89AB8]">Loading statistics...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Statistics">
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-3">
          {[
            {
              label: "Avg Cycle",
              value: `${avgCycle}d`,
              icon: TrendingUp,
              color: "#F06292",
            },
            {
              label: "Avg Period",
              value: `${avgPeriod}d`,
              icon: Activity,
              color: "#CDB4DB",
            },
            {
              label: "Longest",
              value: `${longestCycle}d`,
              icon: TrendingUp,
              color: "#FFA726",
            },
            {
              label: "Shortest",
              value: `${shortestCycle}d`,
              icon: TrendingUp,
              color: "#66BB6A",
            },
          ].map(({ label, value, icon: Icon, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card padding="sm">
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className="w-7 h-7 rounded-xl flex items-center justify-center"
                    style={{ background: `${color}20` }}
                  >
                    <Icon className="w-3.5 h-3.5" style={{ color }} />
                  </div>
                  <span className="text-xs text-[#A89AB8]">{label}</span>
                </div>
                <p className="text-2xl font-bold" style={{ color }}>
                  {value}
                </p>
                <p className="text-[10px] text-[#A89AB8]">
                  {periodLogs.length} cycles tracked
                </p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <motion.button
              key={tab}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab)}
              className="px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all"
              style={{
                background:
                  activeTab === tab
                    ? "linear-gradient(135deg, #F06292, #E91E8C)"
                    : "rgba(240,98,146,0.1)",
                color: activeTab === tab ? "white" : "#F06292",
              }}
            >
              {tab}
            </motion.button>
          ))}
        </div>

        {/* Chart Cards */}
        {activeTab === "Cycle" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <Card>
              <h3 className="font-bold text-[#2D1B35] dark:text-white mb-1 text-sm">
                Cycle Length History
              </h3>
              <p className="text-xs text-[#A89AB8] mb-4">Last 6 months</p>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={cycleData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0E4F5" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: "#A89AB8" }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#A89AB8" }}
                    domain={[24, 34]}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="length"
                    name="Days"
                    fill="url(#cycleGradient)"
                    radius={[6, 6, 0, 0]}
                  />
                  <defs>
                    <linearGradient
                      id="cycleGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#F06292" />
                      <stop offset="100%" stopColor="#CDB4DB" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Symptom Frequency */}
            {symptomFrequency.length > 0 && (
              <Card>
                <h3 className="font-bold text-[#2D1B35] dark:text-white mb-1 text-sm">
                  Symptom Frequency
                </h3>
                <p className="text-xs text-[#A89AB8] mb-4">
                  Most common this cycle
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    {symptomFrequency.map((item, i) => (
                      <div
                        key={item.symptom}
                        className="flex items-center gap-2 mb-2"
                      >
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ background: symptomColors[i] }}
                        />
                        <span className="text-xs text-[#6B5B7A] dark:text-[#C9B4D8] flex-1">
                          {item.symptom.replace("_", " ")}
                        </span>
                        <span className="text-xs font-bold text-[#2D1B35] dark:text-white">
                          {item.count}×
                        </span>
                      </div>
                    ))}
                  </div>
                  <ResponsiveContainer width="100%" height={150}>
                    <PieChart>
                      <Pie
                        data={symptomFrequency}
                        dataKey="count"
                        cx="50%"
                        cy="50%"
                        innerRadius={30}
                        outerRadius={65}
                        strokeWidth={0}
                      >
                        {symptomFrequency.map((_, i) => (
                          <Cell
                            key={i}
                            fill={symptomColors[i % symptomColors.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            )}
          </motion.div>
        )}

        {activeTab === "Sleep" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <Moon className="w-4 h-4 text-indigo-400" />
                <h3 className="font-bold text-[#2D1B35] dark:text-white text-sm">
                  Sleep Hours
                </h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={sleepData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0E4F5" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: "#A89AB8" }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#A89AB8" }}
                    domain={[4, 10]}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <defs>
                    <linearGradient
                      id="sleepGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#818CF8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#818CF8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="hours"
                    name="Hours"
                    stroke="#818CF8"
                    strokeWidth={2.5}
                    fill="url(#sleepGradient)"
                    dot={{ fill: "#818CF8", r: 4 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>
        )}

        {activeTab === "Water" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <Droplets className="w-4 h-4 text-blue-400" />
                <h3 className="font-bold text-[#2D1B35] dark:text-white text-sm">
                  Water Intake (ml)
                </h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={waterData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0E4F5" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: "#A89AB8" }}
                  />
                  <YAxis tick={{ fontSize: 11, fill: "#A89AB8" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="intake"
                    name="Intake"
                    fill="#42A5F5"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="goal"
                    name="Goal"
                    fill="#E3F2FD"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>
        )}

        {activeTab === "Weight" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <Weight className="w-4 h-4 text-purple-400" />
                <h3 className="font-bold text-[#2D1B35] dark:text-white text-sm">
                  Weight (kg)
                </h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={weightData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0E4F5" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: "#A89AB8" }}
                    interval={3}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#A89AB8" }}
                    domain={["auto", "auto"]}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    name="Weight"
                    stroke="#CDB4DB"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>
        )}

        {activeTab === "Mood" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <Card>
              <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4 text-sm">
                Weekly Mood Score
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={generateMoodHistory()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0E4F5" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: "#A89AB8" }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#A89AB8" }}
                    domain={[0, 7]}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <defs>
                    <linearGradient
                      id="moodGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#F06292" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#F06292" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Score"
                    stroke="#F06292"
                    strokeWidth={2.5}
                    fill="url(#moodGradient)"
                    dot={{ fill: "#F06292", r: 4 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
};

export default StatisticsPage;
