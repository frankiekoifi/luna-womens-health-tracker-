import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Salad, Plus, Flame, Check } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { dailyLogsApi } from "../../repositories/apiRepository";
import type { MealLog } from "../../types";

export const NutritionPage: React.FC = () => {
  const { todayLog, updateTodayLog, user } = useApp();
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newMeal, setNewMeal] = useState("");
  const [newCal, setNewCal] = useState("");
  const [newProtein, setNewProtein] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (todayLog?.meals) {
      setMeals(todayLog.meals);
    } else {
      setMeals([]);
    }
  }, [todayLog]);

  const totalCal = meals.reduce((s, m) => s + m.calories, 0);
  const totalProtein = meals.reduce((s, m) => s + m.protein, 0);
  const calGoal = 2000;
  const proteinGoal = 60;

  const addMeal = async () => {
    if (!newMeal || !newCal || !user) return;
    setSaving(true);

    const newMealObj: MealLog = {
      id: Date.now().toString(),
      name: newMeal,
      calories: Number(newCal),
      protein: Number(newProtein) || 0,
      time: new Date().toLocaleTimeString("en", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
      emoji: "🍽️",
    };

    const updatedMeals = [...meals, newMealObj];
    setMeals(updatedMeals);

    try {
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          meals: updatedMeals,
        });
      } else {
        await dailyLogsApi.create({
          log_date: new Date().toISOString().split("T")[0],
          meals: updatedMeals,
          user_id: user.id,
        });
      }
      updateTodayLog({ meals: updatedMeals });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error("Failed to save meal:", error);
    } finally {
      setSaving(false);
    }

    setNewMeal("");
    setNewCal("");
    setNewProtein("");
    setShowForm(false);
  };

  const removeMeal = async (id: string) => {
    const updatedMeals = meals.filter((m) => m.id !== id);
    setMeals(updatedMeals);

    try {
      if (todayLog?.id) {
        await dailyLogsApi.update(parseInt(todayLog.id), {
          meals: updatedMeals,
        });
      }
      updateTodayLog({ meals: updatedMeals });
    } catch (error) {
      console.error("Failed to remove meal:", error);
    }
  };

  const NutrientBar: React.FC<{
    label: string;
    value: number;
    goal: number;
    unit: string;
    color: string;
    emoji: string;
  }> = ({ label, value, goal, unit, color, emoji }) => (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-[#A89AB8] flex items-center gap-1">
          {emoji} {label}
        </span>
        <span className="font-bold" style={{ color }}>
          {value}
          <span className="text-[#A89AB8] font-normal">
            /{goal}
            {unit}
          </span>
        </span>
      </div>
      <div className="h-2 bg-pink-100 dark:bg-pink-900/30 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min((value / goal) * 100, 100)}%` }}
          transition={{ duration: 1 }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  );

  return (
    <AppLayout title="Nutrition" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-6"
          style={{
            background:
              "linear-gradient(135deg, rgba(102,187,106,0.2), rgba(240,98,146,0.1))",
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-green-100 flex items-center justify-center">
              <Salad className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <h2 className="font-bold text-[#2D1B35] dark:text-white">
                Today's Nutrition
              </h2>
              <p className="text-xs text-[#A89AB8]">
                {new Date().toLocaleDateString("en", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-white/60 dark:bg-black/20 rounded-2xl p-3 text-center">
              <Flame className="w-5 h-5 text-orange-400 mx-auto mb-1" />
              <p className="text-2xl font-bold text-orange-500">{totalCal}</p>
              <p className="text-xs text-[#A89AB8]">/ {calGoal} kcal</p>
            </div>
            <div className="bg-white/60 dark:bg-black/20 rounded-2xl p-3 text-center">
              <span className="text-xl">🥩</span>
              <p className="text-2xl font-bold text-red-400">{totalProtein}g</p>
              <p className="text-xs text-[#A89AB8]">/ {proteinGoal}g protein</p>
            </div>
          </div>

          <div className="space-y-3">
            <NutrientBar
              label="Calories"
              value={totalCal}
              goal={calGoal}
              unit="kcal"
              color="#FFA726"
              emoji="🔥"
            />
            <NutrientBar
              label="Protein"
              value={totalProtein}
              goal={proteinGoal}
              unit="g"
              color="#EF5350"
              emoji="🥩"
            />
          </div>
        </motion.div>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#2D1B35] dark:text-white">
              Today's Meals
            </h3>
            <Button size="sm" onClick={() => setShowForm(!showForm)}>
              <Plus className="w-3 h-3" />
              Add Meal
            </Button>
          </div>

          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mb-4 space-y-2 p-3 rounded-2xl bg-green-50 dark:bg-green-950/20"
            >
              <input
                value={newMeal}
                onChange={(e) => setNewMeal(e.target.value)}
                placeholder="Meal name"
                className="input-field text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={newCal}
                  onChange={(e) => setNewCal(e.target.value)}
                  placeholder="Calories"
                  type="number"
                  className="input-field text-sm"
                />
                <input
                  value={newProtein}
                  onChange={(e) => setNewProtein(e.target.value)}
                  placeholder="Protein (g)"
                  type="number"
                  className="input-field text-sm"
                />
              </div>
              <Button
                onClick={addMeal}
                size="sm"
                fullWidth
                disabled={!newMeal || !newCal || saving}
              >
                <Check className="w-3 h-3" /> {saving ? "Saving..." : "Add"}
              </Button>
            </motion.div>
          )}

          <div className="space-y-2">
            {meals.length === 0 ? (
              <p className="text-sm text-[#A89AB8] text-center py-4">
                No meals logged today
              </p>
            ) : (
              meals.map((meal, i) => (
                <motion.div
                  key={meal.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-green-50/50 dark:bg-green-950/10 group"
                >
                  <span className="text-2xl">{meal.emoji}</span>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-[#2D1B35] dark:text-white">
                      {meal.name}
                    </p>
                    <p className="text-xs text-[#A89AB8]">
                      {meal.time} · {meal.protein}g protein
                    </p>
                  </div>
                  <div className="text-right flex items-center gap-2">
                    <div>
                      <p className="font-bold text-sm text-orange-500">
                        {meal.calories}
                      </p>
                      <p className="text-[10px] text-[#A89AB8]">kcal</p>
                    </div>
                    <button
                      onClick={() => removeMeal(meal.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-600"
                    >
                      ✕
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </Card>

        {saved && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-green-50 dark:bg-green-950/30 border border-green-200"
          >
            <Check className="w-5 h-5 text-green-500" />
            <span className="font-bold text-green-600">Meal saved!</span>
          </motion.div>
        )}

        <Card gradient>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3 text-sm">
            🩸 Menstrual Nutrition Tips
          </h3>
          <div className="space-y-2">
            {[
              {
                emoji: "🥬",
                label: "Iron-rich foods",
                desc: "Spinach, lentils, red meat — replenish iron lost during menstruation",
              },
              {
                emoji: "🍫",
                label: "Dark chocolate",
                desc: "Magnesium helps reduce cramps and boost mood",
              },
              {
                emoji: "🐟",
                label: "Omega-3 fatty acids",
                desc: "Salmon, flaxseed — reduce inflammation and cramp severity",
              },
              {
                emoji: "🥦",
                label: "Calcium + Vitamin D",
                desc: "Broccoli, dairy — helps with PMS symptoms",
              },
            ].map(({ emoji, label, desc }, i) => (
              <div
                key={i}
                className="flex items-start gap-2 p-2 rounded-xl bg-white/50 dark:bg-black/10"
              >
                <span className="text-xl shrink-0">{emoji}</span>
                <div>
                  <p className="font-semibold text-xs text-[#2D1B35] dark:text-white">
                    {label}
                  </p>
                  <p className="text-[10px] text-[#A89AB8] leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
};

export default NutritionPage;
