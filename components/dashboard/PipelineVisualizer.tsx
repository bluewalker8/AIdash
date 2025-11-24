import React from 'react';
import { motion } from 'framer-motion';

interface PipelineStage {
  name: string;
  order: number;
}

interface Lead {
  stage_order: number;
  [key: string]: any;
}

interface PipelineVisualizerProps {
  pipelineConfig?: PipelineStage[];
  leads?: Lead[];
}

interface StageProps {
  label: string;
  count: string;
  percentage: string;
  dropoff?: string;
  color: string;
  isLast?: boolean;
  delay?: number;
}

const PipelineStage: React.FC<StageProps> = ({ label, count, percentage, dropoff, color, isLast, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    className="flex items-center relative"
  >
    {/* The Stage Card */}
    <div className={`
      relative min-w-[160px] p-5 rounded-xl border border-white/5 bg-[#0A0A0C]
      hover:border-${color}/40 transition-all duration-300 group z-10
      shadow-[0_0_20px_-10px_rgba(0,0,0,0.5)]
    `}>
      {/* Top Glow Line */}
      <div className={`absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-${color} to-transparent opacity-20 group-hover:opacity-100 transition-opacity`} />

      <div className="flex flex-col">
        <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-3 flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full bg-${color}`} />
          {label}
        </span>
        <span className="text-3xl font-bold text-white tracking-tight mb-1">{count}</span>
        <div className="flex items-center justify-between mt-2">
           <span className={`text-xs font-bold text-${color} bg-${color}/10 px-2 py-0.5 rounded border border-${color}/20`}>
             {percentage} conv.
           </span>
        </div>
      </div>
    </div>

    {/* The Connector */}
    {!isLast && (
      <div className="w-12 flex flex-col items-center justify-center relative z-0 -mx-1">
        {/* Connecting Line */}
        <div className="w-full h-[2px] bg-white/5 relative overflow-hidden">
           <motion.div
             initial={{ x: '-100%' }}
             animate={{ x: '100%' }}
             transition={{ repeat: Infinity, duration: 2, ease: "linear", delay: delay }}
             className={`absolute inset-0 bg-gradient-to-r from-transparent via-${color} to-transparent opacity-50`}
           />
        </div>
        {/* Dropoff Stat */}
        {dropoff && (
           <div className="absolute -top-6 text-[9px] font-mono text-zinc-600 bg-black/50 px-1.5 py-0.5 rounded border border-white/5">
              {dropoff}
           </div>
        )}
      </div>
    )}
  </motion.div>
);

export const PipelineVisualizer: React.FC<PipelineVisualizerProps> = ({
  pipelineConfig,
  leads = []
}) => {
  // Use provided pipeline config or fallback to default
  const defaultPipeline: PipelineStage[] = [
    { name: 'Opens', order: 1 },
    { name: 'Replied', order: 2 },
    { name: 'Discovery', order: 3 },
    { name: 'Pitched', order: 4 },
    { name: 'Link Sent', order: 5 },
  ];

  const stages = pipelineConfig || defaultPipeline;

  // Color palette for stages
  const colors = ['zinc-400', 'primary', 'blue-400', 'accent', 'emerald-400'];

  // Calculate stats for each stage
  const totalLeads = leads.length || 1; // Avoid division by zero

  const stageData = stages.map((stage, index) => {
    const leadsInStage = leads.filter(l => l.stage_order === stage.order).length;
    const percentage = totalLeads > 0 ? Math.round((leadsInStage / totalLeads) * 100) : 0;

    // Calculate dropoff from previous stage
    let dropoff = '';
    if (index > 0) {
      const prevStageLeads = leads.filter(l => l.stage_order === stages[index - 1].order).length;
      if (prevStageLeads > 0) {
        const dropoffPercent = Math.round(((prevStageLeads - leadsInStage) / prevStageLeads) * 100);
        dropoff = dropoffPercent > 0 ? `-${dropoffPercent}%` : '';
      }
    }

    return {
      label: stage.name,
      count: leadsInStage.toLocaleString(),
      percentage: `${percentage}%`,
      dropoff,
      color: colors[index % colors.length],
    };
  });

  return (
    <div className="w-full flex items-center justify-between gap-0 min-w-[800px]">
        {stageData.map((stage, index) => (
          <PipelineStage
            key={stage.label}
            {...stage}
            isLast={index === stageData.length - 1}
            delay={index * 0.15}
          />
        ))}
    </div>
  );
};
