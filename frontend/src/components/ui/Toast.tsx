import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useApp, type Toast as ToastType } from '../../context/AppContext';

const ToastItem: React.FC<{ toast: ToastType }> = ({ toast }) => {
  const { removeToast } = useApp();

  const config = {
    success: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50 border-green-200 dark:bg-green-950/40 dark:border-green-800' },
    error: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-800' },
    info: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800' },
    warning: { icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800' },
  };

  const { icon: Icon, color, bg } = config[toast.type];

  return (
    <motion.div
      initial={{ opacity: 0, x: 100, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={`flex items-start gap-3 p-4 rounded-2xl border shadow-lg backdrop-blur-sm max-w-sm w-full ${bg}`}
    >
      <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${color}`} />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">{toast.title}</p>
        {toast.message && <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{toast.message}</p>}
      </div>
      <button onClick={() => removeToast(toast.id)} className="text-slate-400 hover:text-slate-600 transition-colors shrink-0">
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts } = useApp();

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2">
      <AnimatePresence mode="popLayout">
        {toasts.map(toast => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </AnimatePresence>
    </div>
  );
};
