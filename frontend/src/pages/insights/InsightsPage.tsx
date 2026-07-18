import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Sparkles, TrendingUp, Brain, RefreshCw } from "lucide-react";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { useApp } from "../../context/AppContext";
import { insightsApi } from "../../repositories/apiRepository";

const typeColors: Record<string, string> = {
  pattern: "#CDB4DB",
  prediction: "#42A5F5",
  health: "#F06292",
  tip: "#FFA726",
};

const typeLabels: Record<string, string> = {
  pattern: "Pattern",
  prediction: "Prediction",
  health: "Health",
  tip: "Tip",
};

interface Insight {
  id: string;
  type: "pattern" | "prediction" | "health" | "tip";
  title: string;
  description: string;
  icon: string;
  color: string;
}

export const InsightsPage: React.FC = () => {
  const { cycleData } = useApp();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);

  const loadInsights = async () => {
    setLoading(true);
    try {
      const data = await insightsApi.getInsights();
      setInsights(data || []);
    } catch (error) {
      console.error("Failed to load insights:", error);
      // Fallback insights if API fails
      setInsights([
        {
          id: "fallback-1",
          type: "tip",
          title: "Start Tracking More Data",
          description:
            "Log your periods, symptoms, and daily habits to get personalized insights. The more you track, the better the predictions!",
          icon: "📝",
          color: "#CDB4DB",
        },
        {
          id: "fallback-2",
          type: "health",
          title: "Track Your Cycle",
          description:
            "Regular period tracking helps understand your unique cycle patterns and predict future periods more accurately.",
          icon: "📅",
          color: "#F06292",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInsights();
  }, []);

  const quickStats = cycleData
    ? [
        {
          label: "Cycle Day",
          value: `${cycleData.currentDay}`,
          sub: `of ${cycleData.cycleLength}`,
          color: "#F06292",
        },
        {
          label: "Next Period",
          value: `${cycleData.daysUntilPeriod}d`,
          sub: "away",
          color: "#CDB4DB",
        },
        {
          label: "Ovulation",
          value: `${cycleData.daysUntilOvulation > 0 ? cycleData.daysUntilOvulation + "d" : "Today"}`,
          sub: cycleData.daysUntilOvulation > 0 ? "away" : "",
          color: "#42A5F5",
        },
        {
          label: "Cycle Length",
          value: `${cycleData.cycleLength}d`,
          sub: "avg",
          color: "#66BB6A",
        },
      ]
    : [];

  return (
    <AppLayout title="AI Insights">
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl p-6 overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #F06292, #CDB4DB, #42A5F5)",
          }}
        >
          <div className="absolute inset-0 opacity-10">
            {Array.from({ length: 15 }).map((_, i) => (
              <Sparkles
                key={i}
                className="absolute text-white"
                style={{
                  width: Math.random() * 16 + 8,
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  opacity: Math.random(),
                }}
              />
            ))}
          </div>
          <div className="relative text-white">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <Brain className="w-4 h-4" />
              </div>
              <span className="font-bold text-sm opacity-90">Luna AI</span>
            </div>
            <h2 className="text-xl font-bold mb-1">
              Your Personalized Insights
            </h2>
            <p className="text-white/80 text-sm">
              Based on your tracked data and patterns
            </p>
          </div>
        </motion.div>

        {/* Quick Stats */}
        {quickStats.length > 0 && (
          <div className="grid grid-cols-4 gap-2">
            {quickStats.map(({ label, value, sub, color }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <Card padding="sm" className="text-center">
                  <p className="text-xs text-[#A89AB8] mb-1">{label}</p>
                  <p className="text-lg font-bold" style={{ color }}>
                    {value}
                  </p>
                  <p className="text-[10px] text-[#A89AB8]">{sub}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Insights */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <h3 className="font-bold text-[#2D1B35] dark:text-white">
              Your Insights
            </h3>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={loadInsights}
              disabled={loading}
              className="flex items-center gap-1.5 text-xs text-[#F06292] font-semibold disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3 h-3 ${loading ? "animate-spin" : ""}`}
              />
              {loading ? "Loading..." : "Refresh"}
            </motion.button>
          </div>

          {loading ? (
            <Card>
              <div className="flex items-center justify-center py-8">
                <div className="text-center">
                  <div className="text-4xl mb-3">🧠</div>
                  <p className="text-[#A89AB8]">Analyzing your data...</p>
                </div>
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {insights.map((insight, i) => {
                const color = typeColors[insight.type] || "#CDB4DB";

                return (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Card>
                      <div className="flex items-start gap-4">
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                          style={{ background: `${color}15` }}
                        >
                          {insight.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                              style={{ background: `${color}15`, color }}
                            >
                              {typeLabels[insight.type] || "Tip"}
                            </span>
                          </div>
                          <h4 className="font-bold text-[#2D1B35] dark:text-white text-sm mb-1">
                            {insight.title}
                          </h4>
                          <p className="text-xs text-[#6B5B7A] dark:text-[#C9B4D8] leading-relaxed">
                            {insight.description}
                          </p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Health Score - Static for now */}
        <Card gradient>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
            Health Score
          </h3>
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  stroke="#F0E4F5"
                  strokeWidth="8"
                />
                <motion.circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  stroke="url(#healthGrad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={201}
                  initial={{ strokeDashoffset: 201 }}
                  animate={{ strokeDashoffset: 201 * 0.22 }}
                  transition={{ duration: 1.5, delay: 0.5 }}
                />
                <defs>
                  <linearGradient id="healthGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#F06292" />
                    <stop offset="100%" stopColor="#CDB4DB" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold gradient-text">78</span>
              </div>
            </div>
            <div className="flex-1">
              <p className="font-bold text-[#2D1B35] dark:text-white">Good</p>
              <p className="text-xs text-[#A89AB8] mt-1 leading-relaxed">
                Your health score is based on sleep, hydration, exercise, and
                cycle regularity.
              </p>
              <div className="mt-3 space-y-2">
                {[
                  { label: "Sleep", score: 85, color: "#818CF8" },
                  { label: "Hydration", score: 70, color: "#42A5F5" },
                  { label: "Activity", score: 60, color: "#66BB6A" },
                ].map(({ label, score, color }) => (
                  <div key={label} className="flex items-center gap-2">
                    <span className="text-xs text-[#A89AB8] w-16">{label}</span>
                    <div className="flex-1 h-1.5 bg-pink-100 dark:bg-pink-900/30 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        transition={{ duration: 1, delay: 0.8 }}
                        className="h-full rounded-full"
                        style={{ background: color }}
                      />
                    </div>
                    <span className="text-xs font-bold" style={{ color }}>
                      {score}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
};

export default InsightsPage;
