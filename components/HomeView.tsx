import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from './Button';
import { Card } from './Card';
import { Bot, ArrowRight, Zap, ShieldCheck, Terminal, Clock, User, CheckCircle2, CreditCard, TrendingUp, XCircle } from 'lucide-react';
import CountUp from 'react-countup';

interface Props {
  onLogin: () => void;
  onBookDemo: () => void;
}

// --- SUB-COMPONENTS ---

const CommissionSimulator = () => {
  const [ticketPrice, setTicketPrice] = useState(5000);
  const deposit = 3000;
  const commissionRate = 0.10; // 10% assumption
  const commissionPerDeal = ticketPrice * commissionRate;
  const freeDeals = Math.floor(deposit / commissionPerDeal);
  const revenueGenerated = freeDeals * ticketPrice;
  
  const maxPrice = 20000;
  const progress = ((ticketPrice - 3000) / (maxPrice - 3000)) * 100;

  return (
    <div className="h-full flex flex-col justify-between p-6 bg-gradient-to-br from-card to-zinc-900/50 border border-white/10 rounded-2xl relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none" />
      
      <div className="relative z-10">
        <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
           <CreditCard className="text-accent" size={20} />
           Commission Simulator
        </h3>
        <p className="text-xs text-zinc-400 font-mono mb-6">See how far your $3k deposit goes.</p>
        
        {/* Slider Section */}
        <div className="mb-8">
          <div className="flex justify-between text-sm font-bold text-white mb-2">
             <span>Your Offer Price</span>
             <span className="text-accent">${ticketPrice.toLocaleString()}</span>
          </div>
          <input 
            type="range" 
            min="3000" 
            max="20000" 
            step="500" 
            value={ticketPrice}
            onChange={(e) => setTicketPrice(Number(e.target.value))}
            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-accent"
          />
          <div className="flex justify-between text-[10px] text-zinc-500 font-mono mt-1">
             <span>$3k</span>
             <span>$20k</span>
          </div>
        </div>

        {/* Visual Proof */}
        <div className="bg-black/40 rounded-xl p-4 border border-white/5 space-y-3">
           <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <span className="text-zinc-400 text-sm">Commission/Deal</span>
              <span className="text-white font-mono">${commissionPerDeal}</span>
           </div>
           <div className="flex justify-between items-center">
              <span className="text-accent text-sm font-bold uppercase tracking-wide">"Free" Deals</span>
              <span className="text-4xl font-bold text-white">{freeDeals}</span>
           </div>
        </div>
      </div>

      <div className="relative z-10 mt-6">
        <div className="bg-primary/20 border border-primary/30 p-4 rounded-lg">
           <p className="text-sm text-zinc-200 leading-relaxed">
             At this price point, we will generate <span className="font-bold text-white text-glow">${revenueGenerated.toLocaleString()}</span> in revenue before you pay us a single extra cent in fees.
           </p>
        </div>
      </div>
    </div>
  );
};

const StripeWaterfall = () => {
  const payments = [
    { id: 1, amount: 5000, source: 'Strategy Call', time: '2m ago' },
    { id: 2, amount: 3000, source: 'Consulting Pack', time: '12m ago' },
    { id: 3, amount: 997, source: 'Course Sale', time: '24m ago' },
    { id: 4, amount: 5000, source: 'Strategy Call', time: '45m ago' },
    { id: 5, amount: 10000, source: 'Mastermind', time: '1h ago' },
    { id: 6, amount: 3000, source: 'Consulting Pack', time: '1h 15m ago' },
  ];
  
  return (
    <div className="h-full bg-[#0A0A0C] border border-white/10 rounded-2xl overflow-hidden relative">
      <div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-[#0A0A0C] to-transparent z-20" />
      <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#0A0A0C] to-transparent z-20" />
      
      <div className="p-4 border-b border-white/5 bg-white/5">
         <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            Live Transaction Feed
         </h3>
      </div>

      <div className="h-[300px] overflow-hidden relative">
         <div className="animate-scroll-vertical space-y-3 p-4">
            {[...payments, ...payments, ...payments].map((p, i) => (
               <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 bg-primary rounded flex items-center justify-center font-bold text-white text-xs">S</div>
                     <div>
                        <div className="text-white text-sm font-bold">${p.amount.toLocaleString()}</div>
                        <div className="text-[10px] text-zinc-500 uppercase">{p.source}</div>
                     </div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-500">{p.time}</span>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
};

// --- MAIN VIEW ---

export const HomeView: React.FC<Props> = ({ onLogin, onBookDemo }) => {
  const physicsTransition = { type: 'spring' as const, stiffness: 100, damping: 20 };

  return (
    <div className="min-h-screen bg-background bg-noise text-foreground selection:bg-accent selection:text-accent-foreground font-sans">
      
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-[0_0_20px_hsla(var(--primary)/0.4)]">
              <Bot className="text-white w-6 h-6" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">SellByChat<span className="text-primary">.ai</span></span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={onLogin}
              className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-600 transition-all"
            >
              Login
            </button>
            <Button onClick={onBookDemo} variant="cta" className="!py-2.5 !px-5 font-mono uppercase text-xs">
              Deploy Agent
            </Button>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-24 px-4">
        
        {/* SECTION 1: HERO (Above The Fold) */}
        <div className="max-w-7xl mx-auto mb-32">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
            
            {/* Hero Copy */}
            <div className="lg:col-span-7 space-y-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={physicsTransition}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-bold uppercase tracking-wider"
              >
                <Zap size={12} /> New: The "Gift Card" Protocol
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...physicsTransition, delay: 0.1 }}
                className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.05] tracking-tight"
              >
                Add $60,000 In Revenue In 30 Days <span className="text-zinc-500">Without Hiring A Human.</span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...physicsTransition, delay: 0.2 }}
                className="text-xl text-zinc-400 leading-relaxed max-w-2xl"
              >
                The first AI Setter that works on a <span className="text-white font-bold">"Gift Card"</span> basis. 
                We don't get paid a cent until you close deals. 100% of your setup fee is credited back as commissions.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...physicsTransition, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Button variant="cta" onClick={onBookDemo} className="text-base px-8 py-4 w-full sm:w-auto shadow-xl shadow-accent/10">
                   Deploy Nano Banana - Risk Free <ArrowRight size={18} />
                </Button>
                <p className="text-xs text-zinc-500 sm:hidden text-center mt-2">No credit card required for demo.</p>
              </motion.div>
            </div>

            {/* Hero Visual: Commission Simulator */}
            <motion.div 
               className="lg:col-span-5 h-[500px]"
               initial={{ opacity: 0, x: 50 }}
               animate={{ opacity: 1, x: 0 }}
               transition={{ ...physicsTransition, delay: 0.4 }}
            >
              <CommissionSimulator />
            </motion.div>
          </div>
        </div>

        {/* SECTION 2: PAIN VS PROOF */}
        <div className="max-w-5xl mx-auto mb-32">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* The Old Way */}
              <div className="p-8 rounded-2xl border border-white/5 bg-white/[0.02] grayscale opacity-70 hover:opacity-100 transition-opacity">
                 <div className="flex justify-between mb-6">
                    <h3 className="font-bold text-zinc-400">Human VA</h3>
                    <XCircle className="text-red-500" />
                 </div>
                 <div className="space-y-4 text-sm">
                    <div className="flex justify-between border-b border-white/5 pb-2">
                       <span className="text-zinc-500">Status</span>
                       <span className="text-zinc-300 flex items-center gap-2"><Clock size={14}/> Sleeping</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2">
                       <span className="text-zinc-500">Reaction Time</span>
                       <span className="text-zinc-300">4 Hours</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2">
                       <span className="text-zinc-500">Cost Model</span>
                       <span className="text-red-400 font-bold">$2,000/mo Retainer</span>
                    </div>
                 </div>
              </div>

              {/* The New Way */}
              <div className="p-8 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-transparent shadow-[0_0_50px_hsla(var(--primary)/0.15)] relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[60px]" />
                 <div className="flex justify-between mb-6 relative z-10">
                    <h3 className="font-bold text-white flex items-center gap-2">
                       Nano Banana 
                       <span className="px-2 py-0.5 rounded bg-primary text-[10px] text-white uppercase">Pro</span>
                    </h3>
                    <CheckCircle2 className="text-emerald-400" />
                 </div>
                 <div className="space-y-4 text-sm relative z-10">
                    <div className="flex justify-between border-b border-white/10 pb-2">
                       <span className="text-zinc-400">Status</span>
                       <span className="text-emerald-400 flex items-center gap-2 font-bold"><Zap size={14}/> Hunting</span>
                    </div>
                    <div className="flex justify-between border-b border-white/10 pb-2">
                       <span className="text-zinc-400">Reaction Time</span>
                       <span className="text-white font-bold">4 Seconds</span>
                    </div>
                    <div className="flex justify-between border-b border-white/10 pb-2">
                       <span className="text-zinc-400">Cost Model</span>
                       <span className="text-accent font-bold">100% Commission</span>
                    </div>
                 </div>
              </div>
           </div>
           <p className="text-center text-zinc-500 mt-6 text-sm">Stop paying retainers for "effort". Start paying commissions for "results".</p>
        </div>

        {/* SECTION 3: BENTO VALUE STACK */}
        <div className="max-w-7xl mx-auto mb-24">
           <h2 className="text-center text-3xl md:text-5xl font-bold text-white mb-16">
              Engineered For <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Brutal Effectiveness.</span>
           </h2>
           
           <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-auto md:h-[600px]">
              
              {/* Card 1: The Facility (Large) */}
              <div className="md:col-span-7 md:row-span-2 rounded-2xl bg-card border border-white/10 p-8 relative overflow-hidden group">
                 <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                 <div className="relative z-10 h-full flex flex-col justify-between">
                    <div>
                       <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center mb-6 border border-white/10">
                          <Bot className="text-primary" />
                       </div>
                       <h3 className="text-3xl font-bold text-white mb-4">Your 24/7 Sales Cloning Facility.</h3>
                       <p className="text-zinc-400 leading-relaxed max-w-md">
                          We train the AI on your best sales calls. It learns your tonality, your objection handling, and your offer. 
                          Then we clone it 1,000x. It never sleeps, never complains, and never asks for a raise.
                       </p>
                    </div>
                    <div className="bg-black/50 p-4 rounded-xl border border-white/5 flex items-center gap-4 mt-8">
                       <Terminal className="text-zinc-500" />
                       <div className="font-mono text-xs text-emerald-500">
                          {'> SYSTEM_READY'}<br/>{'> CLONING_PROCESS_COMPLETE'}
                       </div>
                    </div>
                 </div>
              </div>

              {/* Card 2: The Social Proof (Tall) */}
              <div className="md:col-span-5 md:row-span-2">
                 <StripeWaterfall />
              </div>

           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <div className="p-6 rounded-2xl bg-card border border-white/10 hover:border-accent/50 transition-colors group">
                 <ShieldCheck className="text-accent mb-4 w-8 h-8" />
                 <h4 className="text-white font-bold text-lg mb-2">We Delete The Risk</h4>
                 <p className="text-xs text-zinc-400">If we don't perform, the service costs $0. Our incentives are perfectly aligned with yours.</p>
              </div>
              <div className="p-6 rounded-2xl bg-card border border-white/10 hover:border-accent/50 transition-colors group">
                 <Clock className="text-accent mb-4 w-8 h-8" />
                 <h4 className="text-white font-bold text-lg mb-2">Setup In 15 Minutes</h4>
                 <p className="text-xs text-zinc-400">Connect your IG. Upload 3 sales calls. Our proprietary "Grok" engine does the rest.</p>
              </div>
              <div className="p-6 rounded-2xl bg-card border border-white/10 hover:border-accent/50 transition-colors group">
                 <TrendingUp className="text-accent mb-4 w-8 h-8" />
                 <h4 className="text-white font-bold text-lg mb-2">Infinite Scalability</h4>
                 <p className="text-xs text-zinc-400">Need to handle 100 leads a day? Or 10,000? Nano Banana scales instantly without hiring.</p>
              </div>
           </div>
        </div>

        {/* FOOTER CTA */}
        <div className="max-w-4xl mx-auto text-center py-20 border-t border-white/5">
           <h2 className="text-4xl font-bold text-white mb-8">Ready To Clone Yourself?</h2>
           <Button variant="cta" onClick={onBookDemo} className="text-lg px-10 py-5">
              Get Your Gift Card Strategy
           </Button>
           <p className="text-zinc-500 text-sm mt-6 font-mono">Limited availability for Q3 2025.</p>
        </div>

      </main>
    </div>
  );
};