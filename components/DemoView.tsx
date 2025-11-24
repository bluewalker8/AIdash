import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Calendar, ArrowRight, ShieldCheck, X } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';

interface Props {
  onClose: () => void;
}

export const DemoView: React.FC<Props> = ({ onClose }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background overflow-y-auto"
    >
      <div className="absolute inset-0 bg-noise opacity-[0.05] pointer-events-none" />
      
      {/* Close Button */}
      <button 
        onClick={onClose}
        className="fixed top-6 right-6 z-50 p-2 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 text-white transition-colors backdrop-blur-md"
      >
        <X size={24} />
      </button>

      <div className="max-w-6xl mx-auto px-4 py-20 lg:py-28 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Column: Copy */}
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-block px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary font-bold text-xs tracking-widest uppercase mb-6 font-mono">
              Limited Availability: Q3 2025
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-bold text-white leading-[0.95] mb-6 tracking-tighter">
              Stop Burning Leads. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-yellow-600">
                Start Cloning Yourself.
              </span>
            </h1>
            
            <p className="text-xl text-zinc-400 mb-8 font-light leading-relaxed border-l-2 border-primary pl-6">
              It’s not your fault your VAs miss DMs. Humans need sleep. 
              <span className="font-bold text-white"> Nano Banana doesn't.</span>
            </p>

            <div className="space-y-6 mb-10">
              <div className="flex items-start gap-4">
                <div className="bg-red-500/10 p-2 rounded text-red-500 mt-1"><X size={20} /></div>
                <div>
                  <h4 className="text-white font-bold">Agencies want Retainers</h4>
                  <p className="text-zinc-400 text-sm">They get paid for "effort", regardless of if you eat.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-2 rounded text-primary mt-1"><CheckCircle size={20} /></div>
                <div>
                  <h4 className="text-white font-bold">We want Results</h4>
                  <p className="text-zinc-400 text-sm">Our "Gift Card" model means we work for free until you make ROI.</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Calendar & Offer */}
          <motion.div
             initial={{ x: 50, opacity: 0 }}
             animate={{ x: 0, opacity: 1 }}
             transition={{ duration: 0.6, delay: 0.2 }}
             className="relative"
          >
             {/* The Card */}
             <Card className="relative z-10 !p-0 bg-card">
                <div className="bg-white/5 px-6 py-4 border-b border-white/5 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-bold text-white">
                    <Calendar className="text-primary" size={18} />
                    Book Deployment Strategy
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-zinc-400 uppercase tracking-wider font-mono">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    2 Slots Left Today
                  </span>
                </div>
                
                {/* Mock Calendar UI */}
                <div className="p-8 flex flex-col items-center justify-center min-h-[400px] bg-black/20">
                   <p className="text-zinc-500 mb-6 text-center font-mono text-sm">Select time zone to continue</p>
                   <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
                      {['10:00 AM', '11:30 AM', '2:00 PM', '4:15 PM'].map(time => (
                        <button key={time} className="w-full py-3 border border-white/10 rounded hover:bg-primary hover:text-black hover:border-primary transition-all text-zinc-300 font-mono text-sm">
                          {time}
                        </button>
                      ))}
                   </div>
                   <Button className="mt-8 w-full max-w-xs">
                      Confirm Selection <ArrowRight size={16} />
                   </Button>
                </div>
                
                {/* Guarantee Footer */}
                <div className="bg-primary/5 border-t border-primary/10 p-4 flex items-center gap-3">
                   <ShieldCheck className="text-primary shrink-0" size={24} />
                   <p className="text-xs text-zinc-300">
                     <strong className="text-primary block uppercase tracking-wide mb-0.5 font-mono">Gift Card Guarantee</strong>
                     If we don't book calls, our service effectively costs $0.
                   </p>
                </div>
             </Card>

             {/* Decorative Elements behind */}
             <div className="absolute -top-10 -right-10 w-64 h-64 bg-primary/20 rounded-full blur-[100px]" />
          </motion.div>

        </div>
      </div>
    </motion.div>
  );
};