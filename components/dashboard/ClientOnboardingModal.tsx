import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Building2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Client } from '../../types';
import { supabase } from '../../lib/supabase';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onClientAdded: (client: Client) => void;
}

export const ClientOnboardingModal: React.FC<Props> = ({ isOpen, onClose, onClientAdded }) => {
  const [clientName, setClientName] = useState('');
  const [ghlLocationId, setGhlLocationId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!clientName.trim() || !ghlLocationId.trim()) {
      setError('Both fields are required');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { data, error: insertError } = await supabase
        .from('clients')
        .insert([{
          name: clientName.trim(),
          ghl_location_id: ghlLocationId.trim(),
          status: 'onboarding'
        }])
        .select()
        .single();

      if (insertError) throw insertError;

      if (data) {
        // Show success message
        setSuccess(true);

        // Wait 1.5 seconds to show success, then close
        setTimeout(() => {
          onClientAdded(data);
          handleClose();
        }, 1500);
      }
    } catch (err: any) {
      console.error('Error adding client:', err);
      setError(err.message || 'Failed to add client');
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setClientName('');
    setGhlLocationId('');
    setError(null);
    setSuccess(false);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-card border border-white/10 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 border-b border-white/5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 bg-primary/20 rounded-lg flex items-center justify-center">
                      <Building2 className="text-primary w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">Add New Client</h2>
                      <p className="text-xs text-zinc-500 mt-1">Onboard a client to your agency</p>
                    </div>
                  </div>
                  <button
                    onClick={handleClose}
                    className="text-zinc-500 hover:text-white transition-colors"
                    disabled={isSubmitting}
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Success State */}
              {success ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-8 text-center"
                >
                  <div className="h-16 w-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="text-emerald-500 w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    Client {clientName} Onboarded!
                  </h3>
                  <p className="text-sm text-zinc-400 mb-4">
                    Webhooks are ready to receive data from GoHighLevel
                  </p>
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <p className="text-xs text-zinc-500 uppercase tracking-widest font-mono mb-2">
                      Webhook URL
                    </p>
                    <p className="text-xs font-mono text-primary break-all">
                      https://your-app.run.app/api/webhooks/universal-listener
                    </p>
                  </div>
                </motion.div>
              ) : (
                /* Form */
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  {/* Client Name */}
                  <div>
                    <label className="block text-xs text-zinc-500 uppercase tracking-widest font-mono mb-2">
                      Client Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g., Acme Corporation"
                      disabled={isSubmitting}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* GHL Location ID */}
                  <div>
                    <label className="block text-xs text-zinc-500 uppercase tracking-widest font-mono mb-2">
                      GHL Location ID <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={ghlLocationId}
                      onChange={(e) => setGhlLocationId(e.target.value)}
                      placeholder="e.g., acme-location-123"
                      disabled={isSubmitting}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <p className="text-xs text-zinc-600 mt-2">
                      Find this in your GoHighLevel location settings
                    </p>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex items-start gap-2"
                    >
                      <AlertCircle className="text-red-500 w-4 h-4 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-red-400">{error}</p>
                    </motion.div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleClose}
                      disabled={isSubmitting}
                      className="flex-1 px-4 py-3 border border-white/10 rounded-lg text-white hover:bg-white/5 transition-all font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || !clientName.trim() || !ghlLocationId.trim()}
                      className="flex-1 px-4 py-3 bg-primary hover:bg-primary/90 rounded-lg text-white font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_hsla(var(--primary)/0.3)] hover:shadow-[0_0_25px_hsla(var(--primary)/0.5)]"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                              fill="none"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          Adding...
                        </span>
                      ) : (
                        'Add Client'
                      )}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
