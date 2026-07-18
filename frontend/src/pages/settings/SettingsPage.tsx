import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Moon,
  Sun,
  Bell,
  Globe,
  Shield,
  Database,
  Trash2,
  ChevronRight,
  Volume2,
  Fingerprint,
  Eye,
  Download,
  Upload,
  Check,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Heart } from "lucide-react";

interface ToggleProps {
  value: boolean;
  onChange: (v: boolean) => void;
  color?: string;
}

const Toggle: React.FC<ToggleProps> = ({
  value,
  onChange,
  color = "#F06292",
}) => (
  <motion.button
    onClick={() => onChange(!value)}
    className="relative w-11 h-6 rounded-full transition-colors shrink-0"
    style={{ background: value ? color : "#E8E0F0" }}
  >
    <motion.div
      animate={{ x: value ? 21 : 2 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
    />
  </motion.button>
);

const SettingRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  right?: React.ReactNode;
  onClick?: () => void;
  danger?: boolean;
}> = ({ icon, label, sublabel, right, onClick, danger }) => (
  <motion.button
    whileTap={{ scale: onClick ? 0.98 : 1 }}
    onClick={onClick}
    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-pink-50/50 dark:hover:bg-pink-950/10 transition-colors text-left"
  >
    <div
      className={`w-9 h-9 rounded-xl flex items-center justify-center ${danger ? "bg-red-50 dark:bg-red-950/30" : "bg-pink-50 dark:bg-pink-950/30"}`}
    >
      <span className={danger ? "text-red-400" : "text-[#F06292]"}>{icon}</span>
    </div>
    <div className="flex-1">
      <p
        className={`text-sm font-semibold ${danger ? "text-red-500" : "text-[#2D1B35] dark:text-white"}`}
      >
        {label}
      </p>
      {sublabel && <p className="text-xs text-[#A89AB8]">{sublabel}</p>}
    </div>
    {right || (onClick && <ChevronRight className="w-4 h-4 text-[#A89AB8]" />)}
  </motion.button>
);

export const SettingsPage: React.FC = () => {
  const { darkMode, toggleDarkMode, user, updateUser, logout } = useApp();
  const [notifications, setNotifications] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [soundEffects, setSoundEffects] = useState(true);
  const [language, setLanguage] = useState("English");

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to sign out?")) {
      await logout();
    }
  };

  return (
    <AppLayout title="Settings">
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {/* Profile Quick Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-950/30 dark:to-purple-950/30 border border-pink-100/50 dark:border-pink-900/20"
        >
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#F06292] to-[#CDB4DB] flex items-center justify-center text-white font-bold text-2xl shadow-md">
            {user?.name?.[0] || "S"}
          </div>
          <div className="flex-1">
            <p className="font-bold text-[#2D1B35] dark:text-white">
              {user?.name || "Sofia"}
            </p>
            <p className="text-xs text-[#A89AB8]">
              {user?.email || "sofia@luna.app"}
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-[#A89AB8]" />
        </motion.div>

        {/* Appearance */}
        <Card>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#A89AB8] mb-3">
            Appearance
          </p>
          <SettingRow
            icon={
              darkMode ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )
            }
            label="Dark Mode"
            sublabel={darkMode ? "Currently dark" : "Currently light"}
            right={
              <Toggle value={darkMode} onChange={() => toggleDarkMode()} />
            }
          />
          <SettingRow
            icon={<Globe className="w-4 h-4" />}
            label="Language"
            sublabel={language}
            right={
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="text-xs font-semibold text-[#F06292] bg-transparent outline-none"
                onClick={(e) => e.stopPropagation()}
              >
                <option>English</option>
                <option>Spanish</option>
                <option>French</option>
                <option>German</option>
                <option>Japanese</option>
              </select>
            }
          />
        </Card>

        {/* Notifications */}
        <Card>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#A89AB8] mb-3">
            Notifications
          </p>
          <SettingRow
            icon={<Bell className="w-4 h-4" />}
            label="Push Notifications"
            sublabel="Period, ovulation, medications"
            right={<Toggle value={notifications} onChange={setNotifications} />}
          />
          <SettingRow
            icon={<Volume2 className="w-4 h-4" />}
            label="Sound Effects"
            right={<Toggle value={soundEffects} onChange={setSoundEffects} />}
          />
        </Card>

        {/* Security */}
        <Card>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#A89AB8] mb-3">
            Security & Privacy
          </p>
          <SettingRow
            icon={<Fingerprint className="w-4 h-4" />}
            label="Biometric Lock"
            sublabel="Fingerprint or Face ID"
            right={
              <Toggle
                value={biometric}
                onChange={setBiometric}
                color="#CDB4DB"
              />
            }
          />
          <SettingRow
            icon={<Eye className="w-4 h-4" />}
            label="PIN Lock"
            sublabel="Set a 4-digit PIN"
          />
          <SettingRow
            icon={<Shield className="w-4 h-4" />}
            label="Data Encryption"
            sublabel="End-to-end encrypted"
            right={
              <span className="text-xs font-bold text-green-500">Active</span>
            }
          />
        </Card>

        {/* Cycle Settings */}
        <Card>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#A89AB8] mb-3">
            Cycle Settings
          </p>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-xs font-semibold text-[#A89AB8]">
                  Average Cycle Length
                </label>
                <span className="text-xs font-bold text-[#F06292]">
                  {user?.cycleLength || 28} days
                </span>
              </div>
              <input
                type="range"
                min={21}
                max={45}
                value={user?.cycleLength || 28}
                onChange={(e) =>
                  updateUser({ cycleLength: Number(e.target.value) })
                }
                className="w-full"
                style={{ accentColor: "#F06292" }}
              />
              <div className="flex justify-between text-[10px] text-[#A89AB8] mt-1">
                <span>21 days</span>
                <span>28 days</span>
                <span>45 days</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-xs font-semibold text-[#A89AB8]">
                  Average Period Length
                </label>
                <span className="text-xs font-bold text-[#F06292]">
                  {user?.periodLength || 5} days
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                value={user?.periodLength || 5}
                onChange={(e) =>
                  updateUser({ periodLength: Number(e.target.value) })
                }
                className="w-full"
                style={{ accentColor: "#F06292" }}
              />
              <div className="flex justify-between text-[10px] text-[#A89AB8] mt-1">
                <span>2 days</span>
                <span>5 days</span>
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
                value: "tracking" as const,
                label: "Regular Tracking",
                desc: "Track cycles, symptoms & health",
                emoji: "🌸",
              },
              {
                value: "ttc" as const,
                label: "Trying to Conceive",
                desc: "Focus on fertility & ovulation",
                emoji: "🍀",
              },
              {
                value: "pregnancy" as const,
                label: "Pregnancy Mode",
                desc: "Track pregnancy progress",
                emoji: "👶",
              },
            ].map(({ value, label, desc, emoji }) => (
              <motion.button
                key={value}
                whileTap={{ scale: 0.98 }}
                onClick={() => updateUser({ mode: value })}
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

        {/* Units */}
        <Card>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#A89AB8] mb-3">
            Units
          </p>
          <div className="flex gap-2">
            {["metric", "imperial"].map((unit) => (
              <button
                key={unit}
                onClick={() =>
                  updateUser({ units: unit as "metric" | "imperial" })
                }
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all"
                style={{
                  background:
                    user?.units === unit
                      ? "linear-gradient(135deg, #F06292, #E91E8C)"
                      : "rgba(240,98,146,0.1)",
                  color: user?.units === unit ? "white" : "#F06292",
                }}
              >
                {unit} {unit === "metric" ? "(kg, °C)" : "(lbs, °F)"}
              </button>
            ))}
          </div>
        </Card>

        {/* Data */}
        <Card>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#A89AB8] mb-3">
            Data Management
          </p>
          <SettingRow
            icon={<Download className="w-4 h-4" />}
            label="Export Data"
            sublabel="Download CSV or PDF report"
          />
          <SettingRow
            icon={<Upload className="w-4 h-4" />}
            label="Backup to Cloud"
            sublabel="Last backup: Never"
          />
          <SettingRow
            icon={<Database className="w-4 h-4" />}
            label="Restore Data"
          />
        </Card>

        {/* Danger Zone */}
        <Card>
          <p className="text-[10px] font-bold uppercase tracking-widest text-red-400 mb-3">
            Danger Zone
          </p>
          <SettingRow
            icon={<Trash2 className="w-4 h-4" />}
            label="Delete Account"
            sublabel="Permanently delete all data"
            danger
          />
          <SettingRow
            icon={<span className="text-sm">🚪</span>}
            label="Sign Out"
            onClick={handleLogout}
            danger
          />
        </Card>

        {/* Version */}
        <p className="text-center text-xs text-[#A89AB8] pb-4">
          Luna v1.0.0 · Made with 💕
        </p>
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
