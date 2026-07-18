import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Pill, Plus, Trash2, Clock, Check, X, Bell } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { medicationsApi } from "../../repositories/apiRepository";
import type { Medication } from "../../types";

const frequencyLabels: Record<string, string> = {
  daily: "Once daily",
  twice_daily: "Twice daily",
  weekly: "Weekly",
  as_needed: "As needed",
};

const frequencyColors: Record<string, string> = {
  daily: "#F06292",
  twice_daily: "#CDB4DB",
  weekly: "#FFA726",
  as_needed: "#66BB6A",
};

export const MedicationPage: React.FC = () => {
  const {
    medications,
    addMedication,
    toggleMedication,
    deleteMedication,
    user,
  } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState<Medication["frequency"]>("daily");
  const [reminderTime, setReminderTime] = useState("08:00");
  const [saving, setSaving] = useState(false);

  const handleAdd = async () => {
    if (!name || !dosage || !user) return;
    setSaving(true);

    try {
      const newMed = {
        name,
        dosage,
        frequency,
        reminderTime,
        startDate: new Date().toISOString().split("T")[0],
        active: true,
      };

      // Save to backend
      await medicationsApi.create({
        name: name,
        dosage: dosage,
        frequency: frequency,
        reminder_time: reminderTime,
        start_date: new Date().toISOString().split("T")[0],
        active: true,
        user_id: user.id,
      });

      // Update context - let context handle id and userId
      addMedication(newMed);

      setName("");
      setDosage("");
      setShowForm(false);
    } catch (error) {
      console.error("Failed to add medication:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    const med = medications.find((m) => m.id === id);
    if (!med) return;

    try {
      await medicationsApi.update(parseInt(id), { active: !med.active });
      toggleMedication(id);
    } catch (error) {
      console.error("Failed to toggle medication:", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await medicationsApi.delete(parseInt(id));
      deleteMedication(id);
    } catch (error) {
      console.error("Failed to delete medication:", error);
    }
  };

  const activeMeds = medications.filter((m) => m.active);
  const inactiveMeds = medications.filter((m) => !m.active);

  return (
    <AppLayout title="Medication" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <p className="text-sm text-[#A89AB8]">
              {activeMeds.length} active medication
              {activeMeds.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            size="sm"
            variant={showForm ? "secondary" : "primary"}
          >
            {showForm ? (
              <X className="w-4 h-4" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            {showForm ? "Cancel" : "Add Med"}
          </Button>
        </motion.div>

        {/* Add Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Card>
                <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4 flex items-center gap-2">
                  <Pill className="w-4 h-4 text-[#F06292]" />
                  Add New Medication
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#A89AB8] mb-1.5">
                      Medicine Name
                    </label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Iron Supplement"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#A89AB8] mb-1.5">
                      Dosage
                    </label>
                    <input
                      value={dosage}
                      onChange={(e) => setDosage(e.target.value)}
                      placeholder="e.g., 65mg, 1 tablet"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#A89AB8] mb-1.5">
                      Frequency
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {Object.entries(frequencyLabels).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            setFrequency(key as Medication["frequency"])
                          }
                          className="px-3 py-2 rounded-xl text-xs font-semibold transition-all"
                          style={{
                            background:
                              frequency === key
                                ? frequencyColors[key]
                                : `${frequencyColors[key]}15`,
                            color:
                              frequency === key
                                ? "white"
                                : frequencyColors[key],
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {frequency !== "as_needed" && (
                    <div>
                      <label className="block text-xs font-semibold text-[#A89AB8] mb-1.5">
                        <Bell className="w-3 h-3 inline mr-1" />
                        Reminder Time
                      </label>
                      <input
                        type="time"
                        value={reminderTime}
                        onChange={(e) => setReminderTime(e.target.value)}
                        className="input-field"
                      />
                    </div>
                  )}
                  <Button
                    onClick={handleAdd}
                    fullWidth
                    disabled={!name || !dosage || saving}
                  >
                    <Plus className="w-4 h-4" />
                    {saving ? "Adding..." : "Add Medication"}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Today's Schedule */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#F06292]" />
            Today's Schedule
          </h3>
          {activeMeds.length === 0 ? (
            <div className="text-center py-6">
              <Pill className="w-10 h-10 text-pink-200 mx-auto mb-2" />
              <p className="text-[#A89AB8] text-sm">No medications added</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeMeds.map((med, i) => (
                <motion.div
                  key={med.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-pink-50/50 dark:bg-pink-950/20 group"
                >
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                    style={{
                      background: `${frequencyColors[med.frequency]}20`,
                    }}
                  >
                    <Pill
                      className="w-5 h-5"
                      style={{ color: frequencyColors[med.frequency] }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-[#2D1B35] dark:text-white truncate">
                      {med.name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-[#A89AB8]">
                        {med.dosage}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-[#A89AB8]" />
                      <span className="text-xs text-[#A89AB8]">
                        {frequencyLabels[med.frequency]}
                      </span>
                      {med.reminderTime && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-[#A89AB8]" />
                          <span className="text-xs text-[#A89AB8] flex items-center gap-0.5">
                            <Clock className="w-3 h-3" />
                            {med.reminderTime}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleToggle(med.id)}
                      className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-950/40 flex items-center justify-center"
                    >
                      <Check className="w-4 h-4 text-green-500" />
                    </motion.button>
                    <button
                      onClick={() => handleDelete(med.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-full bg-red-100 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </Card>

        {/* Inactive */}
        {inactiveMeds.length > 0 && (
          <Card>
            <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3 text-sm">
              Past Medications
            </h3>
            <div className="space-y-2">
              {inactiveMeds.map((med) => (
                <div
                  key={med.id}
                  className="flex items-center gap-3 p-2 rounded-xl opacity-50"
                >
                  <Pill className="w-4 h-4 text-[#A89AB8]" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-[#6B5B7A] dark:text-[#C9B4D8] line-through">
                      {med.name}
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggle(med.id)}
                    className="text-xs text-[#F06292] font-semibold"
                  >
                    Restore
                  </button>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  );
};

export default MedicationPage;
