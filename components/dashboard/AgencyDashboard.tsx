import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Plus, CheckCircle, AlertCircle, Activity, Workflow } from 'lucide-react';
import { Client } from '../../types';
import { ClientOnboardingModal } from './ClientOnboardingModal';
import { DashboardLayout } from '../layout/DashboardLayout';
import { supabase } from '../../lib/supabase';

interface Props {}

export const AgencyDashboard: React.FC<Props> = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setClients(data || []);
    } catch (error) {
      console.error('Error loading clients:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClientClick = (clientId: string) => {
    navigate(`/client/${clientId}`);
  };

  const handleClientAdded = (newClient: Client) => {
    setClients(prev => [newClient, ...prev]);
    setIsModalOpen(false);
  };

  // Mock status values (all 100 for now - will be real data in the future)
  const getClientStatuses = () => ({
    ghl: 100,
    n8n: 100,
    scraping: 100,
    outreach: 100,
  });

  return (
    <DashboardLayout title="Agency View">
      {/* Header Actions */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Client Status Grid</h2>
          <p className="text-sm text-zinc-500 mt-1">Monitor all systems across your portfolio</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary hover:bg-primary/90 text-white px-4 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 transition-all shadow-[0_0_15px_hsla(var(--primary)/0.3)] hover:shadow-[0_0_25px_hsla(var(--primary)/0.5)]"
        >
          <Plus size={18} />
          Add Client
        </button>
      </div>

      {/* Client Status Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 animate-pulse">
              <div className="h-5 bg-zinc-800 rounded w-3/4 mb-4" />
              <div className="space-y-3">
                <div className="h-4 bg-zinc-800 rounded w-full" />
                <div className="h-4 bg-zinc-800 rounded w-full" />
                <div className="h-4 bg-zinc-800 rounded w-full" />
                <div className="h-4 bg-zinc-800 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : clients.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center">
          <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Activity className="w-8 h-8 text-zinc-600" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No Clients Yet</h3>
          <p className="text-zinc-500 mb-6 max-w-md mx-auto">
            Get started by adding your first client to begin monitoring their systems
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-semibold text-sm inline-flex items-center gap-2 transition-all"
          >
            <Plus size={18} />
            Add Your First Client
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {clients.map((client, index) => {
            const statuses = getClientStatuses();

            return (
              <motion.div
                key={client.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleClientClick(client.id)}
                className="bg-zinc-900 border border-zinc-800 hover:border-primary/50 rounded-xl p-6 cursor-pointer transition-all group"
              >
                {/* Client Header */}
                <div className="flex items-start justify-between mb-4 pb-4 border-b border-zinc-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center text-primary font-bold">
                      {client.logo_url ? (
                        <img src={client.logo_url} alt={client.name} className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        client.name.charAt(0)
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-white group-hover:text-primary transition-colors">
                        {client.name}
                      </h3>
                      <p className="text-xs text-zinc-600 font-mono mt-0.5">
                        {client.status === 'active' ? 'Active' : client.status === 'onboarding' ? 'Onboarding' : 'Inactive'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Status Grid */}
                <div className="space-y-3">
                  {/* GHL Status */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="text-emerald-500" size={16} />
                      <span className="text-sm text-zinc-400">GHL Status</span>
                    </div>
                    <span className="text-sm font-bold text-emerald-500">{statuses.ghl}</span>
                  </div>

                  {/* N8N Status */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Workflow className="text-emerald-500" size={16} />
                      <span className="text-sm text-zinc-400">N8N Status</span>
                    </div>
                    <span className="text-sm font-bold text-emerald-500">{statuses.n8n}</span>
                  </div>

                  {/* Scraping Status */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Activity className="text-emerald-500" size={16} />
                      <span className="text-sm text-zinc-400">Scraping Status</span>
                    </div>
                    <span className="text-sm font-bold text-emerald-500">{statuses.scraping}</span>
                  </div>

                  {/* Outreach Status */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="text-emerald-500" size={16} />
                      <span className="text-sm text-zinc-400">Outreach Status</span>
                    </div>
                    <span className="text-sm font-bold text-emerald-500">{statuses.outreach}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Client Onboarding Modal */}
      <ClientOnboardingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onClientAdded={handleClientAdded}
      />
    </DashboardLayout>
  );
};
