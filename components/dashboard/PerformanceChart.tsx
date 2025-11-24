import React from 'react';
import { motion } from 'framer-motion';

export const PerformanceChart: React.FC = () => {
  // Smoother data curve
  const points = [
    { x: 0, y: 100 },
    { x: 15, y: 85 },
    { x: 30, y: 90 },
    { x: 45, y: 60 },
    { x: 60, y: 45 },
    { x: 75, y: 30 },
    { x: 90, y: 15 },
    { x: 100, y: 0 } // Peak
  ];

  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');
  const areaPath = `M 0,100 ${points.map(p => `L ${p.x},${p.y}`).join(' ')} L 100,100 Z`;

  return (
    <div className="w-full h-full absolute inset-0 overflow-hidden rounded-b-2xl">
      <div className="absolute inset-0 flex flex-col justify-between px-6 py-4 pointer-events-none z-0">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="w-full h-[1px] bg-white/5 border-t border-dashed border-white/5" />
        ))}
      </div>

      <div className="absolute inset-0 px-6 pb-6 pt-10">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#635BFF" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#635BFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
               <stop offset="0%" stopColor="#635BFF" />
               <stop offset="100%" stopColor="#FFE135" />
            </linearGradient>
          </defs>
          
          {/* Fill Area */}
          <motion.path
            d={areaPath}
            fill="url(#chartGradient)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          />
          
          {/* The Line */}
          <motion.path
            d={`M 0,100 ${points.map(p => `L ${p.x},${p.y}`).join(' ')}`}
            fill="none"
            stroke="url(#lineGradient)"
            strokeWidth="0.8"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
          />

          {/* Data Points */}
          {points.map((p, i) => (
            <motion.circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="1"
              fill="#050505"
              stroke="#FFE135"
              strokeWidth="0.5"
              vectorEffect="non-scaling-stroke"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 1 + (i * 0.1) }}
            />
          ))}
        </svg>
      </div>
    </div>
  );
};