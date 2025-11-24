import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../Card';
import { Scan, Target, Brain, Wallet, TrendingUp, User, CheckCircle2, X } from 'lucide-react';

// Mock Data for the "Scanner"
const LEADS = [
  {
    id: 1,
    handle: "@sarah_fitness_ceo",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces",
    niche: "Fitness Coach",
    estRevenue: "$15k - $20k/mo",
    personality: "Dominant / Direct",
    painPoint: "Burned out by DMs",
    winProb: 88,
    status: "ANALYZING"
  },
  {
    id: 2,
    handle: "@crypto_king_james",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=faces",
    niche: "Web3 Educator",
    estRevenue: "$50k/mo+",
    personality: "Analytical / Skeptic",
    painPoint: "Scaling Trust",
    winProb: 42,
    status: "SCANNING"
  },
  {
    id: 3,
    handle: "@holistic_hannah",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=faces",
    niche: "Life Coach",
    estRevenue: "$8k/mo",
    personality: "Expressive / Emotional",
    painPoint: "Lead Quality",
    winProb: 94,
    status: "LOCKED"
  }
];

export const NeuralStream: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<'scan' | 'analyze' | 'result'>('scan');
  
  const lead = LEADS[currentIndex];

  // Simulation Loop
  useEffect(() => {
    const scanTimer = setTimeout(() => setPhase('analyze'), 2000);
    const resultTimer = setTimeout(() => setPhase('result'), 4500);
    const nextTimer = setTimeout(() => {
      setPhase('scan');
      setCurrentIndex((prev) => (prev + 1) % LEADS.length);
    }, 8000);

    return () => {
      clearTimeout(scanTimer);
      clearTimeout(resultTimer);
      clearTimeout(nextTimer);
    };
  }, [currentIndex]);

  return (
    <Card className="h-full flex flex-col !bg-[#0A0A0C] !border-white/5 overflow-hidden relative" delay={0.2} noPadding>
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/5 bg-white/[0.02] z-20 relative">
        <div className="flex items-center gap-2 text-white">
          <Scan className="w-4 h-4 text-accent" />
          <h3 className="font-bold text-xs uppercase tracking-widest">Live Intelligence</h3>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-[9px] font-mono text-zinc-500">AI_PROFILER_V4</span>
           <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative p-6 flex flex-col items-center justify-center z-10">
        
        {/* Background Grid Animation */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        
        {/* Scanner Line */}
        {phase === 'scan' && (
           <motion.div 
              initial={{ top: 0 }}
              animate={{ top: "100%" }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="absolute left-0 right-0 h-[2px] bg-accent/50 shadow-[0_0_20px_rgba(255,225,53,0.5)] z-0"
           />
        )}

        <AnimatePresence mode="wait">
           <motion.div
             key={lead.id}
             initial={{ opacity: 0, scale: 0.9 }}
             animate={{ opacity: 1, scale: 1 }}
             exit={{ opacity: 0, scale: 1.1 }}
             className="w-full space-y-6 relative z-10"
           >
              {/* Profile Header */}
              <div className="flex items-center gap-4">
                 <div className="relative">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white/10 relative z-10">
                       <img src={lead.avatar} alt="lead" className="w-full h-full object-cover grayscale" />
                    </div>
                    {/* Rotating Ring */}
                    <motion.div 
                       animate={{ rotate: 360 }}
                       transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                       className="absolute -inset-1 rounded-full border border-accent/30 border-t-transparent z-0"
                    />
                 </div>
                 <div>
                    <h4 className="text-lg font-bold text-white">{lead.handle}</h4>
                    <div className="flex items-center gap-2 mt-1">
                       <span className="text-xs font-mono text-zinc-400 bg-white/5 px-1.5 py-0.5 rounded">{lead.niche}</span>
                       {phase === 'result' && (
                         <motion.span 
                           initial={{ opacity: 0, x: -10 }}
                           animate={{ opacity: 1, x: 0 }}
                           className="text-xs font-bold text-emerald-400 flex items-center gap-1"
                         >
                           <CheckCircle2 size={10} /> Qualified
                         </motion.span>
                       )}
                    </div>
                 </div>
              </div>

              {/* Analysis Grid */}
              <div className="grid grid-cols-2 gap-3">
                 {/* Metric 1: Revenue */}
                 <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                    <div className="flex items-center gap-2 mb-1 text-zinc-500 text-[10px] uppercase tracking-wide">
                       <Wallet size={12} /> Est. Revenue
                    </div>
                    <div className="text-sm font-bold text-white font-mono">
                       {phase === 'scan' ? <span className="animate-pulse">CALCULATING...</span> : lead.estRevenue}
                    </div>
                 </div>

                 {/* Metric 2: Personality */}
                 <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                    <div className="flex items-center gap-2 mb-1 text-zinc-500 text-[10px] uppercase tracking-wide">
                       <Brain size={12} /> Personality
                    </div>
                    <div className="text-sm font-bold text-white">
                       {phase === 'scan' ? <span className="animate-pulse">SCANNING...</span> : lead.personality}
                    </div>
                 </div>

                 {/* Metric 3: Pain Point */}
                 <div className="bg-white/5 p-3 rounded-lg border border-white/5 col-span-2">
                    <div className="flex items-center gap-2 mb-1 text-zinc-500 text-[10px] uppercase tracking-wide">
                       <Target size={12} /> Detected Pain Point
                    </div>
                    <div className="text-sm font-bold text-accent/90">
                       {phase === 'scan' ? <span className="animate-pulse text-zinc-500">READING BIOS...</span> : `"${lead.painPoint}"`}
                    </div>
                 </div>
              </div>

              {/* Win Probability Footer */}
              <div className="pt-4 border-t border-white/5">
                 <div className="flex justify-between items-end mb-2">
                    <span className="text-xs text-zinc-400 font-mono">WIN_PROBABILITY</span>
                    <span className="text-2xl font-bold text-white tracking-tighter">
                       {phase === 'result' ? lead.winProb : <span className="animate-pulse">--</span>}%
                    </span>
                 </div>
                 {/* Progress Bar */}
                 <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                       initial={{ width: 0 }}
                       animate={{ width: phase === 'result' ? `${lead.winProb}%` : '0%' }}
                       transition={{ duration: 1, ease: "easeOut" }}
                       className={`h-full rounded-full ${lead.winProb > 80 ? 'bg-emerald-500' : lead.winProb > 50 ? 'bg-accent' : 'bg-red-500'}`}
                    />
                 </div>
              </div>

           </motion.div>
        </AnimatePresence>
      </div>
      
      {/* Footer Status */}
      <div className="bg-black/40 p-2 border-t border-white/5 flex justify-between items-center text-[9px] font-mono text-zinc-600">
         <span>SCAN_ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
         <span className={phase === 'scan' ? 'text-accent animate-pulse' : 'text-emerald-500'}>
            {phase === 'scan' ? 'SCANNING_NETWORK' : 'PROFILE_LOCKED'}
         </span>
      </div>
    </Card>
  );
};
