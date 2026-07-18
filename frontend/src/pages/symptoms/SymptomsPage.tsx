import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Plus } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { getSymptomInfo } from "../../utils/healthHelpers";
import type { SymptomType } from "../../types";

const symptomGroups = [
  {
    label: "Physical",
    symptoms: [
      "cramps",
      "back_pain",
      "headache",
      "migraine",
      "bloating",
      "breast_tenderness",
      "fatigue",
      "acne",
    ] as SymptomType[],
  },
  {
    label: "Digestive",
    symptoms: [
      "nausea",
      "vomiting",
      "diarrhea",
      "constipation",
      "cravings",
    ] as SymptomType[],
  },
  {
    label: "Emotional",
    symptoms: [
      "mood_swings",
      "anxiety",
      "stress",
      "depression",
      "insomnia",
    ] as SymptomType[],
  },
  {
    label: "Other",
    symptoms: [
      "dizziness",
      "hot_flashes",
      "fever",
      "spotting",
    ] as SymptomType[],
  },
];

export const SymptomsPage: React.FC = () => {
  const { todayLog, updateTodayLog } = useApp();
  const currentSymptoms = todayLog?.symptoms || [];
  const [saved, setSaved] = useState(false);
  const [activeGroup, setActiveGroup] = useState("Physical");

  const toggleSymptom = (symptom: SymptomType) => {
    const updated = currentSymptoms.includes(symptom)
      ? currentSymptoms.filter((s) => s !== symptom)
      : [...currentSymptoms, symptom];
    updateTodayLog({ symptoms: updated });
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const activeSymptoms =
    symptomGroups.find((g) => g.label === activeGroup)?.symptoms || [];

  return (
    <AppLayout title="Symptoms" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {/* Selected count */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between px-2"
        >
          <p className="text-sm text-[#A89AB8]">
            {currentSymptoms.length} symptom
            {currentSymptoms.length !== 1 ? "s" : ""} selected
          </p>
          {currentSymptoms.length > 0 && (
            <button
              onClick={() => updateTodayLog({ symptoms: [] })}
              className="text-xs text-red-400 font-semibold"
            >
              Clear all
            </button>
          )}
        </motion.div>

        {/* Currently selected */}
        {currentSymptoms.length > 0 && (
          <Card gradient>
            <h3 className="font-bold text-[#2D1B35] dark:text-white text-sm mb-3">
              Today's Symptoms
            </h3>
            <div className="flex flex-wrap gap-2">
              {currentSymptoms.map((symptom) => {
                const info = getSymptomInfo(symptom);
                return (
                  <motion.button
                    key={symptom}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => toggleSymptom(symptom)}
                    layout
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                    style={{ background: `${info.color}20`, color: info.color }}
                  >
                    {info.emoji} {info.label}
                    <span className="ml-0.5 opacity-60">×</span>
                  </motion.button>
                );
              })}
            </div>
          </Card>
        )}

        {/* Group Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {symptomGroups.map((group) => (
            <motion.button
              key={group.label}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveGroup(group.label)}
              className="px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all"
              style={{
                background:
                  activeGroup === group.label
                    ? "linear-gradient(135deg, #F06292, #E91E8C)"
                    : "rgba(240,98,146,0.1)",
                color: activeGroup === group.label ? "white" : "#F06292",
              }}
            >
              {group.label}
            </motion.button>
          ))}
        </div>

        {/* Symptom Grid */}
        <div className="grid grid-cols-3 gap-3">
          {activeSymptoms.map((symptom, i) => {
            const info = getSymptomInfo(symptom);
            const isSelected = currentSymptoms.includes(symptom);
            return (
              <motion.button
                key={symptom}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => toggleSymptom(symptom)}
                className="relative flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all"
                style={{
                  borderColor: isSelected ? info.color : "transparent",
                  background: isSelected
                    ? `${info.color}18`
                    : "rgba(0,0,0,0.03)",
                }}
              >
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: info.color }}
                  >
                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
                  </motion.div>
                )}
                <span className="text-3xl">{info.emoji}</span>
                <span
                  className="text-xs font-semibold text-center leading-tight"
                  style={{ color: isSelected ? info.color : "#6B5B7A" }}
                >
                  {info.label}
                </span>
              </motion.button>
            );
          })}

          {/* Custom symptom */}
          <motion.button
            whileTap={{ scale: 0.92 }}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-dashed border-pink-200 dark:border-pink-800 text-[#A89AB8]"
          >
            <Plus className="w-6 h-6" />
            <span className="text-xs font-semibold">Custom</span>
          </motion.button>
        </div>

        {/* Severity/Notes */}
        {currentSymptoms.length > 0 && (
          <Card>
            <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3 text-sm">
              Additional Notes
            </h3>
            <textarea
              placeholder="Describe your symptoms in more detail..."
              rows={3}
              className="input-field resize-none"
            />
          </Card>
        )}

        {/* Save */}
        <AnimatePresence mode="wait">
          {saved ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-green-50 dark:bg-green-950/30 border border-green-200"
            >
              <Check className="w-5 h-5 text-green-500" />
              <span className="font-bold text-green-600">Symptoms saved!</span>
            </motion.div>
          ) : (
            <Button onClick={handleSave} fullWidth size="lg">
              <Check className="w-4 h-4" />
              Save Symptoms
            </Button>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
};

export default SymptomsPage;
