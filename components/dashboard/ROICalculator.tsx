import React from 'react';
import CountUp from 'react-countup';
import { Card } from '../Card';
import { TrendingUp, ArrowUpRight } from 'lucide-react';
import { DashboardMetrics } from '../../types';

interface Props {
  metrics: DashboardMetrics;
}

export const ROICalculator: React.FC<Props> = ({ metrics }) => {
  return (
    <Card className="col-span-12 lg:col-span-4 flex flex-col justify-center bg-gradient-to-br from-card to-primary/5" delay={0.1}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-zinc-500 text-sm font-mono uppercase tracking-wider mb-2">Current ROI</p>
          <p className="text-6xl font-bold text-white tracking-tighter">
            <CountUp end={metrics.roiMultiplier} decimals={1} duration={2.5} />
            <span className="text-primary text-4xl ml-1">x</span>
          </p>
        </div>
        <div className="p-3 bg-primary rounded-full shadow-[0_0_20px_hsla(var(--primary)/0.4)]">
          <ArrowUpRight className="w-6 h-6 text-background" />
        </div>
      </div>
      
      <div className="mt-6 pt-6 border-t border-white/5">
        <div className="flex justify-between items-center">
          <span className="text-sm text-zinc-400">Return on Deposit</span>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded flex items-center gap-1 border border-emerald-400/20">
            <TrendingUp size={12} /> Top 1%
          </span>
        </div>
      </div>
    </Card>
  );
};