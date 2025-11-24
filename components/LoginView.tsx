import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowRight, AlertCircle, Bot, Fingerprint, Scan } from 'lucide-react';
import { Button } from './Button';
import { supabase } from '../lib/supabase';

interface Props {
  onRequestDemo?: () => void;
}

export const LoginView: React.FC<Props> = ({ onRequestDemo }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [scanning, setScanning] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setScanning(true);
    setError(null);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      if (data.user) {
        navigate('/agency');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setScanning(false);
      setError(err.message || 'Login failed');
      setShake(prev => prev + 1);
      setTimeout(() => setError(null), 3000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden font-sans">
      {/* Scanner Line Animation */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-primary/30 animate-scan-y" />
      </div>

      <motion.div
        key={shake}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1, x: error ? [0, -10, 10, -10, 10, 0] : 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-sm p-6"
      >
        <div className="bg-[#0A0A0C] border border-white/10 rounded-3xl p-8 shadow-[0_0_60px_-15px_rgba(0,0,0,1)] relative overflow-hidden group">
           
           {/* Decorative Corner Accents */}
           <div className="absolute top-4 left-4 w-4 h-4 border-l-2 border-t-2 border-white/20 rounded-tl-md" />
           <div className="absolute top-4 right-4 w-4 h-4 border-r-2 border-t-2 border-white/20 rounded-tr-md" />
           <div className="absolute bottom-4 left-4 w-4 h-4 border-l-2 border-b-2 border-white/20 rounded-bl-md" />
           <div className="absolute bottom-4 right-4 w-4 h-4 border-r-2 border-b-2 border-white/20 rounded-br-md" />

           <div className="text-center mb-10">
             <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10 relative">
               {scanning ? (
                   <motion.div 
                     animate={{ rotate: 360 }} 
                     transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                     className="absolute inset-0 border-t-2 border-primary rounded-full"
                   />
               ) : null}
               <Fingerprint className={`w-8 h-8 transition-colors ${scanning ? 'text-primary' : 'text-zinc-600'}`} />
             </div>
             <h2 className="text-2xl font-bold text-white tracking-tight">Vault Access</h2>
             <p className="text-zinc-500 text-xs uppercase tracking-widest mt-2 font-mono">Identity Verification</p>
           </div>

           <form onSubmit={handleSubmit} className="space-y-4 relative z-20">
             <div className="space-y-1">
               <label className="text-[10px] text-zinc-500 font-mono uppercase ml-1">Email Address</label>
               <input
                 type="email"
                 placeholder="agent@agency.com"
                 value={email}
                 onChange={(e) => setEmail(e.target.value)}
                 required
                 disabled={scanning}
                 className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-700 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-mono text-sm disabled:opacity-50 disabled:cursor-not-allowed"
               />
             </div>
             <div className="space-y-1">
               <label className="text-[10px] text-zinc-500 font-mono uppercase ml-1">Passcode</label>
               <input
                 type="password"
                 placeholder="••••••••"
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 required
                 disabled={scanning}
                 className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-700 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-mono text-sm disabled:opacity-50 disabled:cursor-not-allowed"
               />
             </div>

             <AnimatePresence>
               {error && (
                 <motion.div
                   initial={{ height: 0, opacity: 0 }}
                   animate={{ height: 'auto', opacity: 1 }}
                   exit={{ height: 0, opacity: 0 }}
                   className="text-red-500 text-xs flex items-center justify-center gap-2 overflow-hidden font-mono bg-red-500/10 py-2 rounded"
                 >
                   <AlertCircle size={12} /> {error}
                 </motion.div>
               )}
             </AnimatePresence>

             <Button type="submit" className="w-full mt-4" disabled={scanning}>
               {scanning ? 'Verifying...' : 'Unlock Dashboard'}
             </Button>
           </form>

           {onRequestDemo && (
             <div className="mt-8 text-center">
               <button
                  onClick={onRequestDemo}
                  className="text-xs text-zinc-500 hover:text-white transition-colors font-mono"
               >
                 Request Clearance Level 1
               </button>
             </div>
           )}
        </div>
      </motion.div>
    </div>
  );
};