import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { Button } from "../../components/ui/Button";
import { format, subDays } from "date-fns";

const steps = [
  {
    emoji: "🌙",
    title: "Welcome to Luna",
    subtitle: "Your personal health companion",
    description:
      "Track your cycle, mood, symptoms, and so much more — all in one beautiful app.",
  },
  {
    emoji: "📅",
    title: "Tell us about your cycle",
    subtitle: "Personalize your experience",
    description: "Help Luna predict your cycle more accurately.",
    hasForm: true,
  },
  {
    emoji: "🎯",
    title: "What is your goal?",
    subtitle: "Choose your tracking mode",
    description: "You can change this anytime in settings.",
    hasMode: true,
  },
  {
    emoji: "✨",
    title: "You're all set!",
    subtitle: "Your journey begins now",
    description:
      "Luna is ready to support your health journey with personalized insights.",
  },
];

export const OnboardingPage: React.FC = () => {
  const { navigate, updateUser } = useApp();
  const [step, setStep] = useState(0);
  const [cycleLength, setCycleLength] = useState(29);
  const [periodLength, setPeriodLength] = useState(5);
  const [lastPeriod, setLastPeriod] = useState(
    format(subDays(new Date(), 14), "yyyy-MM-dd"),
  );
  const [mode, setMode] = useState<"tracking" | "ttc" | "pregnancy">(
    "tracking",
  );
  const [saving, setSaving] = useState(false);

  const isLast = step === steps.length - 1;

  const handleNext = async () => {
    if (step === 1) {
      setSaving(true);
      await updateUser({
        cycleLength,
        periodLength,
        lastPeriodStart: lastPeriod,
      });
      setSaving(false);
    }
    if (step === 2) {
      setSaving(true);
      await updateUser({ mode });
      setSaving(false);
    }
    if (isLast) {
      navigate("home");
      return;
    }
    setStep((s) => s + 1);
  };

  const current = steps[step];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF8FB] to-[#EDE0FF] dark:from-[#1A0E1F] dark:to-[#1A1030] flex flex-col">
      {/* Progress */}
      <div className="flex gap-2 p-6 pt-12">
        {steps.map((_, i) => (
          <div
            key={i}
            className="flex-1 h-1 rounded-full overflow-hidden bg-pink-100 dark:bg-pink-900/30"
          >
            <motion.div
              animate={{ width: i <= step ? "100%" : "0%" }}
              transition={{ duration: 0.4 }}
              className="h-full rounded-full bg-gradient-to-r from-[#F06292] to-[#CDB4DB]"
            />
          </div>
        ))}
      </div>

      <div className="flex-1 flex flex-col px-6 pb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="flex-1 flex flex-col"
          >
            {/* Emoji */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
              className="text-8xl text-center mt-8 mb-6"
            >
              {current.emoji}
            </motion.div>

            {/* Text */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-[#2D1B35] dark:text-white mb-1">
                {current.title}
              </h1>
              <p className="text-[#F06292] font-semibold mb-3">
                {current.subtitle}
              </p>
              <p className="text-[#6B5B7A] dark:text-[#C9B4D8] text-sm leading-relaxed">
                {current.description}
              </p>
            </div>

            {/* Form Step */}
            {current.hasForm && (
              <div className="space-y-4 bg-white/80 dark:bg-[#241529]/80 backdrop-blur-xl rounded-3xl p-5 shadow-lg border border-white/50 dark:border-pink-900/20">
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-xs font-semibold text-[#A89AB8]">
                      Average Cycle Length
                    </label>
                    <span className="text-xs font-bold text-[#F06292]">
                      {cycleLength} days
                    </span>
                  </div>
                  <input
                    type="range"
                    min={21}
                    max={45}
                    value={cycleLength}
                    onChange={(e) => setCycleLength(Number(e.target.value))}
                    className="w-full"
                    style={{ accentColor: "#F06292" }}
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-xs font-semibold text-[#A89AB8]">
                      Average Period Length
                    </label>
                    <span className="text-xs font-bold text-[#F06292]">
                      {periodLength} days
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={10}
                    value={periodLength}
                    onChange={(e) => setPeriodLength(Number(e.target.value))}
                    className="w-full"
                    style={{ accentColor: "#F06292" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#A89AB8] mb-1.5">
                    Last Period Start Date
                  </label>
                  <input
                    type="date"
                    value={lastPeriod}
                    onChange={(e) => setLastPeriod(e.target.value)}
                    className="w-full p-3 rounded-2xl border-2 border-pink-100 dark:border-pink-900/30 bg-white dark:bg-[#241529] text-[#2D1B35] dark:text-white outline-none focus:border-[#F06292] transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Mode Step */}
            {current.hasMode && (
              <div className="space-y-3">
                {[
                  {
                    value: "tracking" as const,
                    label: "Regular Tracking",
                    desc: "Track cycles, symptoms & overall health",
                    emoji: "🌸",
                  },
                  {
                    value: "ttc" as const,
                    label: "Trying to Conceive",
                    desc: "Focus on fertility and ovulation tracking",
                    emoji: "🍀",
                  },
                  {
                    value: "pregnancy" as const,
                    label: "Pregnancy Mode",
                    desc: "Track pregnancy week by week",
                    emoji: "👶",
                  },
                ].map(({ value, label, desc, emoji }) => (
                  <motion.button
                    key={value}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setMode(value)}
                    className="w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left bg-white/70 dark:bg-[#241529]/70"
                    style={{
                      borderColor:
                        mode === value ? "#F06292" : "rgba(240,98,146,0.2)",
                      background:
                        mode === value ? "rgba(240,98,146,0.08)" : undefined,
                    }}
                  >
                    <span className="text-3xl">{emoji}</span>
                    <div className="flex-1">
                      <p className="font-bold text-[#2D1B35] dark:text-white">
                        {label}
                      </p>
                      <p className="text-xs text-[#A89AB8] mt-0.5">{desc}</p>
                    </div>
                    {mode === value && (
                      <div className="w-6 h-6 rounded-full bg-[#F06292] flex items-center justify-center">
                        <Check
                          className="w-3.5 h-3.5 text-white"
                          strokeWidth={3}
                        />
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>
            )}

            {/* Features preview (last step) */}
            {isLast && (
              <div className="grid grid-cols-2 gap-3 mt-4">
                {[
                  { emoji: "📅", label: "Cycle Tracking" },
                  { emoji: "💊", label: "Medications" },
                  { emoji: "😊", label: "Mood & Symptoms" },
                  { emoji: "💡", label: "AI Insights" },
                  { emoji: "💧", label: "Water & Sleep" },
                  { emoji: "❤️", label: "For Her Section" },
                ].map(({ emoji, label }, i) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    className="flex items-center gap-2 p-3 rounded-2xl bg-white/70 dark:bg-[#241529]/70 border border-pink-100/50 dark:border-pink-900/20"
                  >
                    <span className="text-xl">{emoji}</span>
                    <span className="text-sm font-semibold text-[#6B5B7A] dark:text-[#C9B4D8]">
                      {label}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="mt-8">
          <Button onClick={handleNext} fullWidth size="xl" disabled={saving}>
            {saving ? (
              "Saving..."
            ) : isLast ? (
              "🌸 Start My Journey"
            ) : (
              <>
                Continue <ArrowRight className="w-5 h-5" />
              </>
            )}
          </Button>
          {step > 0 && !isLast && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="w-full mt-3 text-center text-sm text-[#A89AB8] font-medium"
            >
              ← Back
            </button>
          )}
          {step === 0 && (
            <button
              onClick={() => navigate("home")}
              className="w-full mt-3 text-center text-sm text-[#A89AB8] font-medium"
            >
              Skip setup →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
