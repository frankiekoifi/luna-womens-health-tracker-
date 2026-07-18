import React from 'react';
import { motion } from 'framer-motion';
import { Menu, Bell, Search, Sun, Moon, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  rightContent?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ title, showBack, rightContent }) => {
  const { navigate, goBack, unreadCount, darkMode, toggleDarkMode, setSidebarOpen, pageHistory } = useApp();
  const canGoBack = pageHistory.length > 1 && showBack;

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-30 bg-white/80 dark:bg-[#1A0E1F]/80 backdrop-blur-xl border-b border-pink-100/50 dark:border-pink-900/20"
    >
      <div className="flex items-center gap-3 px-4 py-3">
        {canGoBack ? (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={goBack}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-pink-50 dark:bg-pink-950/30 text-[#F06292]"
          >
            <ArrowLeft className="w-4 h-4" />
          </motion.button>
        ) : (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setSidebarOpen(true)}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-pink-50 dark:bg-pink-950/30 text-[#F06292] lg:hidden"
          >
            <Menu className="w-4 h-4" />
          </motion.button>
        )}

        {title ? (
          <h1 className="flex-1 font-bold text-lg text-[#2D1B35] dark:text-white">{title}</h1>
        ) : (
          <div className="flex-1 flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#F06292] to-[#CDB4DB] flex items-center justify-center shadow-sm">
              <Moon className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-xl text-gradient">Luna</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          {rightContent}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('search')}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-pink-50 dark:bg-pink-950/30 text-[#F06292]"
          >
            <Search className="w-4 h-4" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('notifications')}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-pink-50 dark:bg-pink-950/30 text-[#F06292] relative"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#F06292] text-white text-[9px] font-bold flex items-center justify-center"
              >
                {unreadCount}
              </motion.span>
            )}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleDarkMode}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-pink-50 dark:bg-pink-950/30 text-[#F06292]"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
