import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  subValue: string;
  trend: string;
  trendDirection: 'up' | 'down';
  icon: LucideIcon;
  delay?: number;
  color?: string;
  sparklineData?: number[];
}

export const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  value, 
  subValue, 
  trend, 
  trendDirection,
  icon: Icon,
  delay = 0,
  color = 'text-primary',
  sparklineData = [10, 40, 30, 45, 50, 70, 60, 90]
}) => {
  // Create SVG path for sparkline
  const width = 200;
  const height = 60;
  const max = Math.max(...sparklineData);
  const min = Math.min(...sparklineData);
  const range = max - min;
  
  const points = sparklineData.map((val, i) => {
    const x = (i / (sparklineData.length - 1)) * width;
    const y = height - ((val - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="glass-panel p-5 rounded-xl relative overflow-hidden group border border-white/5 hover:border-white/10 transition-all"
    >
      {/* Background Sparkline */}
      <div className="absolute bottom-0 left-0 right-0 h-16 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
         <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
            <path d={`M 0,${height} L ${points} L ${width},${height} Z`} fill="currentColor" className={color === 'text-accent' ? 'text-accent' : 'text-primary'} />
         </svg>
      </div>

      <div className="relative z-10 flex justify-between items-start mb-3">
        <h3 className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">{title}</h3>
        <Icon size={16} className={`${color} opacity-80`} />
      </div>
      
      <div className="relative z-10">
        <div className="flex items-baseline gap-2 mb-1">
           <h2 className="text-3xl font-bold text-white tracking-tighter">{value}</h2>
           <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
             trendDirection === 'up' ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10'
           }`}>
             {trendDirection === 'up' ? '↑' : '↓'} {trend}
           </span>
        </div>
        <p className="text-xs text-zinc-600 font-mono">{subValue}</p>
      </div>
    </motion.div>
  );
};