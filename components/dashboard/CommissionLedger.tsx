import React from 'react';
import { motion } from 'framer-motion';
import { Card } from '../Card';
import { CreditCard, TrendingUp } from 'lucide-react';
import { DashboardMetrics } from '../../types';

interface Props {
  metrics: DashboardMetrics;
}

export const CommissionLedger: React.FC<Props> = ({ metrics }) => {
  const totalCredit = 3000;
  const percentageRemaining = (metrics.creditsRemaining / totalCredit) * 100;

  return (
    <Card className="!bg-[#0A0A0C] !border-white/5" noPadding>
      <div className="p-5">
         <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
               <div className="p-2 bg-white/5 rounded-lg border border-white/5">
                  <CreditCard className="w-5 h-5 text-white" />
               </div>
               <div>
                  <h3 className="text-sm font-bold text-white">Commission Credit</h3>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono">Remaining Balance</p>
               </div>
            </div>
            <div className="text-right">
               <p className="text-xl font-bold text-white font-mono">${metrics.creditsRemaining.toLocaleString()}</p>
            </div>
         </div>

         {/* Bar */}
         <div className="relative w-full h-4 bg-black/50 rounded-full overflow-hidden border border-white/5">
            <motion.div 
               initial={{ width: 0 }}
               animate={{ width: `${percentageRemaining}%` }}
               transition={{ duration: 1.5, ease: [0.23, 1, 0.32, 1] }}
               className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-accent"
            />
         </div>
         
         <div className="flex justify-between items-center mt-3 text-[10px] text-zinc-500 font-mono">
             <span>Burn Rate: $124/day</span>
             <span className="text-emerald-400 flex items-center gap-1">
                <TrendingUp size={10} /> 20.6x ROI
             </span>
         </div>
      </div>
    </Card>
  );
};