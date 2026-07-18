import React from 'react';
import { motion } from 'framer-motion';
import { Bell, BellOff, Check, Droplets, Pill, Heart, Activity, Moon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppLayout } from '../../components/layout/AppLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import type { Notification } from '../../types';

const notifIcons: Record<string, React.FC<any>> = {
  period: Heart,
  ovulation: Activity,
  medication: Pill,
  water: Droplets,
  sleep: Moon,
  exercise: Activity,
  custom: Bell,
};

const notifColors: Record<string, string> = {
  period: '#F06292',
  ovulation: '#42A5F5',
  medication: '#CDB4DB',
  water: '#42A5F5',
  sleep: '#818CF8',
  exercise: '#66BB6A',
  custom: '#FFA726',
};

const NotifCard: React.FC<{ notification: Notification; onRead: () => void }> = ({ notification, onRead }) => {
  const Icon = notifIcons[notification.type] || Bell;
  const color = notifColors[notification.type] || '#F06292';

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ x: 2 }}
      onClick={onRead}
      className={`flex items-start gap-3 p-4 rounded-2xl cursor-pointer transition-all ${
        notification.read
          ? 'bg-transparent border border-pink-100/30 dark:border-pink-900/10 opacity-60'
          : 'bg-white dark:bg-[#241529] shadow-sm border border-pink-100/50 dark:border-pink-900/20'
      }`}
    >
      <div
        className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
        style={{ background: `${color}15` }}
      >
        <Icon className="w-4 h-4" style={{ color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="font-bold text-sm text-[#2D1B35] dark:text-white leading-tight">{notification.title}</p>
          {!notification.read && (
            <div className="w-2 h-2 rounded-full bg-[#F06292] shrink-0 mt-1" />
          )}
        </div>
        <p className="text-xs text-[#6B5B7A] dark:text-[#C9B4D8] mt-1 leading-relaxed">{notification.message}</p>
        <p className="text-[10px] text-[#A89AB8] mt-1.5">{notification.time}</p>
      </div>
    </motion.div>
  );
};

export const NotificationsPage: React.FC = () => {
  const { notifications, unreadCount, markNotificationRead, markAllRead } = useApp();

  const todayNotifs = notifications.filter(n => {
    const today = new Date().toISOString().split('T')[0];
    return n.date === today;
  });

  const olderNotifs = notifications.filter(n => {
    const today = new Date().toISOString().split('T')[0];
    return n.date !== today;
  });

  return (
    <AppLayout title="Notifications" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {/* Header Stats */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#F06292] flex items-center justify-center text-white text-xs font-bold">
              {unreadCount}
            </div>
            <span className="text-sm text-[#A89AB8]">unread notifications</span>
          </div>
          {unreadCount > 0 && (
            <Button onClick={markAllRead} variant="secondary" size="sm">
              <Check className="w-3 h-3" />
              Mark all read
            </Button>
          )}
        </motion.div>

        {/* Today */}
        {todayNotifs.length > 0 && (
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#A89AB8] mb-3 px-1">Today</p>
            <div className="space-y-2">
              {todayNotifs.map(notif => (
                <NotifCard
                  key={notif.id}
                  notification={notif}
                  onRead={() => markNotificationRead(notif.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Earlier */}
        {olderNotifs.length > 0 && (
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#A89AB8] mb-3 px-1">Earlier</p>
            <div className="space-y-2">
              {olderNotifs.map(notif => (
                <NotifCard
                  key={notif.id}
                  notification={notif}
                  onRead={() => markNotificationRead(notif.id)}
                />
              ))}
            </div>
          </div>
        )}

        {notifications.length === 0 && (
          <Card>
            <div className="text-center py-12">
              <BellOff className="w-12 h-12 text-pink-200 mx-auto mb-3" />
              <p className="font-semibold text-[#A89AB8]">No notifications</p>
              <p className="text-xs text-[#A89AB8] mt-1">You're all caught up!</p>
            </div>
          </Card>
        )}

        {/* Notification Settings */}
        <Card>
          <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3 text-sm">Notification Settings</h3>
          {[
            { label: 'Period Reminders', emoji: '🩸', enabled: true },
            { label: 'Ovulation Alerts', emoji: '🌕', enabled: true },
            { label: 'Medication Reminders', emoji: '💊', enabled: true },
            { label: 'Water Reminders', emoji: '💧', enabled: true },
            { label: 'Sleep Reminders', emoji: '🌙', enabled: false },
            { label: 'Exercise Reminders', emoji: '🏃', enabled: false },
          ].map((item, i) => (
            <div key={i} className="flex items-center justify-between py-2.5 border-b border-pink-50/50 dark:border-pink-900/10 last:border-0">
              <span className="text-sm text-[#6B5B7A] dark:text-[#C9B4D8] flex items-center gap-2">
                {item.emoji} {item.label}
              </span>
              <motion.button
                whileTap={{ scale: 0.9 }}
                className="relative w-10 h-5.5 rounded-full transition-colors"
                style={{ background: item.enabled ? '#F06292' : '#E8E0F0', height: '22px', width: '40px' }}
              >
                <motion.div
                  animate={{ x: item.enabled ? 17 : 2 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className="absolute top-1 w-3.5 h-3.5 rounded-full bg-white shadow-sm"
                />
              </motion.button>
            </div>
          ))}
        </Card>
      </div>
    </AppLayout>
  );
};

export default NotificationsPage;
