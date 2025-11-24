import React from 'react';
import { motion } from 'framer-motion';
import { Card } from '../Card';
import { FlaskConical, TrendingUp, CheckCircle2, ArrowRight, AlertCircle, Sparkles, ShieldCheck } from 'lucide-react';

export const OptimizationHub: React.FC = () => {
  return (
    <Card className="h-full flex flex-col !bg-[#0A0A0C] !border-white/5 overflow-hidden relative" delay={0.2} noPadding>
      
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-white/5 bg-white/[0.02]">
        <div className="flex items-center gap-2 text-white">
          <div className="p-1.5 bg-primary/10 rounded-md border border-primary/20 text-primary">
             <FlaskConical size={14} />
          </div>
          <div>
             <h3 className="font-bold text-sm tracking-tight">Strategy Engine</h3>
             <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wide">Continuous Improvement Protocol</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
           <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
           <span className="text-[10px] font-bold text-emerald-500 uppercase">Optimizing</span>
        </div>
      </div>

      <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar">
        
        {/* 1. The "Hand-Held" Assurance Score */}
        <div>
           <div className="flex justify-between items-end mb-2">
              <span className="text-xs text-zinc-400 font-medium">Campaign Confidence Score</span>
              <span className="text-2xl font-bold text-white">94<span className="text-sm text-zinc-500 font-normal">/100</span></span>
           </div>
           <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: "94%" }}
                 transition={{ duration: 1.5, ease: "easeOut" }}
                 className="h-full bg-gradient-to-r from-primary to-accent"
              />
           </div>
           <p className="mt-2 text-[10px] text-zinc-500 flex items-center gap-1.5">
              <ShieldCheck size={12} className="text-emerald-500" />
              Verified by Human Supervisor (Sarah M.) • 24m ago
           </p>
        </div>

        {/* 2. The "Active Experiment" (A/B Test) */}
        <div className="bg-white/5 rounded-xl border border-white/5 p-4 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-accent" />
           
           <div className="flex justify-between items-start mb-4">
              <div>
                 <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles size={12} className="text-accent" />
                    Active Experiment
                 </h4>
                 <p className="text-[10px] text-zinc-400 mt-1">Testing "Price Anchor" vs "Value Stack" hook.</p>
              </div>
           </div>

           {/* Variant A */}
           <div className="mb-3">
              <div className="flex justify-between text-xs mb-1">
                 <span className="text-zinc-500">Variant A (Old)</span>
                 <span className="text-zinc-500">12% Conv.</span>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full">
                 <div className="w-[30%] h-full bg-zinc-600 rounded-full" />
              </div>
           </div>

           {/* Variant B (Winner) */}
           <div>
              <div className="flex justify-between text-xs mb-1">
                 <span className="text-white font-bold flex items-center gap-1">
                    Variant B (New) 
                    <span className="bg-emerald-500/20 text-emerald-500 text-[9px] px-1 rounded border border-emerald-500/20">WINNING</span>
                 </span>
                 <span className="text-emerald-400 font-bold">28% Conv.</span>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full">
                 <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "75%" }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.4)]" 
                 />
              </div>
           </div>

           <div className="mt-4 pt-3 border-t border-white/5 flex items-center gap-2 text-[10px] text-zinc-400">
              <div className="p-1 bg-accent/10 rounded-full text-accent"><TrendingUp size={10} /></div>
              System automatically shifting 80% traffic to Variant B.
           </div>
        </div>

        {/* 3. Recent Actions Log (Strategy, not raw data) */}
        <div>
           <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Optimization Log</h4>
           <div className="space-y-3">
              {[
                 { time: '2h ago', text: 'Increased outreach volume by 15% based on high response rate.', type: 'scale' },
                 { time: '5h ago', text: 'Detected bottleneck in "Booking" stage. Re-writing CTA.', type: 'fix' },
                 { time: '1d ago', text: 'Audience "Fitness Coaches" exhausted. Pivoting to "Wellness Founders".', type: 'pivot' },
              ].map((log, i) => (
                 <div key={i} className="flex gap-3 items-start group">
                    <div className={`mt-0.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                       log.type === 'scale' ? 'bg-emerald-500' : log.type === 'fix' ? 'bg-accent' : 'bg-primary'
                    }`} />
                    <div>
                       <p className="text-xs text-zinc-300 leading-relaxed group-hover:text-white transition-colors">{log.text}</p>
                       <span className="text-[10px] text-zinc-600 font-mono">{log.time}</span>
                    </div>
                 </div>
              ))}
           </div>
        </div>

      </div>
      
      {/* Footer */}
      <div className="bg-white/[0.02] p-3 border-t border-white/5 flex justify-center">
         <button className="text-[10px] text-primary hover:text-white transition-colors flex items-center gap-1 font-medium">
            View Full Strategy Report <ArrowRight size={10} />
         </button>
      </div>
    </Card>
  );
};