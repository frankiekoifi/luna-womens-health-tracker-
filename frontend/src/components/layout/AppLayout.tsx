import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { Header } from './Header';
import { ToastContainer } from '../ui/Toast';
import { QuickLogModal } from '../modals/QuickLogModal';
import { useApp } from '../../context/AppContext';

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
  hideHeader?: boolean;
  rightContent?: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children, title, showBack, hideHeader = false, rightContent
}) => {
  const { currentPage } = useApp();

  return (
    <div className="flex h-screen bg-[#FFF8FB] dark:bg-[#1A0E1F] overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      <div className="lg:hidden">
        <Sidebar />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {!hideHeader && <Header title={title} showBack={showBack} rightContent={rightContent} />}
        
        <main className="flex-1 overflow-y-auto pb-24 lg:pb-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="min-h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Bottom Nav (Mobile only) */}
      <BottomNav />

      {/* Toast Notifications */}
      <ToastContainer />
      {/* Quick Log Modal */}
      <QuickLogModal />
    </div>
  );
};

export default AppLayout;
