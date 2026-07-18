import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, BookOpen, Pill, Activity, Clock } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { searchApi } from "../../repositories/apiRepository";
import { format } from "date-fns";

type ResultType = "journal" | "medication" | "symptom" | "note";

interface SearchResult {
  id: string;
  type: ResultType;
  title: string;
  subtitle: string;
  date?: string;
  color: string;
  emoji: string;
}

export const SearchPage: React.FC = () => {
  const { journalEntries, medications, dailyLogs } = useApp();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (q: string) => {
    setQuery(q);
    if (!q.trim() || q.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const data = await searchApi.search(q);
      setResults(data || []);
    } catch (error) {
      console.error("Search failed:", error);
      const localResults = searchLocal(q);
      setResults(localResults);
    } finally {
      setLoading(false);
    }
  };

  const searchLocal = (q: string): SearchResult[] => {
    const lower = q.toLowerCase();
    const results: SearchResult[] = [];

    // Search journals - fixed with proper type checking
    if (Array.isArray(journalEntries)) {
      journalEntries.forEach((entry: any) => {
        if (!entry || typeof entry !== "object") return;

        const title = entry.title || "";
        const content = entry.content || "";
        const tags = entry.tags || [];

        if (
          title.toLowerCase().includes(lower) ||
          content.toLowerCase().includes(lower) ||
          tags.some((t: string) => t.toLowerCase().includes(lower))
        ) {
          results.push({
            id: entry.id || String(Date.now()),
            type: "journal",
            title: title || "Untitled Entry",
            subtitle: content.slice(0, 60) + (content.length > 60 ? "..." : ""),
            date: entry.date,
            color: "#CDB4DB",
            emoji: "📔",
          });
        }
      });
    }

    // Search medications
    if (Array.isArray(medications)) {
      medications.forEach((med: any) => {
        if (!med || typeof med !== "object") return;

        if (med.name && med.name.toLowerCase().includes(lower)) {
          results.push({
            id: med.id || String(Date.now()),
            type: "medication",
            title: med.name,
            subtitle: `${med.dosage || ""} · ${(med.frequency || "").replace("_", " ")}`,
            date: undefined,
            color: "#F06292",
            emoji: "💊",
          });
        }
      });
    }

    // Search symptoms
    if (Array.isArray(dailyLogs)) {
      dailyLogs.forEach((log: any) => {
        if (!log || typeof log !== "object") return;

        if (Array.isArray(log.symptoms)) {
          log.symptoms.forEach((symptom: string) => {
            if (
              symptom &&
              symptom.replace("_", " ").toLowerCase().includes(lower)
            ) {
              results.push({
                id: `${log.id || "log"}-${symptom}`,
                type: "symptom",
                title:
                  symptom.replace("_", " ").charAt(0).toUpperCase() +
                  symptom.replace("_", " ").slice(1),
                subtitle: `Logged on ${log.date || "unknown date"}`,
                date: log.date,
                color: "#F06292",
                emoji: "📍",
              });
            }
          });
        }
      });
    }

    return results.slice(0, 20);
  };

  const suggestions = [
    "period",
    "cramps",
    "headache",
    "iron supplement",
    "yoga",
    "mood",
  ];

  return (
    <AppLayout title="Search" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A89AB8]" />
          <input
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search journals, symptoms, medications..."
            className="input-field pl-11 pr-10"
            autoFocus
          />
          {query && (
            <button
              onClick={() => handleSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-pink-100 dark:bg-pink-950/40 flex items-center justify-center"
            >
              <X className="w-3 h-3 text-[#F06292]" />
            </button>
          )}
        </div>

        {!query && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="text-xs font-bold uppercase tracking-widest text-[#A89AB8] mb-3">
              Popular Searches
            </p>
            <div className="flex flex-wrap gap-2 mb-6">
              {suggestions.map((s, i) => (
                <motion.button
                  key={s}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSearch(s)}
                  className="px-3 py-1.5 rounded-full bg-pink-50 dark:bg-pink-950/30 text-[#F06292] text-xs font-semibold"
                >
                  {s}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {query && query.length >= 2 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {loading ? (
                <Card>
                  <div className="flex items-center justify-center py-8">
                    <div className="text-center">
                      <div className="text-3xl mb-2">🔍</div>
                      <p className="text-[#A89AB8]">Searching...</p>
                    </div>
                  </div>
                </Card>
              ) : (
                <>
                  <p className="text-xs text-[#A89AB8] mb-3">
                    {results.length} result{results.length !== 1 ? "s" : ""} for
                    "{query}"
                  </p>
                  {results.length === 0 ? (
                    <Card>
                      <div className="text-center py-8">
                        <div className="text-4xl mb-3">🔍</div>
                        <p className="font-semibold text-[#A89AB8]">
                          No results found
                        </p>
                        <p className="text-xs text-[#A89AB8] mt-1">
                          Try a different search term
                        </p>
                      </div>
                    </Card>
                  ) : (
                    <div className="space-y-2">
                      {results.map((result, i) => (
                        <motion.div
                          key={result.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                        >
                          <Card padding="sm">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                                style={{ background: `${result.color}15` }}
                              >
                                {result.emoji}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="text-[10px] font-bold uppercase"
                                    style={{ color: result.color }}
                                  >
                                    {result.type}
                                  </span>
                                  {result.date && (
                                    <span className="text-[10px] text-[#A89AB8]">
                                      {format(new Date(result.date), "MMM d")}
                                    </span>
                                  )}
                                </div>
                                <p className="font-semibold text-sm text-[#2D1B35] dark:text-white truncate">
                                  {result.title}
                                </p>
                                <p className="text-xs text-[#A89AB8] truncate">
                                  {result.subtitle}
                                </p>
                              </div>
                            </div>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
};

export default SearchPage;
