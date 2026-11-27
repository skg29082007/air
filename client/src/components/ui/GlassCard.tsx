import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  onClick,
  hover = false,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      whileHover={hover ? { y: -2, transition: { duration: 0.15 } } : undefined}
      onClick={onClick}
      className={clsx(
        'glass-card p-6 transition-colors',
        hover && 'hover:border-emerald-500/40 dark:hover:bg-white/[0.06] cursor-pointer',
        onClick && !hover && 'cursor-pointer',
        className
      )}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;
