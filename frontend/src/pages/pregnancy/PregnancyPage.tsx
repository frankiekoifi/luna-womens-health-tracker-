import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, Calendar, Check, Plus } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { pregnancyApi } from "../../repositories/apiRepository";
import { format, differenceInWeeks, addWeeks, parseISO } from "date-fns";

interface Appointment {
  id: string;
  title: string;
  date: string;
  done: boolean;
}

const babySize: Record<
  number,
  { fruit: string; size: string; weight: string }
> = {
  4: { fruit: "🌱", size: "Poppy seed", weight: "< 1g" },
  6: { fruit: "🫐", size: "Blueberry", weight: "< 1g" },
  8: { fruit: "🍓", size: "Raspberry", weight: "1g" },
  10: { fruit: "🍓", size: "Strawberry", weight: "4g" },
  12: { fruit: "🍋", size: "Lime", weight: "14g" },
  14: { fruit: "🍑", size: "Peach", weight: "43g" },
  16: { fruit: "🥑", size: "Avocado", weight: "100g" },
  18: { fruit: "🍠", size: "Sweet potato", weight: "190g" },
  20: { fruit: "🍌", size: "Banana", weight: "300g" },
  24: { fruit: "🌽", size: "Corn", weight: "600g" },
  28: { fruit: "🍆", size: "Eggplant", weight: "1kg" },
  32: { fruit: "🥦", size: "Jicama", weight: "1.7kg" },
  36: { fruit: "🥬", size: "Head of lettuce", weight: "2.6kg" },
  40: { fruit: "👶", size: "Full-term baby", weight: "3.4kg" },
};

const getBabyInfo = (week: number) => {
  const weeks = Object.keys(babySize)
    .map(Number)
    .sort((a, b) => a - b);
  for (let i = weeks.length - 1; i >= 0; i--) {
    if (week >= weeks[i]) return babySize[weeks[i]];
  }
  return babySize[4];
};

export const PregnancyPage: React.FC = () => {
  const { user } = useApp();
  const [dueDate, setDueDate] = useState(
    format(addWeeks(new Date(), 20), "yyyy-MM-dd"),
  );
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [currentWeek, setCurrentWeek] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadPregnancyData = async () => {
      try {
        const data = await pregnancyApi.get();
        if (data) {
          setDueDate(format(parseISO(data.due_date), "yyyy-MM-dd"));
          setAppointments(data.appointments || []);
          setCurrentWeek(data.current_week || 0);
        }
      } catch (error) {
        console.error("No pregnancy data found, showing defaults");
      } finally {
        setLoading(false);
      }
    };
    loadPregnancyData();
  }, []);

  const toggleAppointment = async (id: string) => {
    const updated = appointments.map((a) =>
      a.id === id ? { ...a, done: !a.done } : a,
    );
    setAppointments(updated);

    try {
      await pregnancyApi.update({
        appointments: updated,
        current_week: currentWeek,
        due_date: dueDate,
      });
    } catch (error) {
      console.error("Failed to update appointment:", error);
    }
  };

  const updatePregnancy = async (updates: any) => {
    setSaving(true);
    try {
      await pregnancyApi.create({
        due_date: dueDate,
        current_week: currentWeek,
        appointments: appointments,
        ...updates,
      });
    } catch (error) {
      console.error("Failed to save pregnancy data:", error);
    } finally {
      setSaving(false);
    }
  };

  const trimester =
    currentWeek <= 12 ? "1st" : currentWeek <= 27 ? "2nd" : "3rd";
  const progressPercent = Math.round((currentWeek / 40) * 100);
  const baby = getBabyInfo(currentWeek);

  const weeklyMilestones: Record<number, string> = {
    4: "Neural tube forming",
    8: "Heart is beating!",
    12: "All major organs formed",
    16: "Baby can hear sounds",
    20: "You may feel baby move!",
    24: "Viability milestone",
    28: "Eyes can open and close",
    32: "Bones are hardening",
    36: "Baby is almost ready!",
    40: "Full term — ready to meet you!",
  };

  const getMilestone = (week: number) => {
    const weeks = Object.keys(weeklyMilestones)
      .map(Number)
      .sort((a, b) => a - b);
    for (let i = weeks.length - 1; i >= 0; i--) {
      if (week >= weeks[i]) return weeklyMilestones[weeks[i]];
    }
    return "Growing beautifully!";
  };

  if (loading) {
    return (
      <AppLayout title="Pregnancy Mode" showBack>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-4xl mb-4">👶</div>
            <p className="text-[#A89AB8]">Loading...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Pregnancy Mode" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden p-6 text-center"
          style={{ background: "linear-gradient(135deg, #FCE4EC, #EDE7F6)" }}
        >
          <div className="dark:hidden">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-7xl mb-3"
            >
              {baby.fruit}
            </motion.div>
            <h2 className="text-2xl font-bold text-[#880E4F]">
              Week {currentWeek}
            </h2>
            <p className="text-pink-600 font-semibold">{trimester} Trimester</p>
            <p className="text-sm text-pink-500 mt-1">
              Your baby is the size of a <strong>{baby.size}</strong>
            </p>
            <p className="text-xs text-pink-400 mt-0.5">
              Weight: ~{baby.weight}
            </p>
            <div className="mt-4 p-3 rounded-2xl bg-white/60 text-sm text-pink-700 font-medium">
              ✨ {getMilestone(currentWeek)}
            </div>
          </div>
        </motion.div>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-[#2D1B35] dark:text-white">
              Pregnancy Progress
            </h3>
            <span className="text-sm font-bold text-[#F06292]">
              {progressPercent}%
            </span>
          </div>
          <div className="h-4 bg-pink-100 dark:bg-pink-900/30 rounded-full overflow-hidden mb-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-[#F06292] to-[#CDB4DB] relative"
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white shadow-md border-2 border-[#F06292]" />
            </motion.div>
          </div>
          <div className="flex justify-between text-xs text-[#A89AB8]">
            <span>Week 1</span>
            <span className="text-[#F06292] font-semibold">
              Week {currentWeek} now
            </span>
            <span>Week 40</span>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4">
            {[
              {
                label: "Current Week",
                value: `${currentWeek}`,
                color: "#F06292",
              },
              {
                label: "Weeks Left",
                value: `${Math.max(0, 40 - currentWeek)}`,
                color: "#CDB4DB",
              },
              {
                label: "Due Date",
                value: format(parseISO(dueDate), "MMM d"),
                color: "#66BB6A",
              },
            ].map(({ label, value, color }) => (
              <div
                key={label}
                className="text-center p-3 rounded-2xl"
                style={{ background: `${color}15` }}
              >
                <p className="text-lg font-bold" style={{ color }}>
                  {value}
                </p>
                <p className="text-[10px] text-[#A89AB8]">{label}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
            Trimester Timeline
          </h3>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-pink-100 dark:bg-pink-900/30" />
            {[
              {
                tri: "1st",
                weeks: "Weeks 1–12",
                emoji: "🌱",
                desc: "Organ development",
                active: trimester === "1st",
              },
              {
                tri: "2nd",
                weeks: "Weeks 13–27",
                emoji: "🌸",
                desc: "Movement & growth",
                active: trimester === "2nd",
              },
              {
                tri: "3rd",
                weeks: "Weeks 28–40",
                emoji: "👶",
                desc: "Preparation for birth",
                active: trimester === "3rd",
              },
            ].map(({ tri, weeks, emoji, desc, active }, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15 }}
                className="flex items-center gap-4 pl-8 mb-4 relative"
              >
                <div
                  className={`absolute left-2.5 w-3 h-3 rounded-full border-2 ${active ? "bg-[#F06292] border-[#F06292]" : "bg-white border-pink-200"}`}
                />
                <div
                  className={`flex-1 p-3 rounded-2xl ${active ? "bg-pink-50 dark:bg-pink-950/30" : ""}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{emoji}</span>
                    <div>
                      <p className="font-bold text-sm text-[#2D1B35] dark:text-white">
                        {tri} Trimester {active && "← You are here"}
                      </p>
                      <p className="text-xs text-[#A89AB8]">
                        {weeks} · {desc}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#2D1B35] dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#F06292]" />
              Appointments
            </h3>
            <button className="flex items-center gap-1 text-xs text-[#F06292] font-semibold">
              <Plus className="w-3 h-3" />
              Add
            </button>
          </div>
          <div className="space-y-2">
            {appointments.length === 0 ? (
              <p className="text-sm text-[#A89AB8] text-center py-4">
                No appointments scheduled
              </p>
            ) : (
              appointments.map((apt, i) => (
                <motion.div
                  key={apt.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-3 p-3 rounded-xl"
                  style={{
                    background: apt.done
                      ? "rgba(102,187,106,0.08)"
                      : "rgba(240,98,146,0.05)",
                  }}
                >
                  <button
                    onClick={() => toggleAppointment(apt.id)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${apt.done ? "bg-green-400 border-green-400" : "border-pink-200"}`}
                  >
                    {apt.done && (
                      <Check className="w-3 h-3 text-white" strokeWidth={3} />
                    )}
                  </button>
                  <div className="flex-1">
                    <p
                      className={`font-semibold text-sm ${apt.done ? "line-through text-[#A89AB8]" : "text-[#2D1B35] dark:text-white"}`}
                    >
                      {apt.title}
                    </p>
                    <p className="text-xs text-[#A89AB8]">
                      {format(parseISO(apt.date), "MMM d, yyyy")}
                    </p>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </Card>

        <Card gradient>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3 flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#F06292] fill-[#F06292]" />
            Week {currentWeek} Tips
          </h3>
          <div className="space-y-2">
            {[
              { emoji: "🥗", tip: "Focus on iron-rich foods and folic acid" },
              {
                emoji: "💧",
                tip: "Stay hydrated — aim for 10 cups of water daily",
              },
              { emoji: "🧘", tip: "Gentle prenatal yoga helps with back pain" },
              {
                emoji: "😴",
                tip: "Sleep on your left side for better circulation",
              },
            ].map(({ emoji, tip }, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span>{emoji}</span>
                <span className="text-[#6B5B7A] dark:text-[#C9B4D8]">
                  {tip}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
};

export default PregnancyPage;
