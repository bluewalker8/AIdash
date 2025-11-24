import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Building2, CheckCircle, AlertCircle, X, AlertTriangle, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { OnboardingWizard } from '../components/onboarding/OnboardingWizard';

interface Client {
  id: string;
  name: string;
  ghl_location_id: string;
  status: string;
  logo_url?: string;
  created_at: string;
  health_status?: string;
  last_error_message?: string;
  contact_email?: string;
  pipeline_config?: any;
}

export const AgencyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<string | null>(null);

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

  const handleDeleteClient = async (clientId: string) => {
    try {
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', clientId);

      if (error) throw error;

      // Remove from state
      setClients(clients.filter(c => c.id !== clientId));
      setClientToDelete(null);
    } catch (error) {
      console.error('Error deleting client:', error);
      alert('Failed to delete client');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Glass-effect Navigation */}
      <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-semibold tracking-tight">Agency Command Center</h1>
          </div>
          <button
            onClick={() => setIsWizardOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white text-zinc-950 rounded-lg font-medium text-sm hover:bg-zinc-200 transition-colors"
          >
            <Plus size={16} />
            Add Client
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight mb-2">Your Clients</h2>
          <p className="text-zinc-400">Manage and monitor all client accounts</p>
        </div>

        {/* Client Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-48 bg-zinc-900 border border-zinc-800 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : clients.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 border border-dashed border-zinc-800 rounded-xl">
            <Building2 className="w-16 h-16 text-zinc-700 mb-4" />
            <h3 className="text-xl font-semibold text-zinc-400 mb-2">No clients yet</h3>
            <p className="text-zinc-600 mb-6">Get started by adding your first client</p>
            <button
              onClick={() => setIsWizardOpen(true)}
              className="flex items-center gap-2 px-6 py-3 bg-white text-zinc-950 rounded-lg font-medium hover:bg-zinc-200 transition-colors"
            >
              <Plus size={18} />
              Add Your First Client
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clients.map((client) => (
              <div
                key={client.id}
                onClick={() => handleClientClick(client.id)}
                className="group bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl p-6 cursor-pointer transition-all hover:shadow-lg hover:shadow-zinc-900/50 relative"
              >
                {/* Delete Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setClientToDelete(client.id);
                  }}
                  className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 hover:text-red-300"
                  title="Delete client"
                >
                  <Trash2 size={16} />
                </button>

                {/* Health Status Indicator */}
                {client.health_status === 'error' && (
                  <div
                    className="absolute top-3 right-3 group/error"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="relative">
                      <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white animate-pulse cursor-help">
                        <AlertTriangle size={18} />
                      </div>
                      {/* Tooltip */}
                      <div className="absolute top-10 right-0 w-64 bg-zinc-950 border border-red-500/30 rounded-lg p-3 opacity-0 group-hover/error:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl">
                        <p className="text-xs text-red-400 font-semibold mb-1">System Error</p>
                        <p className="text-xs text-zinc-300">{client.last_error_message || 'Unknown error occurred'}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                      {client.logo_url ? (
                        <img
                          src={client.logo_url}
                          alt={client.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        client.name.charAt(0)
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors">
                        {client.name}
                      </h3>
                      <p className="text-xs text-zinc-500 font-mono">{client.ghl_location_id}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                  <div className="flex items-center gap-2">
                    {client.status === 'active' ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                        <span className="text-sm text-emerald-500 font-medium">Active</span>
                      </>
                    ) : client.status === 'onboarding' ? (
                      <>
                        <AlertCircle className="w-4 h-4 text-amber-500" />
                        <span className="text-sm text-amber-500 font-medium">Onboarding</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-zinc-600" />
                        <span className="text-sm text-zinc-600 font-medium">Paused</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Onboarding Wizard */}
      <OnboardingWizard
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onComplete={(client) => {
          setClients([client, ...clients]);
          setIsWizardOpen(false);
        }}
      />

      {/* Delete Confirmation Modal */}
      {clientToDelete && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-md w-full">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Delete Client?
                </h3>
                <p className="text-sm text-zinc-400">
                  This will permanently delete this client and all associated data. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setClientToDelete(null)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteClient(clientToDelete)}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
              >
                Delete Client
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
