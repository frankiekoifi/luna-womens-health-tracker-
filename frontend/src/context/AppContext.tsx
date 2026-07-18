import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { format } from "date-fns";
import type {
  User,
  DailyLog,
  PeriodLog,
  Medication,
  JournalEntry,
  Notification,
  CycleData,
  AppPage,
} from "../types";
import { computeCycleData } from "../data/sampleData";
import {
  authApi,
  periodsApi,
  dailyLogsApi,
  medicationsApi,
  journalApi,
  forHerApi,
  insightsApi,
} from "../repositories/apiRepository";

interface AppContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  currentPage: AppPage;
  navigate: (page: AppPage) => void;
  pageHistory: AppPage[];
  goBack: () => void;
  cycleData: CycleData | null;
  dailyLogs: DailyLog[];
  todayLog: DailyLog | null;
  updateTodayLog: (updates: Partial<DailyLog>) => void;
  getLogForDate: (date: string) => DailyLog | undefined;
  periodLogs: PeriodLog[];
  addPeriodLog: (log: Omit<PeriodLog, "id" | "userId">) => void;
  updatePeriodLog: (id: string, updates: Partial<PeriodLog>) => void;
  medications: Medication[];
  addMedication: (med: Omit<Medication, "id" | "userId">) => void;
  toggleMedication: (id: string) => void;
  deleteMedication: (id: string) => void;
  journalEntries: JournalEntry[];
  addJournalEntry: (entry: Omit<JournalEntry, "id" | "userId">) => void;
  updateJournalEntry: (id: string, updates: Partial<JournalEntry>) => void;
  deleteJournalEntry: (id: string) => void;
  notifications: Notification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllRead: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  showLogModal: boolean;
  setShowLogModal: (show: boolean) => void;
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export interface Toast {
  id: string;
  type: "success" | "error" | "info" | "warning";
  title: string;
  message?: string;
  duration?: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<AppPage>("login");
  const [pageHistory, setPageHistory] = useState<AppPage[]>(["login"]);
  const [cycleData, setCycleData] = useState<CycleData | null>(null);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [periodLogs, setPeriodLogs] = useState<PeriodLog[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    format(new Date(), "yyyy-MM-dd"),
  );
  const [showLogModal, setShowLogModal] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const todayLog =
    dailyLogs.find((l) => l.date === format(new Date(), "yyyy-MM-dd")) || null;
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      try {
        const data = await authApi.login(email, password);
        const userData = await authApi.getMe();
        setUser({
          id: userData.id,
          email: userData.email,
          name: userData.full_name || email.split("@")[0],
          dateOfBirth: userData.date_of_birth,
          cycleLength: 28,
          periodLength: 5,
          lastPeriodStart: new Date().toISOString().split("T")[0],
          mode: "tracking",
          darkMode: false,
          notifications: true,
          units: "metric",
          language: "en",
        });
        setIsAuthenticated(true);
        setCurrentPage("home");
        setPageHistory(["home"]);

        try {
          const periods = await periodsApi.getAll();
          setPeriodLogs(
            periods.map((p: any) => ({
              id: p.id,
              userId: p.user_id,
              startDate: p.start_date,
              endDate: p.end_date,
              flow: p.flow_level || "medium",
              bloodColor: p.blood_color,
              clotting: false,
              painLevel: p.pain_level || 0,
              notes: p.notes || "",
            })),
          );
        } catch (e) {
          console.log("No periods data yet");
        }

        return true;
      } catch (error) {
        console.error("Login failed:", error);
        return false;
      }
    },
    [],
  );

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<boolean> => {
      try {
        const data = await authApi.register(email, password, name);
        const userData = await authApi.getMe();
        setUser({
          id: userData.id,
          email: userData.email,
          name: userData.full_name || name,
          dateOfBirth: userData.date_of_birth,
          cycleLength: 28,
          periodLength: 5,
          lastPeriodStart: new Date().toISOString().split("T")[0],
          mode: "tracking",
          darkMode: false,
          notifications: true,
          units: "metric",
          language: "en",
        });
        setIsAuthenticated(true);
        setCurrentPage("onboarding");
        setPageHistory(["onboarding"]);
        return true;
      } catch (error) {
        console.error("Registration failed:", error);
        return false;
      }
    },
    [],
  );

  const logout = useCallback(() => {
    authApi.logout();
    setUser(null);
    setIsAuthenticated(false);
    setCycleData(null);
    setDailyLogs([]);
    setPeriodLogs([]);
    setMedications([]);
    setJournalEntries([]);
    setNotifications([]);
    setCurrentPage("login");
    setPageHistory(["login"]);
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      setCycleData(computeCycleData(updated));
      return updated;
    });
  }, []);

  const navigate = useCallback((page: AppPage) => {
    setCurrentPage(page);
    setPageHistory((prev) => [...prev.slice(-9), page]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const goBack = useCallback(() => {
    setPageHistory((prev) => {
      if (prev.length <= 1) return prev;
      const newHistory = prev.slice(0, -1);
      setCurrentPage(newHistory[newHistory.length - 1]);
      return newHistory;
    });
  }, []);

  const getLogForDate = useCallback(
    (date: string) => {
      return dailyLogs.find((l) => l.date === date);
    },
    [dailyLogs],
  );

  const updateTodayLog = useCallback(
    (updates: Partial<DailyLog>) => {
      const today = format(new Date(), "yyyy-MM-dd");
      setDailyLogs((prev) => {
        const existing = prev.find((l) => l.date === today);
        if (existing) {
          return prev.map((l) => (l.date === today ? { ...l, ...updates } : l));
        } else {
          const newLog: DailyLog = {
            id: `log_${Date.now()}`,
            userId: user?.id || "user_001",
            date: today,
            symptoms: [],
            waterIntake: 0,
            waterGoal: 2000,
            ...updates,
          };
          return [newLog, ...prev];
        }
      });
    },
    [user],
  );

  const addPeriodLog = useCallback(
    (log: Omit<PeriodLog, "id" | "userId">) => {
      const newLog: PeriodLog = {
        ...log,
        id: `period_${Date.now()}`,
        userId: user?.id || "user_001",
      };
      setPeriodLogs((prev) => [newLog, ...prev]);
      addToast({
        type: "success",
        title: "Period logged!",
        message: "Your period has been recorded.",
      });
    },
    [user],
  );

  const updatePeriodLog = useCallback(
    (id: string, updates: Partial<PeriodLog>) => {
      setPeriodLogs((prev) =>
        prev.map((l) => (l.id === id ? { ...l, ...updates } : l)),
      );
    },
    [],
  );

  const addMedication = useCallback(
    (med: Omit<Medication, "id" | "userId">) => {
      const newMed: Medication = {
        ...med,
        id: `med_${Date.now()}`,
        userId: user?.id || "user_001",
      };
      setMedications((prev) => [newMed, ...prev]);
      addToast({
        type: "success",
        title: "Medication added!",
        message: `${med.name} has been added.`,
      });
    },
    [user],
  );

  const toggleMedication = useCallback((id: string) => {
    setMedications((prev) =>
      prev.map((m) => (m.id === id ? { ...m, active: !m.active } : m)),
    );
  }, []);

  const deleteMedication = useCallback((id: string) => {
    setMedications((prev) => prev.filter((m) => m.id !== id));
    addToast({ type: "info", title: "Medication removed" });
  }, []);

  const addJournalEntry = useCallback(
    (entry: Omit<JournalEntry, "id" | "userId">) => {
      const newEntry: JournalEntry = {
        ...entry,
        id: `journal_${Date.now()}`,
        userId: user?.id || "user_001",
      };
      setJournalEntries((prev) => [newEntry, ...prev]);
      addToast({
        type: "success",
        title: "Journal saved!",
        message: "Your entry has been saved.",
      });
    },
    [user],
  );

  const updateJournalEntry = useCallback(
    (id: string, updates: Partial<JournalEntry>) => {
      setJournalEntries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, ...updates } : e)),
      );
    },
    [],
  );

  const deleteJournalEntry = useCallback((id: string) => {
    setJournalEntries((prev) => prev.filter((e) => e.id !== id));
    addToast({ type: "info", title: "Entry deleted" });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = `toast_${Date.now()}`;
    const newToast = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, toast.duration || 3000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        user,
        login,
        register,
        logout,
        updateUser,
        currentPage,
        navigate,
        pageHistory,
        goBack,
        cycleData,
        dailyLogs,
        todayLog,
        updateTodayLog,
        getLogForDate,
        periodLogs,
        addPeriodLog,
        updatePeriodLog,
        medications,
        addMedication,
        toggleMedication,
        deleteMedication,
        journalEntries,
        addJournalEntry,
        updateJournalEntry,
        deleteJournalEntry,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllRead,
        darkMode,
        toggleDarkMode,
        selectedDate,
        setSelectedDate,
        showLogModal,
        setShowLogModal,
        toasts,
        addToast,
        removeToast,
        sidebarOpen,
        setSidebarOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};
