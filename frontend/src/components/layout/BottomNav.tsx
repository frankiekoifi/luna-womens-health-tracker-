import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Calendar, BarChart2, BookOpen, Settings, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AppPage } from '../../types';

const navItems: { page: AppPage; icon: React.FC<{ className?: string }>; label: string }[] = [
  { page: 'home', icon: Home, label: 'Home' },
  { page: 'calendar', icon: Calendar, label: 'Calendar' },
  { page: 'statistics', icon: BarChart2, label: 'Stats' },
  { page: 'journal', icon: BookOpen, label: 'Journal' },
  { page: 'settings', icon: Settings, label: 'Settings' },
];

export const BottomNav: React.FC = () => {
  const { currentPage, navigate, setShowLogModal } = useApp();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden safe-bottom">
      <div className="relative">
        {/* Blur background */}
        <div className="absolute inset-0 bg-white/80 dark:bg-[#1A0E1F]/90 backdrop-blur-xl border-t border-pink-100/50 dark:border-pink-900/20" />
        
        <div className="relative flex items-center justify-around px-2 py-2">
          {navItems.slice(0, 2).map(({ page, icon: Icon, label }) => (
            <NavButton
              key={page}
              page={page}
              icon={Icon}
              label={label}
              isActive={currentPage === page}
              onClick={() => navigate(page)}
            />
          ))}

          {/* FAB Center Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowLogModal(true)}
            className="relative -mt-8 w-14 h-14 rounded-full bg-gradient-to-br from-[#F06292] to-[#E91E8C] shadow-lg shadow-pink-300/50 flex items-center justify-center"
          >
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#F06292] to-[#CDB4DB] opacity-60 animate-ping" style={{ animationDuration: '3s' }} />
            <Plus className="w-7 h-7 text-white relative z-10" strokeWidth={2.5} />
          </motion.button>

          {navItems.slice(2).map(({ page, icon: Icon, label }) => (
            <NavButton
              key={page}
              page={page}
              icon={Icon}
              label={label}
              isActive={currentPage === page}
              onClick={() => navigate(page)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const NavButton: React.FC<{
  page: AppPage;
  icon: React.FC<{ className?: string }>;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon: Icon, label, isActive, onClick }) => (
  <motion.button
    whileTap={{ scale: 0.85 }}
    onClick={onClick}
    className="flex flex-col items-center gap-1 px-3 py-1.5 relative"
  >
    <AnimatePresence>
      {isActive && (
        <motion.div
          layoutId="bottomNavIndicator"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0 }}
          className="absolute inset-0 bg-pink-50 dark:bg-pink-950/40 rounded-2xl"
        />
      )}
    </AnimatePresence>
    <Icon className={`w-5 h-5 relative z-10 transition-colors duration-200 ${isActive ? 'text-[#F06292]' : 'text-slate-400 dark:text-slate-500'}`} />
    <span className={`text-[10px] font-semibold relative z-10 transition-colors duration-200 ${isActive ? 'text-[#F06292]' : 'text-slate-400 dark:text-slate-500'}`}>
      {label}
    </span>
  </motion.button>
);

export default BottomNav;
