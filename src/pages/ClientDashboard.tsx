import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, Users, Target, MessageSquare, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { OnboardingWizard } from '../components/onboarding/OnboardingWizard';

interface Client {
  id: string;
  name: string;
  ghl_location_id: string;
  status: string;
  logo_url?: string;
}

interface Lead {
  id: string;
  client_id: string;
  ghl_contact_id: string;
  full_name: string;
  source_type: string;
  current_stage: string;
  stage_order: number;
  has_replied: boolean;
  last_updated: string;
}

export const ClientDashboard: React.FC = () => {
  const { id: clientId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [client, setClient] = useState<Client | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  useEffect(() => {
    if (clientId) {
      loadClientData();
    }
  }, [clientId]);

  const loadClientData = async () => {
    if (!clientId) return;

    setIsLoading(true);
    try {
      // Fetch client info
      const { data: clientData, error: clientError } = await supabase
        .from('clients')
        .select('*')
        .eq('id', clientId)
        .single();

      if (clientError) throw clientError;
      setClient(clientData);

      // Fetch leads for THIS CLIENT ONLY
      const { data: leadsData, error: leadsError } = await supabase
        .from('leads')
        .select('*')
        .eq('client_id', clientId) // 🔒 CRITICAL: Multi-tenancy filter
        .order('created_at', { ascending: false });

      if (leadsError) throw leadsError;
      setLeads(leadsData || []);
    } catch (error) {
      console.error('Error loading client data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate metrics from filtered leads
  const totalLeads = leads.length;
  const activeThreads = leads.filter((l) => l.has_replied).length;
  const qualifiedLeads = leads.filter((l) => l.stage_order >= 3).length;
  const callsBooked = leads.filter((l) => l.current_stage === 'LINK_SENT').length;

  if (isLoading) {
    return (
      <DashboardLayout title="Loading..." currentClientId={clientId} currentClientName="">
        <div className="flex items-center justify-center py-12">
          <div className="text-zinc-500">Loading client data...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!client) {
    return (
      <DashboardLayout title="Not Found" currentClientId={clientId} currentClientName="">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-zinc-400 mb-4">Client not found</h2>
            <button
              onClick={() => navigate('/agency')}
              className="px-4 py-2 bg-white text-zinc-950 rounded-lg font-medium hover:bg-zinc-200 transition-colors"
            >
              Back to Agency
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={client.name}
      currentClientId={clientId}
      currentClientName={client.name}
      showBackButton={true}
      onBack={() => navigate('/agency')}
      onOpenOnboarding={() => setIsOnboardingOpen(true)}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight mb-2 text-white">Performance Overview</h2>
          <p className="text-zinc-400">Real-time metrics for {client.name}</p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-500" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{totalLeads}</div>
            <div className="text-sm text-zinc-400">Total Leads</div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-purple-500" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{activeThreads}</div>
            <div className="text-sm text-zinc-400">Active Threads</div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-emerald-500" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{qualifiedLeads}</div>
            <div className="text-sm text-zinc-400">Qualified Leads</div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-amber-500" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{callsBooked}</div>
            <div className="text-sm text-zinc-400">Calls Booked</div>
          </div>
        </div>

        {/* Leads Table */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-800">
            <h3 className="text-lg font-semibold">Recent Leads</h3>
            <p className="text-sm text-zinc-400 mt-1">Latest leads for this client</p>
          </div>

          {leads.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Users className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <p className="text-zinc-400">No leads yet for this client</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-zinc-950 border-b border-zinc-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">
                      Source
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">
                      Stage
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-zinc-800/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-white">{lead.full_name}</div>
                        <div className="text-xs text-zinc-500 font-mono">{lead.ghl_contact_id}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-zinc-400">{lead.source_type}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400">
                          {lead.current_stage}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {lead.has_replied ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-700 text-zinc-400">
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Onboarding Wizard */}
      <OnboardingWizard
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onComplete={() => {
          setIsOnboardingOpen(false);
          loadClientData();
        }}
      />
    </DashboardLayout>
  );
};
