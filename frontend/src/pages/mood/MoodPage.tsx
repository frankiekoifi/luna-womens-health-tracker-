import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { dailyLogsApi } from "../../repositories/apiRepository";
import { getMoodInfo } from "../../utils/healthHelpers";
import type { MoodType } from "../../types";

const moods: {
  value: MoodType;
  emoji: string;
  label: string;
  color: string;
}[] = [
  { value: "happy", emoji: "😊", label: "Happy", color: "#FFA726" },
  { value: "excited", emoji: "🤩", label: "Excited", color: "#F06292" },
  { value: "romantic", emoji: "🥰", label: "Romantic", color: "#E91E8C" },
  { value: "energetic", emoji: "⚡", label: "Energetic", color: "#66BB6A" },
  { value: "neutral", emoji: "😐", label: "Neutral", color: "#90A4AE" },
  { value: "tired", emoji: "🥱", label: "Tired", color: "#8D6E63" },
  { value: "lazy", emoji: "😴", label: "Lazy", color: "#BDBDBD" },
  { value: "sad", emoji: "😢", label: "Sad", color: "#42A5F5" },
  { value: "crying", emoji: "😭", label: "Crying", color: "#5C6BC0" },
  { value: "angry", emoji: "😠", label: "Angry", color: "#EF5350" },
  { value: "anxious", emoji: "😰", label: "Anxious", color: "#AB47BC" },
  { value: "stressed", emoji: "😤", label: "Stressed", color: "#FF7043" },
  { value: "lonely", emoji: "🥺", label: "Lonely", color: "#78909C" },
];

// Generate mock weekly mood history from the current week
const getWeeklyMoodHistory = () => {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const moodOptions: MoodType[] = [
    "happy",
    "neutral",
    "tired",
    "happy",
    "excited",
    "energetic",
    "neutral",
  ];
  return days.map((date, i) => ({
    date,
    mood: moodOptions[i % moodOptions.length] as MoodType,
  }));
};

export const MoodPage: React.FC = () => {
  const { todayLog, updateTodayLog, user } = useApp();
  const [selectedMood, setSelectedMood] = useState<MoodType | undefined>(
    todayLog?.mood,
  );
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [energyLevel, setEnergyLevel] = useState<number | null>(null);
  const [moodHistory, setMoodHistory] = useState<
    { date: string; mood: MoodType }[]
  >([]);

  // Load mood history from backend or use fallback
  useEffect(() => {
    const loadMoodHistory = async () => {
      try {
        const logs = await dailyLogsApi.getAll();
        const weekMoods = logs
          .slice(0, 7)
          .map((log: any) => ({
            date: new Date(log.log_date).toLocaleDateString("en-US", {
              weekday: "short",
            }),
            mood: log.mood || "neutral",
          }))
          .reverse();
        setMoodHistory(
          weekMoods.length > 0 ? weekMoods : getWeeklyMoodHistory(),
        );
      } catch (error) {
        console.error("Failed to load mood history:", error);
        setMoodHistory(getWeeklyMoodHistory());
      }
    };
    loadMoodHistory();
  }, []);

  const handleSave = async () => {
    if (!selectedMood || !user) return;
    setSaving(true);

    try {
      // Save to backend via daily logs
      await dailyLogsApi.create({
        log_date: new Date().toISOString().split("T")[0],
        mood: selectedMood,
        notes: notes,
        user_id: user.id,
      });

      // Update context
      updateTodayLog({ mood: selectedMood, notes: notes || undefined });

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error("Failed to save mood:", error);
    } finally {
      setSaving(false);
    }
  };

  const currentMoodInfo = selectedMood ? getMoodInfo(selectedMood) : null;

  return (
    <AppLayout title="Mood Tracker" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        {/* Selected mood display */}
        <AnimatePresence mode="wait">
          {currentMoodInfo ? (
            <motion.div
              key={selectedMood}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="rounded-3xl p-8 text-center relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${currentMoodInfo.color}20, ${currentMoodInfo.color}08)`,
              }}
            >
              <div className="absolute inset-0 bg-white/40 dark:bg-black/20" />
              <div className="relative">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.5 }}
                  className="text-7xl mb-3 block"
                >
                  {currentMoodInfo.emoji}
                </motion.div>
                <h2
                  className="text-2xl font-bold"
                  style={{ color: currentMoodInfo.color }}
                >
                  {currentMoodInfo.label}
                </h2>
                <p className="text-sm text-[#A89AB8] mt-1">
                  How you're feeling today
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-3xl p-8 text-center bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20"
            >
              <div className="text-5xl mb-3">💭</div>
              <p className="text-[#A89AB8] font-medium">
                How are you feeling today?
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mood Grid */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
            Select Your Mood
          </h3>
          <div className="grid grid-cols-4 gap-3">
            {moods.map((mood, i) => (
              <motion.button
                key={mood.value}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04, type: "spring" }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.85 }}
                onClick={() => setSelectedMood(mood.value)}
                className="relative flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all"
                style={{
                  background:
                    selectedMood === mood.value
                      ? `${mood.color}20`
                      : "rgba(0,0,0,0.03)",
                  border: `2px solid ${selectedMood === mood.value ? mood.color : "transparent"}`,
                }}
              >
                {selectedMood === mood.value && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center"
                    style={{ background: mood.color }}
                  >
                    <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                  </motion.div>
                )}
                <span className="text-2xl">{mood.emoji}</span>
                <span
                  className="text-[10px] font-semibold text-center"
                  style={{
                    color: selectedMood === mood.value ? mood.color : "#A89AB8",
                  }}
                >
                  {mood.label}
                </span>
              </motion.button>
            ))}
          </div>
        </Card>

        {/* Energy Level */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3">
            Energy Level
          </h3>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((level) => (
              <motion.button
                key={level}
                whileTap={{ scale: 0.9 }}
                onClick={() => setEnergyLevel(level)}
                className="flex-1 py-3 rounded-xl font-bold text-sm transition-all"
                style={{
                  background:
                    energyLevel === level
                      ? `linear-gradient(135deg, #F06292, #E91E8C)`
                      : "rgba(240,98,146,0.1)",
                  color: energyLevel === level ? "white" : "#F06292",
                  border:
                    energyLevel === level
                      ? "2px solid #F06292"
                      : "2px solid transparent",
                }}
              >
                {level === 1
                  ? "🪫"
                  : level === 2
                    ? "😓"
                    : level === 3
                      ? "😊"
                      : level === 4
                        ? "💪"
                        : "⚡"}
              </motion.button>
            ))}
          </div>
          <div className="flex justify-between text-[10px] text-[#A89AB8] mt-1.5 px-1">
            <span>Very Low</span>
            <span>Low</span>
            <span>Medium</span>
            <span>High</span>
            <span>Very High</span>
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
            placeholder="How are you feeling? What's on your mind today?"
            rows={3}
            className="input-field resize-none"
          />
        </Card>

        {/* Weekly Mood History */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
            This Week
          </h3>
          <div className="flex gap-2 justify-between">
            {moodHistory.map((entry, i) => {
              const info = getMoodInfo(entry.mood);
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="flex flex-col items-center gap-1"
                >
                  <span className="text-2xl">{info.emoji}</span>
                  <span className="text-[10px] font-medium text-[#A89AB8]">
                    {entry.date}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </Card>

        {/* Save Button */}
        <AnimatePresence mode="wait">
          {saved ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-green-50 dark:bg-green-950/30 border border-green-200"
            >
              <Check className="w-5 h-5 text-green-500" />
              <span className="font-bold text-green-600">Mood saved!</span>
            </motion.div>
          ) : (
            <Button
              onClick={handleSave}
              fullWidth
              size="lg"
              disabled={!selectedMood || saving}
            >
              {saving ? "Saving..." : "Save Mood"}
            </Button>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
};

export default MoodPage;
