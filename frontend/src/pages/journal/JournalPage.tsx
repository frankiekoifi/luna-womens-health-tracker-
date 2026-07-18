import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { Plus, Search, Trash2, BookOpen, Tag, X } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { getMoodInfo } from "../../utils/healthHelpers";
import { journalApi } from "../../repositories/apiRepository";

type View = "list" | "new" | "view";

export const JournalPage: React.FC = () => {
  const { journalEntries, addJournalEntry, deleteJournalEntry, user } =
    useApp();
  const [view, setView] = useState<View>("list");
  const [selectedEntry, setSelectedEntry] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);

  const filteredEntries = journalEntries.filter(
    (e) =>
      e.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  const handleSave = async () => {
    if (!content.trim() || !user) return;
    setSaving(true);

    try {
      const newEntry = {
        date: format(new Date(), "yyyy-MM-dd"),
        title: title || format(new Date(), "EEEE, MMMM d"),
        content,
        tags,
        userId: user.id,
      };

      // Save to backend
      const savedEntry = await journalApi.create({
        ...newEntry,
        user_id: user.id,
      });

      // Update context
      addJournalEntry(savedEntry);

      setTitle("");
      setContent("");
      setTags([]);
      setView("list");
    } catch (error) {
      console.error("Failed to save journal entry:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await journalApi.delete(parseInt(id));
      deleteJournalEntry(id);
    } catch (error) {
      console.error("Failed to delete journal entry:", error);
    }
  };

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      setTags((prev) => [...prev, tagInput.trim()]);
      setTagInput("");
    }
  };

  const viewedEntry = selectedEntry
    ? journalEntries.find((e) => e.id === selectedEntry)
    : null;

  return (
    <AppLayout title="Journal" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4">
        <AnimatePresence mode="wait">
          {view === "list" && (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A89AB8]" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search journal..."
                  className="input-field pl-11"
                />
              </div>

              {/* New Entry Button */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setView("new")}
                className="w-full p-4 rounded-2xl border-2 border-dashed border-pink-200 dark:border-pink-800 flex items-center gap-3 text-[#F06292] hover:bg-pink-50/50 dark:hover:bg-pink-950/20 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-pink-100 dark:bg-pink-950/40 flex items-center justify-center">
                  <Plus className="w-4 h-4 text-[#F06292]" />
                </div>
                <span className="font-semibold">Write new entry...</span>
              </motion.button>

              {/* Entries */}
              <div className="space-y-3">
                {filteredEntries.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="w-12 h-12 text-pink-200 mx-auto mb-3" />
                    <p className="text-[#A89AB8]">No journal entries yet</p>
                    <p className="text-xs text-[#A89AB8] mt-1">
                      Start writing your first entry
                    </p>
                  </div>
                ) : (
                  filteredEntries.map((entry, i) => {
                    const moodInfo = entry.mood
                      ? getMoodInfo(entry.mood)
                      : null;
                    return (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                      >
                        <Card
                          onClick={() => {
                            setSelectedEntry(entry.id);
                            setView("view");
                          }}
                          className="group"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                {moodInfo && (
                                  <span className="text-lg">
                                    {moodInfo.emoji}
                                  </span>
                                )}
                                <h3 className="font-bold text-[#2D1B35] dark:text-white text-sm truncate">
                                  {entry.title || "Untitled"}
                                </h3>
                              </div>
                              <p className="text-xs text-[#A89AB8] mb-2">
                                {format(
                                  new Date(entry.date),
                                  "EEEE, MMM d · yyyy",
                                )}
                              </p>
                              <p className="text-sm text-[#6B5B7A] dark:text-[#C9B4D8] line-clamp-2 leading-relaxed">
                                {entry.content}
                              </p>
                              {entry.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {entry.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-pink-50 dark:bg-pink-950/30 text-[#F06292]"
                                    >
                                      #{tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(entry.id);
                              }}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-red-50 text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}

          {view === "new" && (
            <motion.div
              key="new"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setView("list")}
                  className="w-9 h-9 rounded-full bg-pink-50 dark:bg-pink-950/30 flex items-center justify-center text-[#F06292]"
                >
                  <X className="w-4 h-4" />
                </button>
                <h2 className="font-bold text-lg text-[#2D1B35] dark:text-white">
                  New Entry
                </h2>
              </div>

              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title (optional)"
                className="input-field text-lg font-semibold"
              />

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind today? Write freely..."
                rows={10}
                className="input-field resize-none"
                autoFocus
              />

              {/* Tags */}
              <Card padding="sm">
                <div className="flex items-center gap-2 mb-2">
                  <Tag className="w-4 h-4 text-[#A89AB8]" />
                  <span className="text-xs font-semibold text-[#A89AB8]">
                    Tags
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-pink-50 dark:bg-pink-950/30 text-[#F06292]"
                    >
                      #{tag}
                      <button
                        onClick={() =>
                          setTags((prev) => prev.filter((t) => t !== tag))
                        }
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={addTag}
                  placeholder="Add tag (press Enter)"
                  className="input-field text-sm py-2"
                />
              </Card>

              <Button
                onClick={handleSave}
                fullWidth
                size="lg"
                disabled={!content.trim() || saving}
              >
                <BookOpen className="w-4 h-4" />
                {saving ? "Saving..." : "Save Entry"}
              </Button>
            </motion.div>
          )}

          {view === "view" && viewedEntry && (
            <motion.div
              key="view"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setView("list");
                    setSelectedEntry(null);
                  }}
                  className="w-9 h-9 rounded-full bg-pink-50 dark:bg-pink-950/30 flex items-center justify-center text-[#F06292]"
                >
                  <X className="w-4 h-4" />
                </button>
                <h2 className="font-bold text-lg text-[#2D1B35] dark:text-white flex-1 truncate">
                  {viewedEntry.title}
                </h2>
              </div>

              <Card>
                <p className="text-xs text-[#A89AB8] mb-4">
                  {format(new Date(viewedEntry.date), "EEEE, MMMM d, yyyy")}
                </p>
                <p className="text-sm text-[#6B5B7A] dark:text-[#C9B4D8] leading-relaxed whitespace-pre-wrap">
                  {viewedEntry.content}
                </p>
                {viewedEntry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-pink-100/50 dark:border-pink-900/20">
                    {viewedEntry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 rounded-full text-xs font-semibold bg-pink-50 dark:bg-pink-950/30 text-[#F06292]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
};

export default JournalPage;
