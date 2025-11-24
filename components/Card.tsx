import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', delay = 0, noPadding = false }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: [0.23, 1, 0.32, 1] }} // Physics ease
      className={`
        glass-panel
        rounded-2xl
        shadow-lg
        relative
        overflow-hidden
        group
        ${noPadding ? '' : 'p-6'}
        ${className}
      `}
    >
      {/* Subtle noise texture overlay */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] pointer-events-none mix-blend-overlay" />
      
      {/* Hover Glow Effect */}
      <div className="absolute -inset-[1px] bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl" />
      
      <div className="relative z-10 h-full">
        {children}
      </div>
    </motion.div>
  );
};