import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { Heart, Check, ChevronDown, ChevronUp, Calendar } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { periodsApi } from "../../repositories/apiRepository";
import type { FlowLevel, BloodColor } from "../../types";

const flowOptions: {
  value: FlowLevel;
  label: string;
  emoji: string;
  color: string;
}[] = [
  { value: "spotting", label: "Spotting", emoji: "💧", color: "#FFC1CC" },
  { value: "light", label: "Light", emoji: "🩸", color: "#FF8FAB" },
  { value: "medium", label: "Medium", emoji: "🔴", color: "#F06292" },
  { value: "heavy", label: "Heavy", emoji: "🩸", color: "#E91E8C" },
  { value: "very_heavy", label: "Very Heavy", emoji: "💧", color: "#AD1457" },
];

const colorOptions: { value: BloodColor; label: string; color: string }[] = [
  { value: "bright_red", label: "Bright Red", color: "#FF1744" },
  { value: "dark_red", label: "Dark Red", color: "#B71C1C" },
  { value: "brown", label: "Brown", color: "#795548" },
  { value: "pink", label: "Pink", color: "#F8BBD0" },
  { value: "orange", label: "Orange", color: "#FF8F00" },
];

export const PeriodLogPage: React.FC = () => {
  const { addPeriodLog, periodLogs, user } = useApp();
  const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState("");
  const [flow, setFlow] = useState<FlowLevel>("medium");
  const [bloodColor, setBloodColor] = useState<BloodColor>("dark_red");
  const [clotting, setClotting] = useState(false);
  const [painLevel, setPainLevel] = useState(3);
  const [notes, setNotes] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);

    try {
      const newLog = {
        startDate,
        endDate: endDate || undefined,
        flow,
        bloodColor,
        clotting,
        painLevel,
        notes,
      };

      // Save to backend
      const saved = await periodsApi.create({
        start_date: startDate,
        end_date: endDate || null,
        flow_level: flow,
        blood_color: bloodColor,
        clotting: clotting,
        pain_level: painLevel,
        notes: notes,
        user_id: user.id,
      });

      // Update context - let context handle id and userId
      addPeriodLog(newLog);

      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);

      // Reset form
      setStartDate(format(new Date(), "yyyy-MM-dd"));
      setEndDate("");
      setFlow("medium");
      setBloodColor("dark_red");
      setClotting(false);
      setPainLevel(3);
      setNotes("");
    } catch (error) {
      console.error("Failed to save period log:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout title="Period Log" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {/* Header visual */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden p-6 text-white"
          style={{
            background: "linear-gradient(135deg, #F06292, #E91E8C, #CDB4DB)",
          }}
        >
          <div className="absolute inset-0 opacity-20">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  width: Math.random() * 40 + 10,
                  height: Math.random() * 40 + 10,
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  opacity: Math.random() * 0.3,
                }}
              />
            ))}
          </div>
          <div className="relative">
            <Heart className="w-8 h-8 mb-2 fill-white/30" />
            <h2 className="text-xl font-bold">Log Your Period</h2>
            <p className="text-white/80 text-sm mt-1">
              Track your cycle for better insights
            </p>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Dates */}
          <Card>
            <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#F06292]" />
              Period Dates
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#A89AB8] mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="input-field text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#A89AB8] mb-2">
                  End Date (optional)
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="input-field text-sm"
                  min={startDate}
                />
              </div>
            </div>
          </Card>

          {/* Flow */}
          <Card>
            <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
              Flow Level
            </h3>
            <div className="flex gap-2 flex-wrap">
              {flowOptions.map((option) => (
                <motion.button
                  key={option.value}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFlow(option.value)}
                  className="flex flex-col items-center gap-1.5 px-3 py-3 rounded-2xl border-2 transition-all flex-1 min-w-[70px]"
                  style={{
                    borderColor:
                      flow === option.value ? option.color : "transparent",
                    background:
                      flow === option.value
                        ? `${option.color}20`
                        : "rgba(0,0,0,0.03)",
                  }}
                >
                  <span className="text-2xl">{option.emoji}</span>
                  <span
                    className="text-[10px] font-semibold"
                    style={{
                      color: flow === option.value ? option.color : "#A89AB8",
                    }}
                  >
                    {option.label}
                  </span>
                </motion.button>
              ))}
            </div>
          </Card>

          {/* Blood Color */}
          <Card>
            <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
              Blood Color
            </h3>
            <div className="flex gap-3 flex-wrap">
              {colorOptions.map((option) => (
                <motion.button
                  key={option.value}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setBloodColor(option.value)}
                  className="flex flex-col items-center gap-2"
                >
                  <div
                    className="w-10 h-10 rounded-full transition-all"
                    style={{
                      background: option.color,
                      boxShadow:
                        bloodColor === option.value
                          ? `0 0 0 3px white, 0 0 0 5px ${option.color}`
                          : "none",
                    }}
                  />
                  <span className="text-[10px] font-medium text-[#A89AB8]">
                    {option.label}
                  </span>
                </motion.button>
              ))}
            </div>
          </Card>

          {/* Clotting */}
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-[#2D1B35] dark:text-white">
                  Blood Clots
                </h3>
                <p className="text-xs text-[#A89AB8] mt-0.5">
                  Noticed clotting?
                </p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setClotting(!clotting)}
                className="relative w-12 h-6 rounded-full transition-all"
                style={{ background: clotting ? "#F06292" : "#E8E0F0" }}
              >
                <motion.div
                  animate={{ x: clotting ? 24 : 2 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
                />
              </motion.button>
            </div>
          </Card>

          {/* Pain Level */}
          <Card>
            <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
              Pain Level
            </h3>
            <div className="flex items-center gap-3">
              <span className="text-2xl">😌</span>
              <div className="flex-1">
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={painLevel}
                  onChange={(e) => setPainLevel(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: "#F06292" }}
                />
                <div className="flex justify-between text-xs text-[#A89AB8] mt-1">
                  <span>No pain</span>
                  <span>Moderate</span>
                  <span>Severe</span>
                </div>
              </div>
              <span className="text-2xl">
                {painLevel > 7 ? "😖" : painLevel > 4 ? "😣" : "😌"}
              </span>
            </div>
            <div className="mt-3 text-center">
              <span
                className="text-3xl font-bold"
                style={{
                  color:
                    painLevel > 7
                      ? "#F06292"
                      : painLevel > 4
                        ? "#FFA726"
                        : "#66BB6A",
                }}
              >
                {painLevel}
              </span>
              <span className="text-xs text-[#A89AB8] ml-1">/10</span>
            </div>
          </Card>

          {/* Notes */}
          <Card>
            <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3">
              Notes
            </h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes about your period..."
              rows={4}
              className="input-field resize-none"
            />
          </Card>

          {/* Submit */}
          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800"
              >
                <Check className="w-5 h-5 text-green-500" />
                <span className="font-bold text-green-600">
                  Period logged successfully!
                </span>
              </motion.div>
            ) : (
              <Button type="submit" fullWidth size="lg" disabled={saving}>
                <Heart className="w-4 h-4" />
                {saving ? "Saving..." : "Save Period Log"}
              </Button>
            )}
          </AnimatePresence>
        </form>

        {/* History */}
        <Card>
          <button
            type="button"
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center justify-between w-full"
          >
            <h3 className="font-bold text-[#2D1B35] dark:text-white">
              Period History
            </h3>
            {showHistory ? (
              <ChevronUp className="w-4 h-4 text-[#A89AB8]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#A89AB8]" />
            )}
          </button>

          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 space-y-3">
                  {periodLogs.length === 0 ? (
                    <p className="text-sm text-[#A89AB8] text-center py-4">
                      No period logs yet
                    </p>
                  ) : (
                    periodLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-pink-50/50 dark:bg-pink-950/20"
                      >
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F06292] to-[#E91E8C] flex items-center justify-center text-white text-lg">
                          🩸
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-sm text-[#2D1B35] dark:text-white">
                            {format(new Date(log.startDate), "MMM d")}
                            {log.endDate &&
                              ` – ${format(new Date(log.endDate), "MMM d")}`}
                          </p>
                          <p className="text-xs text-[#A89AB8]">
                            {log.flow.replace("_", " ")} flow · Pain:{" "}
                            {log.painLevel}/10
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </div>
    </AppLayout>
  );
};

export default PeriodLogPage;
