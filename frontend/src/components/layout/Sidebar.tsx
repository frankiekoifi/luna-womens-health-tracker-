import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, Calendar, BarChart2, BookOpen, Settings, Droplets,
  Moon, Activity, Thermometer, Pill, Heart, Zap,
  MessageSquare, Bell, Search, LogOut, ChevronRight,
  Users, Star, Weight, Salad, Baby, Plus
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AppPage } from '../../types';

const navGroups = [
  {
    label: 'Main',
    items: [
      { page: 'home' as AppPage, icon: Home, label: 'Dashboard' },
      { page: 'calendar' as AppPage, icon: Calendar, label: 'Calendar' },
      { page: 'statistics' as AppPage, icon: BarChart2, label: 'Statistics' },
      { page: 'insights' as AppPage, icon: Star, label: 'AI Insights' },
    ],
  },
  {
    label: 'Track',
    items: [
      { page: 'log' as AppPage, icon: Heart, label: 'Period Log' },
      { page: 'symptoms' as AppPage, icon: Activity, label: 'Symptoms' },
      { page: 'mood' as AppPage, icon: MessageSquare, label: 'Mood' },
      { page: 'water' as AppPage, icon: Droplets, label: 'Water' },
      { page: 'sleep' as AppPage, icon: Moon, label: 'Sleep' },
      { page: 'weight' as AppPage, icon: Weight, label: 'Weight & BMI' },
      { page: 'temperature' as AppPage, icon: Thermometer, label: 'Temperature' },
      { page: 'exercise' as AppPage, icon: Zap, label: 'Exercise' },
      { page: 'nutrition' as AppPage, icon: Salad, label: 'Nutrition' },
    ],
  },
  {
    label: 'Health',
    items: [
      { page: 'journal' as AppPage, icon: BookOpen, label: 'Journal' },
      { page: 'medication' as AppPage, icon: Pill, label: 'Medication' },
      { page: 'pregnancy' as AppPage, icon: Baby, label: 'Pregnancy Mode' },
      { page: 'ttc' as AppPage, icon: Heart, label: 'Trying to Conceive' },
      { page: 'partner' as AppPage, icon: Users, label: 'Partner Mode' },
    ],
  },
  {
    label: 'Special',
    items: [
      { page: 'forher' as AppPage, icon: Heart, label: '❤️ For Her' },
    ],
  },
  {
    label: 'More',
    items: [
      { page: 'notifications' as AppPage, icon: Bell, label: 'Notifications' },
      { page: 'search' as AppPage, icon: Search, label: 'Search' },
      { page: 'settings' as AppPage, icon: Settings, label: 'Settings' },
    ],
  },
];

export const Sidebar: React.FC = () => {
  const { currentPage, navigate, user, logout, unreadCount, sidebarOpen, setSidebarOpen } = useApp();

  const handleNav = (page: AppPage) => {
    navigate(page);
    setSidebarOpen(false);
  };

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: sidebarOpen ? 0 : -280 }}
        transition={{ type: 'spring', stiffness: 400, damping: 40 }}
        className="fixed top-0 left-0 h-full w-72 z-50 lg:z-30 lg:translate-x-0 lg:static lg:block"
      >
        <div className="h-full flex flex-col bg-white dark:bg-[#1A0E1F] border-r border-pink-100/50 dark:border-pink-900/20 overflow-y-auto no-scrollbar">
          {/* Logo */}
          <div className="p-6 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F06292] to-[#CDB4DB] flex items-center justify-center shadow-lg shadow-pink-200/50">
                <Moon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl text-[#2D1B35] dark:text-white tracking-tight">Luna</h1>
                <p className="text-xs text-[#A89AB8]">Women's Health</p>
              </div>
            </div>
          </div>

          {/* User Card */}
          <div
            className="mx-4 mb-4 p-3 rounded-2xl bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-950/30 dark:to-purple-950/30 cursor-pointer hover:shadow-md transition-all"
            onClick={() => handleNav('profile')}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F06292] to-[#CDB4DB] flex items-center justify-center text-white font-bold text-lg shrink-0">
                {user?.name?.[0] || 'S'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-[#2D1B35] dark:text-white truncate">{user?.name || 'Sofia'}</p>
                <p className="text-xs text-[#A89AB8] truncate">{user?.email || 'sofia@luna.app'}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#A89AB8]" />
            </div>
          </div>

          {/* Quick Log Button */}
          <div className="px-4 mb-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleNav('log')}
              className="w-full flex items-center gap-2 justify-center py-2.5 rounded-2xl bg-gradient-to-r from-[#F06292] to-[#E91E8C] text-white font-semibold text-sm shadow-lg shadow-pink-200/50"
            >
              <Plus className="w-4 h-4" />
              Log Today
            </motion.button>
          </div>

          {/* Navigation Groups */}
          <nav className="flex-1 px-3 pb-4 space-y-5">
            {navGroups.map(group => (
              <div key={group.label}>
                <p className="px-3 mb-1 text-[10px] font-bold uppercase tracking-widest text-[#A89AB8]">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map(({ page, icon: Icon, label }) => {
                    const isActive = currentPage === page;
                    return (
                      <motion.button
                        key={page}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleNav(page)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? 'bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-950/40 dark:to-purple-950/40 text-[#F06292]'
                            : 'text-[#6B5B7A] dark:text-[#C9B4D8] hover:bg-pink-50/50 dark:hover:bg-pink-950/20 hover:text-[#F06292]'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#F06292]' : ''}`} />
                        <span className="flex-1 text-left">{label}</span>
                        {page === 'notifications' && unreadCount > 0 && (
                          <span className="w-5 h-5 rounded-full bg-[#F06292] text-white text-xs flex items-center justify-center">
                            {unreadCount}
                          </span>
                        )}
                        {isActive && (
                          <motion.div
                            layoutId="sidebarIndicator"
                            className="w-1 h-4 rounded-full bg-[#F06292]"
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-pink-100/50 dark:border-pink-900/20">
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
