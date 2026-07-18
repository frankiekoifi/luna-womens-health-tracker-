import React, { useState } from "react";
import { motion } from "framer-motion";
import { Camera, Edit3, Check, Calendar, Heart, Moon } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";

export const ProfilePage: React.FC = () => {
  const { user, updateUser, logout } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [dob, setDob] = useState(user?.dateOfBirth || "");
  const [cycleLength, setCycleLength] = useState(user?.cycleLength || 29);
  const [periodLength, setPeriodLength] = useState(user?.periodLength || 5);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await updateUser({ name, dateOfBirth: dob, cycleLength, periodLength });
    setSaving(false);
    setEditing(false);
  };

  const stats = [
    { label: "Cycles", value: "8", color: "#F06292" },
    { label: "Days tracked", value: "142", color: "#CDB4DB" },
    {
      label: "Avg cycle",
      value: `${user?.cycleLength || 29}d`,
      color: "#42A5F5",
    },
    {
      label: "Avg period",
      value: `${user?.periodLength || 5}d`,
      color: "#66BB6A",
    },
  ];

  return (
    <AppLayout title="Profile" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        {/* Avatar & Name */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center py-6"
        >
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#F06292] to-[#CDB4DB] flex items-center justify-center text-white font-bold text-4xl shadow-xl shadow-pink-200/50">
              {user?.name?.[0] || "S"}
            </div>
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-white dark:bg-[#241529] shadow-md flex items-center justify-center border-2 border-pink-100 dark:border-pink-900/20"
            >
              <Camera className="w-3.5 h-3.5 text-[#F06292]" />
            </motion.button>
          </div>
          <h2 className="text-2xl font-bold text-[#2D1B35] dark:text-white">
            {user?.name || "Sofia"}
          </h2>
          <p className="text-sm text-[#A89AB8]">
            {user?.email || "sofia@luna.app"}
          </p>

          <div className="mt-3 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-pink-50 dark:bg-pink-950/30 text-[#F06292]">
              🌸 Regular Tracking
            </span>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2">
          {stats.map(({ label, value, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card padding="sm" className="text-center">
                <p className="text-xl font-bold" style={{ color }}>
                  {value}
                </p>
                <p className="text-[10px] text-[#A89AB8] mt-0.5">{label}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Personal Info */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#2D1B35] dark:text-white">
              Personal Info
            </h3>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => (editing ? handleSave() : setEditing(true))}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-50 dark:bg-pink-950/30 text-[#F06292] text-xs font-semibold"
              disabled={saving}
            >
              {editing ? (
                <Check className="w-3 h-3" />
              ) : (
                <Edit3 className="w-3 h-3" />
              )}
              {editing ? (saving ? "Saving..." : "Save") : "Edit"}
            </motion.button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#A89AB8] mb-1.5">
                Full Name
              </label>
              {editing ? (
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              ) : (
                <p className="text-sm font-semibold text-[#2D1B35] dark:text-white">
                  {user?.name || "—"}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A89AB8] mb-1.5">
                Date of Birth
              </label>
              {editing ? (
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="input-field"
                />
              ) : (
                <p className="text-sm font-semibold text-[#2D1B35] dark:text-white flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#A89AB8]" />
                  {user?.dateOfBirth || "—"}
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Cycle Settings */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4 flex items-center gap-2">
            <Moon className="w-4 h-4 text-[#F06292]" />
            Cycle Settings
          </h3>
          <div className="space-y-4">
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
                onChange={(e) => {
                  setCycleLength(Number(e.target.value));
                  updateUser({ cycleLength: Number(e.target.value) });
                }}
                className="w-full"
                style={{ accentColor: "#F06292" }}
              />
              <div className="flex justify-between text-[10px] text-[#A89AB8] mt-1">
                <span>21 days</span>
                <span>45 days</span>
              </div>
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
                onChange={(e) => {
                  setPeriodLength(Number(e.target.value));
                  updateUser({ periodLength: Number(e.target.value) });
                }}
                className="w-full"
                style={{ accentColor: "#F06292" }}
              />
              <div className="flex justify-between text-[10px] text-[#A89AB8] mt-1">
                <span>2 days</span>
                <span>10 days</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Mode Selection */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3 flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#F06292]" />
            Tracking Mode
          </h3>
          <div className="space-y-2">
            {[
              {
                value: "tracking",
                label: "Regular Tracking",
                desc: "Track cycles, symptoms & health",
                emoji: "🌸",
              },
              {
                value: "ttc",
                label: "Trying to Conceive",
                desc: "Focus on fertility & ovulation",
                emoji: "🍀",
              },
              {
                value: "pregnancy",
                label: "Pregnancy Mode",
                desc: "Track pregnancy progress",
                emoji: "👶",
              },
            ].map(({ value, label, desc, emoji }) => (
              <motion.button
                key={value}
                whileTap={{ scale: 0.98 }}
                onClick={() => updateUser({ mode: value as any })}
                className="w-full flex items-center gap-3 p-3 rounded-2xl border-2 transition-all text-left"
                style={{
                  borderColor: user?.mode === value ? "#F06292" : "transparent",
                  background:
                    user?.mode === value
                      ? "rgba(240,98,146,0.08)"
                      : "rgba(0,0,0,0.02)",
                }}
              >
                <span className="text-2xl">{emoji}</span>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-[#2D1B35] dark:text-white">
                    {label}
                  </p>
                  <p className="text-xs text-[#A89AB8]">{desc}</p>
                </div>
                {user?.mode === value && (
                  <div className="w-5 h-5 rounded-full bg-[#F06292] flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        </Card>

        {/* Logout */}
        <Button onClick={logout} variant="outline" fullWidth size="lg">
          Sign Out
        </Button>
      </div>
    </AppLayout>
  );
};

export default ProfilePage;
