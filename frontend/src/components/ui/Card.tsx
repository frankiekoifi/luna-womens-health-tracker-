import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  hover?: boolean;
  glass?: boolean;
  gradient?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  delay?: number;
}

export const Card: React.FC<CardProps> = ({
  children, className = '', style, onClick, hover = true, glass = false,
  gradient = false, padding = 'md', delay = 0
}) => {
  const paddings = {
    none: '',
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-6',
  };

  const baseClass = glass
    ? 'glass-card'
    : gradient
    ? 'rounded-[20px] bg-gradient-to-br from-white to-pink-50/30 dark:from-[#241529] dark:to-purple-950/20 border border-pink-100/50 dark:border-pink-900/20 shadow-sm'
    : 'rounded-[20px] bg-white dark:bg-[#241529] shadow-sm border border-slate-100/80 dark:border-purple-900/20';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={hover && onClick ? { y: -4, boxShadow: '0 16px 40px rgba(240,98,146,0.15)' } : hover ? { y: -2 } : {}}
      onClick={onClick}
      style={style}
      className={`${baseClass} ${paddings[padding]} ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default Card;
