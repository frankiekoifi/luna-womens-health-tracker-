import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Plus,
  Trash2,
  Bell,
  Camera,
  Star,
  MessageCircleHeart,
  CalendarHeart,
  Sparkles,
  Check,
  X,
  Flame,
} from "lucide-react";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { format, addDays, differenceInDays } from "date-fns";
import { useApp } from "../../context/AppContext";
import { forHerApi } from "../../repositories/apiRepository";

// ─── Types ───────────────────────────────────────────────────────────────────

interface LoveNote {
  id: string;
  message: string;
  scheduledDate: string;
  sent: boolean;
  emoji: string;
}

interface SurpriseMessage {
  id: string;
  message: string;
  triggered: boolean;
}

interface SpecialDate {
  id: string;
  label: string;
  date: string;
  type: "anniversary" | "birthday" | "gift" | "flower" | "custom";
  emoji: string;
  reminder: number;
}

interface ComfortItem {
  id: string;
  label: string;
  emoji: string;
  checked: boolean;
  category: "food" | "comfort" | "entertainment" | "care";
}

interface Memory {
  id: string;
  title: string;
  date: string;
  note: string;
  emoji: string;
  milestone: boolean;
}

type Tab = "notes" | "surprises" | "dates" | "comfort" | "memories";

export const ForHerPage: React.FC = () => {
  const { user } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>("notes");
  const [loveNotes, setLoveNotes] = useState<LoveNote[]>([]);
  const [surprises, setSurprises] = useState<SurpriseMessage[]>([]);
  const [specialDates, setSpecialDates] = useState<SpecialDate[]>([]);
  const [comfortItems, setComfortItems] = useState<ComfortItem[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [showDateForm, setShowDateForm] = useState(false);
  const [showMemoryForm, setShowMemoryForm] = useState(false);
  const [showSurprisePopup, setShowSurprisePopup] =
    useState<SurpriseMessage | null>(null);
  const [newNoteMsg, setNewNoteMsg] = useState("");
  const [newNoteDate, setNewNoteDate] = useState(
    format(addDays(new Date(), 1), "yyyy-MM-dd"),
  );
  const [newNoteEmoji, setNewNoteEmoji] = useState("💌");
  const [newDateLabel, setNewDateLabel] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newDateType, setNewDateType] =
    useState<SpecialDate["type"]>("anniversary");
  const [newMemTitle, setNewMemTitle] = useState("");
  const [newMemDate, setNewMemDate] = useState(
    format(new Date(), "yyyy-MM-dd"),
  );
  const [newMemNote, setNewMemNote] = useState("");
  const [newMemEmoji, setNewMemEmoji] = useState("💕");
  const [newMemMilestone, setNewMemMilestone] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);

  // Load data from backend
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await forHerApi.getAll();
        setLoveNotes(data.loveNotes || []);
        setSurprises(data.surprises || []);
        setSpecialDates(data.specialDates || []);
        setComfortItems(data.comfortItems || []);
        setMemories(data.memories || []);
      } catch (error) {
        console.error("Failed to load For Her data:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const tabs: { id: Tab; label: string; emoji: string; count?: number }[] = [
    {
      id: "notes",
      label: "Love Notes",
      emoji: "💌",
      count: loveNotes.filter((n) => !n.sent).length,
    },
    { id: "surprises", label: "Surprises", emoji: "✨" },
    {
      id: "dates",
      label: "Reminders",
      emoji: "📅",
      count: specialDates.filter(
        (d) => differenceInDays(new Date(d.date), new Date()) <= d.reminder,
      ).length,
    },
    {
      id: "comfort",
      label: "Comfort Kit",
      emoji: "🛋️",
      count: comfortItems.filter((c) => c.checked).length,
    },
    { id: "memories", label: "Memories", emoji: "📸", count: memories.length },
  ];

  const handleSurprise = async (s: SurpriseMessage) => {
    setShowSurprisePopup(s);
    const updated = surprises.map((m) =>
      m.id === s.id ? { ...m, triggered: true } : m,
    );
    setSurprises(updated);

    try {
      await forHerApi.update(parseInt(s.id), { triggered: true });
    } catch (error) {
      console.error("Failed to update surprise:", error);
    }
  };

  const addLoveNote = async () => {
    if (!newNoteMsg.trim()) return;
    const newNote: LoveNote = {
      id: Date.now().toString(),
      message: newNoteMsg,
      scheduledDate: newNoteDate,
      sent: false,
      emoji: newNoteEmoji,
    };
    setLoveNotes((prev) => [...prev, newNote]);

    try {
      await forHerApi.create({
        type: "love_note",
        id: newNote.id,
        message: newNote.message,
        scheduledDate: newNote.scheduledDate,
        sent: newNote.sent,
        emoji: newNote.emoji,
      });
    } catch (error) {
      console.error("Failed to save love note:", error);
    }

    setNewNoteMsg("");
    setShowNoteForm(false);
  };

  const addSpecialDate = async () => {
    if (!newDateLabel || !newDate) return;
    const newDateObj: SpecialDate = {
      id: Date.now().toString(),
      label: newDateLabel,
      date: newDate,
      type: newDateType,
      emoji:
        newDateType === "anniversary"
          ? "💍"
          : newDateType === "birthday"
            ? "🎂"
            : newDateType === "flower"
              ? "💐"
              : newDateType === "gift"
                ? "🎁"
                : "📅",
      reminder: 7,
    };
    setSpecialDates((prev) => [...prev, newDateObj]);

    try {
      await forHerApi.create({
        ...newDateObj,
      });
    } catch (error) {
      console.error("Failed to save special date:", error);
    }

    setNewDateLabel("");
    setNewDate("");
    setShowDateForm(false);
  };

  const addMemory = async () => {
    if (!newMemTitle) return;
    const newMemory: Memory = {
      id: Date.now().toString(),
      title: newMemTitle,
      date: newMemDate,
      note: newMemNote,
      emoji: newMemEmoji,
      milestone: newMemMilestone,
    };
    setMemories((prev) => [newMemory, ...prev]);

    try {
      await forHerApi.create({
        type: "memory",
        id: newMemory.id,
        title: newMemory.title,
        date: newMemory.date,
        note: newMemory.note,
        emoji: newMemory.emoji,
        milestone: newMemory.milestone,
      });
    } catch (error) {
      console.error("Failed to save memory:", error);
    }

    setNewMemTitle("");
    setNewMemNote("");
    setShowMemoryForm(false);
    setConfettiActive(true);
    setTimeout(() => setConfettiActive(false), 3000);
  };

  const toggleComfort = async (id: string) => {
    const updated = comfortItems.map((c) =>
      c.id === id ? { ...c, checked: !c.checked } : c,
    );
    setComfortItems(updated);
    const item = updated.find((c) => c.id === id);
    if (item) {
      try {
        await forHerApi.update(parseInt(id), { checked: item.checked });
      } catch (error) {
        console.error("Failed to update comfort item:", error);
      }
    }
  };

  const deleteLoveNote = async (id: string) => {
    setLoveNotes((prev) => prev.filter((n) => n.id !== id));
    try {
      await forHerApi.delete(parseInt(id));
    } catch (error) {
      console.error("Failed to delete love note:", error);
    }
  };

  const deleteSpecialDate = async (id: string) => {
    setSpecialDates((prev) => prev.filter((d) => d.id !== id));
    try {
      await forHerApi.delete(parseInt(id));
    } catch (error) {
      console.error("Failed to delete special date:", error);
    }
  };

  const deleteMemory = async (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
    try {
      await forHerApi.delete(parseInt(id));
    } catch (error) {
      console.error("Failed to delete memory:", error);
    }
  };

  const checkedCount = comfortItems.filter((c) => c.checked).length;

  if (loading) {
    return (
      <AppLayout title="For Her ❤️" showBack>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-4xl mb-4">💕</div>
            <p className="text-[#A89AB8]">Loading...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="For Her ❤️" showBack>
      {/* Surprise Message Popup */}
      <AnimatePresence>
        {showSurprisePopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
            style={{
              background: "rgba(0,0,0,0.5)",
              backdropFilter: "blur(8px)",
            }}
          >
            <motion.div
              initial={{ scale: 0.5, y: 100 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.5, y: 100 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="bg-white dark:bg-[#241529] rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1], rotate: [-10, 10, -10, 0] }}
                transition={{ duration: 0.6 }}
                className="text-6xl mb-4"
              >
                💝
              </motion.div>
              <h3 className="text-xl font-bold text-[#2D1B35] dark:text-white mb-3">
                A Message For You
              </h3>
              <p className="text-[#6B5B7A] dark:text-[#C9B4D8] leading-relaxed mb-6 italic">
                "{showSurprisePopup.message}"
              </p>
              <p className="text-xs text-[#A89AB8] mb-4">— Sent with love ❤️</p>
              <Button onClick={() => setShowSurprisePopup(null)} fullWidth>
                <Heart className="w-4 h-4 fill-white" />
                Thank you! 💕
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confetti */}
      {confettiActive && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {Array.from({ length: 30 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{
                y: -20,
                x: Math.random() * window.innerWidth,
                opacity: 1,
              }}
              animate={{
                y: window.innerHeight + 50,
                x: Math.random() * window.innerWidth,
                opacity: 0,
                rotate: Math.random() * 720,
              }}
              transition={{
                duration: 2 + Math.random() * 1.5,
                delay: Math.random() * 0.5,
              }}
              className="absolute text-2xl"
            >
              {
                ["💕", "🌸", "✨", "💫", "🌟", "💖"][
                  Math.floor(Math.random() * 6)
                ]
              }
            </motion.div>
          ))}
        </div>
      )}

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        {/* Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-rose-400 via-pink-500 to-purple-500 opacity-90" />
          <div className="absolute inset-0 opacity-20">
            {["💕", "🌸", "✨", "💫", "🌺", "💝", "⭐", "🌙"].map((em, i) => (
              <motion.span
                key={i}
                animate={{ y: [0, -15, 0], opacity: [0.5, 1, 0.5] }}
                transition={{
                  duration: 2 + i * 0.3,
                  repeat: Infinity,
                  delay: i * 0.4,
                }}
                className="absolute text-2xl"
                style={{
                  left: `${10 + i * 12}%`,
                  top: `${10 + (i % 3) * 30}%`,
                }}
              >
                {em}
              </motion.span>
            ))}
          </div>
          <div className="relative p-6 text-white">
            <div className="flex items-center gap-3 mb-2">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Heart className="w-8 h-8 fill-white" />
              </motion.div>
              <h2 className="text-2xl font-bold">For Her ❤️</h2>
            </div>
            <p className="text-white/85 text-sm leading-relaxed">
              A space dedicated to showing her how much you care. Love notes,
              surprises, and all the little things that matter.
            </p>
            <div className="flex gap-3 mt-4">
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-3 py-2 text-center">
                <p className="text-xl font-bold">{loveNotes.length}</p>
                <p className="text-[10px] opacity-80">Notes</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-3 py-2 text-center">
                <p className="text-xl font-bold">
                  {memories.filter((m) => m.milestone).length}
                </p>
                <p className="text-[10px] opacity-80">Milestones</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-3 py-2 text-center">
                <p className="text-xl font-bold">{specialDates.length}</p>
                <p className="text-[10px] opacity-80">Reminders</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {tabs.map((tab) => (
            <motion.button
              key={tab.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all shrink-0 relative"
              style={{
                background:
                  activeTab === tab.id
                    ? "linear-gradient(135deg, #F06292, #E91E8C)"
                    : "rgba(240,98,146,0.1)",
                color: activeTab === tab.id ? "white" : "#F06292",
              }}
            >
              {tab.emoji} {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span
                  className={`w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center ${activeTab === tab.id ? "bg-white text-[#F06292]" : "bg-[#F06292] text-white"}`}
                >
                  {tab.count}
                </span>
              )}
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* ── LOVE NOTES ── */}
          {activeTab === "notes" && (
            <motion.div
              key="notes"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#A89AB8]">
                  Schedule heartfelt messages
                </p>
                <Button
                  size="sm"
                  onClick={() => setShowNoteForm(!showNoteForm)}
                >
                  {showNoteForm ? (
                    <X className="w-3 h-3" />
                  ) : (
                    <Plus className="w-3 h-3" />
                  )}
                  {showNoteForm ? "Cancel" : "New Note"}
                </Button>
              </div>

              <AnimatePresence>
                {showNoteForm && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <Card style={{ borderColor: "#F06292", borderWidth: 2 }}>
                      <h4 className="font-bold text-[#2D1B35] dark:text-white mb-3 flex items-center gap-2">
                        <MessageCircleHeart className="w-4 h-4 text-[#F06292]" />
                        Write a Love Note
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <label className="text-xs font-semibold text-[#A89AB8] mb-1.5 block">
                            Choose Emoji
                          </label>
                          <div className="flex gap-2 flex-wrap">
                            {[
                              "💌",
                              "🌸",
                              "🌙",
                              "💕",
                              "✨",
                              "🥰",
                              "💝",
                              "🌺",
                            ].map((em) => (
                              <button
                                key={em}
                                onClick={() => setNewNoteEmoji(em)}
                                className={`text-2xl p-1.5 rounded-xl transition-all ${newNoteEmoji === em ? "bg-pink-100 dark:bg-pink-950/40 scale-110" : ""}`}
                              >
                                {em}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-[#A89AB8] mb-1.5 block">
                            Your Message
                          </label>
                          <textarea
                            value={newNoteMsg}
                            onChange={(e) => setNewNoteMsg(e.target.value)}
                            placeholder="Write something beautiful from the heart..."
                            rows={3}
                            className="input-field resize-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-[#A89AB8] mb-1.5 block">
                            📅 Schedule for
                          </label>
                          <input
                            type="date"
                            value={newNoteDate}
                            onChange={(e) => setNewNoteDate(e.target.value)}
                            className="input-field"
                          />
                        </div>
                        <Button
                          onClick={addLoveNote}
                          fullWidth
                          disabled={!newNoteMsg.trim()}
                        >
                          <Heart className="w-4 h-4 fill-white" />
                          Schedule Note
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-3">
                {loveNotes.map((note, i) => {
                  const daysUntil = differenceInDays(
                    new Date(note.scheduledDate),
                    new Date(),
                  );
                  return (
                    <motion.div
                      key={note.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                    >
                      <Card className="relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#F06292] to-[#CDB4DB] rounded-l-xl" />
                        <div className="pl-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">{note.emoji}</span>
                              <div>
                                <p className="text-xs font-semibold text-[#F06292]">
                                  {daysUntil === 0
                                    ? "🎉 Sending today!"
                                    : daysUntil > 0
                                      ? `📅 In ${daysUntil} day${daysUntil !== 1 ? "s" : ""}`
                                      : "✓ Sent"}
                                </p>
                                <p className="text-[10px] text-[#A89AB8]">
                                  {format(
                                    new Date(note.scheduledDate),
                                    "MMM d, yyyy",
                                  )}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => deleteLoveNote(note.id)}
                              className="text-[#A89AB8] hover:text-red-400 transition-colors p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-sm text-[#6B5B7A] dark:text-[#C9B4D8] mt-2 leading-relaxed italic">
                            "{note.message}"
                          </p>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ── SURPRISES ── */}
          {activeTab === "surprises" && (
            <motion.div
              key="surprises"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <Card gradient>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F06292] to-[#CDB4DB] flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-[#2D1B35] dark:text-white">
                      Surprise Her!
                    </p>
                    <p className="text-xs text-[#A89AB8]">
                      Send an unexpected message of love
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#6B5B7A] dark:text-[#C9B4D8] mb-4 leading-relaxed">
                  Tap any message below to send it as a surprise. She'll receive
                  a beautiful pop-up with your loving words. 💕
                </p>
              </Card>

              <div className="space-y-3">
                {surprises.map((s, i) => (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <Card
                      onClick={() => !s.triggered && handleSurprise(s)}
                      className={`group transition-all ${s.triggered ? "opacity-50" : "cursor-pointer hover:shadow-lg"}`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${s.triggered ? "bg-green-50" : "bg-pink-50 dark:bg-pink-950/30"}`}
                        >
                          {s.triggered ? (
                            <Check className="w-5 h-5 text-green-500" />
                          ) : (
                            <MessageCircleHeart className="w-5 h-5 text-[#F06292]" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-[#6B5B7A] dark:text-[#C9B4D8] leading-relaxed italic">
                            "{s.message}"
                          </p>
                          {s.triggered && (
                            <p className="text-xs text-green-500 font-semibold mt-1">
                              ✓ Sent with love
                            </p>
                          )}
                          {!s.triggered && (
                            <motion.p
                              initial={{ opacity: 0 }}
                              className="text-xs text-[#F06292] font-semibold mt-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              Tap to send this surprise 💝
                            </motion.p>
                          )}
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── DATES & REMINDERS ── */}
          {activeTab === "dates" && (
            <motion.div
              key="dates"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#A89AB8]">
                  Never miss an important day
                </p>
                <Button
                  size="sm"
                  onClick={() => setShowDateForm(!showDateForm)}
                >
                  {showDateForm ? (
                    <X className="w-3 h-3" />
                  ) : (
                    <Plus className="w-3 h-3" />
                  )}
                  {showDateForm ? "Cancel" : "Add Date"}
                </Button>
              </div>

              <AnimatePresence>
                {showDateForm && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <Card style={{ borderColor: "#F06292", borderWidth: 2 }}>
                      <h4 className="font-bold text-[#2D1B35] dark:text-white mb-3">
                        Add Special Date
                      </h4>
                      <div className="space-y-3">
                        <div className="flex gap-2 flex-wrap">
                          {(
                            [
                              "anniversary",
                              "birthday",
                              "gift",
                              "flower",
                              "custom",
                            ] as const
                          ).map((type) => (
                            <button
                              key={type}
                              onClick={() => setNewDateType(type)}
                              className="px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all"
                              style={{
                                background:
                                  newDateType === type
                                    ? "linear-gradient(135deg,#F06292,#E91E8C)"
                                    : "rgba(240,98,146,0.1)",
                                color:
                                  newDateType === type ? "white" : "#F06292",
                              }}
                            >
                              {type === "anniversary"
                                ? "💍"
                                : type === "birthday"
                                  ? "🎂"
                                  : type === "gift"
                                    ? "🎁"
                                    : type === "flower"
                                      ? "💐"
                                      : "📅"}{" "}
                              {type}
                            </button>
                          ))}
                        </div>
                        <input
                          value={newDateLabel}
                          onChange={(e) => setNewDateLabel(e.target.value)}
                          placeholder="Label (e.g. Our Anniversary)"
                          className="input-field"
                        />
                        <input
                          type="date"
                          value={newDate}
                          onChange={(e) => setNewDate(e.target.value)}
                          className="input-field"
                        />
                        <Button
                          onClick={addSpecialDate}
                          fullWidth
                          disabled={!newDateLabel || !newDate}
                        >
                          <CalendarHeart className="w-4 h-4" />
                          Add Reminder
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-3">
                {specialDates
                  .sort(
                    (a, b) =>
                      differenceInDays(new Date(a.date), new Date()) -
                      differenceInDays(new Date(b.date), new Date()),
                  )
                  .map((d, i) => {
                    const daysUntil = differenceInDays(
                      new Date(d.date),
                      new Date(),
                    );
                    const isUrgent = daysUntil <= d.reminder && daysUntil >= 0;
                    const isPast = daysUntil < 0;
                    return (
                      <motion.div
                        key={d.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                      >
                        <Card
                          className={
                            isUrgent
                              ? "ring-2 ring-[#F06292] ring-offset-1"
                              : ""
                          }
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${isUrgent ? "bg-pink-100 dark:bg-pink-950/40" : "bg-pink-50 dark:bg-pink-950/20"}`}
                            >
                              {d.emoji}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-sm text-[#2D1B35] dark:text-white">
                                  {d.label}
                                </p>
                                {isUrgent && (
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#F06292] text-white">
                                    Soon!
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#A89AB8]">
                                {format(new Date(d.date), "MMMM d, yyyy")}
                              </p>
                              <p
                                className="text-xs font-semibold mt-0.5"
                                style={{
                                  color: isPast
                                    ? "#A89AB8"
                                    : isUrgent
                                      ? "#F06292"
                                      : "#66BB6A",
                                }}
                              >
                                {isPast
                                  ? `${Math.abs(daysUntil)} days ago`
                                  : daysUntil === 0
                                    ? "🎉 Today!"
                                    : `${daysUntil} days away`}
                              </p>
                            </div>
                            <button
                              onClick={() => deleteSpecialDate(d.id)}
                              className="text-[#A89AB8] hover:text-red-400 transition-colors p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {isUrgent && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              className="mt-3 pt-3 border-t border-pink-100 dark:border-pink-900/20"
                            >
                              <p className="text-xs font-semibold text-[#F06292] flex items-center gap-1">
                                <Bell className="w-3 h-3" />
                                {d.type === "flower"
                                  ? "Time to order flowers! 💐"
                                  : d.type === "gift"
                                    ? "Time to get a gift! 🎁"
                                    : d.type === "birthday"
                                      ? "Don't forget her birthday! 🎂"
                                      : "This special day is coming up! 💕"}
                              </p>
                            </motion.div>
                          )}
                        </Card>
                      </motion.div>
                    );
                  })}
              </div>
            </motion.div>
          )}

          {/* ── COMFORT KIT ── */}
          {activeTab === "comfort" && (
            <motion.div
              key="comfort"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Progress */}
              <Card gradient>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-[#2D1B35] dark:text-white flex items-center gap-2">
                    <Flame className="w-4 h-4 text-[#F06292]" />
                    Comfort Checklist
                  </h3>
                  <span className="text-sm font-bold text-[#F06292]">
                    {checkedCount}/{comfortItems.length}
                  </span>
                </div>
                <div className="h-2 bg-pink-100 dark:bg-pink-900/30 rounded-full overflow-hidden mb-2">
                  <motion.div
                    animate={{
                      width: `${(checkedCount / comfortItems.length) * 100}%`,
                    }}
                    transition={{ duration: 0.5 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#F06292] to-[#CDB4DB]"
                  />
                </div>
                <p className="text-xs text-[#A89AB8]">
                  {checkedCount === comfortItems.length
                    ? "🎉 Everything ready! You're amazing!"
                    : `${comfortItems.length - checkedCount} items left to prepare`}
                </p>
              </Card>

              {/* Category groups */}
              {(["food", "care", "comfort", "entertainment"] as const).map(
                (cat) => {
                  const catItems = comfortItems.filter(
                    (c) => c.category === cat,
                  );
                  const catEmojis = {
                    food: "🍽️",
                    care: "💝",
                    comfort: "🛋️",
                    entertainment: "🎬",
                  };
                  const catLabels = {
                    food: "Food & Drinks",
                    care: "Care & Health",
                    comfort: "Comfort Items",
                    entertainment: "Entertainment",
                  };
                  if (catItems.length === 0) return null;
                  return (
                    <Card key={cat}>
                      <h4 className="font-bold text-sm text-[#2D1B35] dark:text-white mb-3 flex items-center gap-2">
                        {catEmojis[cat]} {catLabels[cat]}
                      </h4>
                      <div className="space-y-2">
                        {catItems.map((item, i) => (
                          <motion.button
                            key={item.id}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => toggleComfort(item.id)}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-pink-50/50 dark:hover:bg-pink-950/10 transition-colors text-left"
                          >
                            <div
                              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${item.checked ? "bg-[#F06292] border-[#F06292]" : "border-[#E8E0F0] dark:border-[#3D2850]"}`}
                            >
                              {item.checked && (
                                <Check
                                  className="w-3.5 h-3.5 text-white"
                                  strokeWidth={3}
                                />
                              )}
                            </div>
                            <span className="text-xl">{item.emoji}</span>
                            <span
                              className={`text-sm flex-1 ${item.checked ? "line-through text-[#A89AB8]" : "text-[#2D1B35] dark:text-white"} font-medium`}
                            >
                              {item.label}
                            </span>
                          </motion.button>
                        ))}
                      </div>
                    </Card>
                  );
                },
              )}

              {checkedCount >= Math.floor(comfortItems.length * 0.7) &&
                comfortItems.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 rounded-2xl text-center"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(240,98,146,0.15), rgba(205,180,219,0.15))",
                    }}
                  >
                    <p className="text-2xl mb-2">🌟</p>
                    <p className="font-bold text-[#F06292]">
                      You're an incredible partner!
                    </p>
                    <p className="text-xs text-[#A89AB8] mt-1">
                      She's lucky to have someone who cares this much 💕
                    </p>
                  </motion.div>
                )}
            </motion.div>
          )}

          {/* ── MEMORIES ── */}
          {activeTab === "memories" && (
            <motion.div
              key="memories"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#A89AB8]">
                  Your shared journey together
                </p>
                <Button
                  size="sm"
                  onClick={() => setShowMemoryForm(!showMemoryForm)}
                >
                  {showMemoryForm ? (
                    <X className="w-3 h-3" />
                  ) : (
                    <Camera className="w-3 h-3" />
                  )}
                  {showMemoryForm ? "Cancel" : "Add Memory"}
                </Button>
              </div>

              <AnimatePresence>
                {showMemoryForm && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <Card style={{ borderColor: "#F06292", borderWidth: 2 }}>
                      <h4 className="font-bold text-[#2D1B35] dark:text-white mb-3 flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        Add a Memory
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <label className="text-xs font-semibold text-[#A89AB8] mb-1.5 block">
                            Choose Emoji
                          </label>
                          <div className="flex gap-2 flex-wrap">
                            {[
                              "💕",
                              "🏖️",
                              "🌙",
                              "🎉",
                              "🌺",
                              "💫",
                              "🎂",
                              "✈️",
                              "🏠",
                              "🌟",
                            ].map((em) => (
                              <button
                                key={em}
                                onClick={() => setNewMemEmoji(em)}
                                className={`text-2xl p-1.5 rounded-xl transition-all ${newMemEmoji === em ? "bg-pink-100 dark:bg-pink-950/40 scale-110" : ""}`}
                              >
                                {em}
                              </button>
                            ))}
                          </div>
                        </div>
                        <input
                          value={newMemTitle}
                          onChange={(e) => setNewMemTitle(e.target.value)}
                          placeholder="Title (e.g. First Trip Together)"
                          className="input-field"
                        />
                        <input
                          type="date"
                          value={newMemDate}
                          onChange={(e) => setNewMemDate(e.target.value)}
                          className="input-field"
                        />
                        <textarea
                          value={newMemNote}
                          onChange={(e) => setNewMemNote(e.target.value)}
                          placeholder="Describe this beautiful memory..."
                          rows={3}
                          className="input-field resize-none"
                        />
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-yellow-50 dark:bg-yellow-950/20">
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setNewMemMilestone(!newMemMilestone)}
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${newMemMilestone ? "bg-yellow-400 border-yellow-400" : "border-[#E8E0F0]"}`}
                          >
                            {newMemMilestone && (
                              <Star className="w-3 h-3 text-white fill-white" />
                            )}
                          </motion.button>
                          <span className="text-sm font-medium text-[#2D1B35] dark:text-white">
                            Mark as milestone 🌟
                          </span>
                        </div>
                        <Button
                          onClick={addMemory}
                          fullWidth
                          disabled={!newMemTitle}
                        >
                          <Heart className="w-4 h-4 fill-white" />
                          Save Memory
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Milestones */}
              {memories.some((m) => m.milestone) && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#A89AB8] mb-3 px-1 flex items-center gap-2">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    Milestones
                  </p>
                  <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                    {memories
                      .filter((m) => m.milestone)
                      .map((mem, i) => (
                        <motion.div
                          key={mem.id}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.1 }}
                          className="shrink-0 w-48 rounded-2xl overflow-hidden"
                          style={{
                            background:
                              "linear-gradient(135deg, rgba(240,98,146,0.15), rgba(205,180,219,0.15))",
                          }}
                        >
                          <div className="p-4 text-center">
                            <span className="text-4xl">{mem.emoji}</span>
                            <p className="font-bold text-sm text-[#2D1B35] dark:text-white mt-2">
                              {mem.title}
                            </p>
                            <p className="text-xs text-[#A89AB8] mt-1">
                              {format(new Date(mem.date), "MMMM d, yyyy")}
                            </p>
                            {mem.note && (
                              <p className="text-xs text-[#6B5B7A] dark:text-[#C9B4D8] mt-2 line-clamp-2 italic">
                                "{mem.note}"
                              </p>
                            )}
                          </div>
                        </motion.div>
                      ))}
                  </div>
                </div>
              )}

              {/* All memories timeline */}
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#A89AB8] mb-3 px-1">
                  All Memories
                </p>
                <div className="space-y-3">
                  {memories.map((mem, i) => (
                    <motion.div
                      key={mem.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                    >
                      <Card className="group">
                        <div className="flex items-start gap-3">
                          <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                            style={{
                              background:
                                "linear-gradient(135deg, rgba(240,98,146,0.15), rgba(205,180,219,0.15))",
                            }}
                          >
                            {mem.emoji}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-sm text-[#2D1B35] dark:text-white">
                                {mem.title}
                              </p>
                              {mem.milestone && (
                                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-[#A89AB8]">
                              {format(new Date(mem.date), "MMMM d, yyyy")}
                            </p>
                            {mem.note && (
                              <p className="text-xs text-[#6B5B7A] dark:text-[#C9B4D8] mt-1 leading-relaxed">
                                {mem.note}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => deleteMemory(mem.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-[#A89AB8] hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
};

export default ForHerPage;
