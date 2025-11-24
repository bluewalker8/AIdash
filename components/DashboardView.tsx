import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { CommissionLedger } from './dashboard/CommissionLedger';
import { OptimizationHub } from './dashboard/OptimizationHub';
import { MetricCard } from './dashboard/MetricCard';
import { PipelineVisualizer } from './dashboard/PipelineVisualizer';
import { PerformanceChart } from './dashboard/PerformanceChart';
import { DashboardLayout } from './layout/DashboardLayout';
import { Card } from './Card';
import { MOCK_METRICS } from '../constants';
import { Client } from '../types';
import { MessageSquare, Users, Target, Calendar, TrendingUp, Activity } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Props {}

export const DashboardView: React.FC<Props> = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const [client, setClient] = useState<Client | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (clientId) {
      loadClientData();
    }
  }, [clientId]);

  const loadClientData = async () => {
    if (!clientId) return;

    setIsLoading(true);
    try {
      // CRITICAL: Query the specific client by ID
      const { data: clientData, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', clientId)
        .single();

      if (error) throw error;
      setClient(clientData);

      // CRITICAL: Load leads for this specific client
      // All data queries must filter by client_id for multi-tenancy
      const { data: leadsData, error: leadsError } = await supabase
        .from('leads')
        .select('*')
        .eq('client_id', clientId)  // ⚠️ CRITICAL FILTER
        .order('created_at', { ascending: false });

      if (leadsError) throw leadsError;
      // Process leads data...
      // You can add state for leads here and pass to child components

    } catch (error) {
      console.error('Error loading client data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToAgency = () => {
    navigate('/agency');
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Loading..." showBackButton onBack={handleBackToAgency}>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-zinc-500 font-mono text-sm">Loading client data...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!client) {
    return (
      <DashboardLayout title="Client Not Found" showBackButton onBack={handleBackToAgency}>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-zinc-500 font-mono text-sm">Client not found</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={`Client: ${client.name}`}
      currentClientId={client.id}
      currentClientName={client.name}
      showBackButton
      onBack={handleBackToAgency}
    >
      <div className="grid grid-cols-12 gap-4">
        
        {/* ROW 1: High-Density Metrics (Span 12) */}
        <div className="col-span-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
           <MetricCard 
              title="Response Rate"
              value="47.2%"
              subValue="1,338 Verified"
              trend="12%"
              trendDirection="up"
              icon={MessageSquare}
              delay={0}
              sparklineData={[30, 40, 35, 50, 49, 60, 70, 90, 100]}
           />
           <MetricCard 
              title="Active Threads"
              value="2,847"
              subValue="Outreach Volume"
              trend="18%"
              trendDirection="up"
              icon={Users}
              delay={0.05}
              sparklineData={[10, 20, 15, 30, 40, 35, 50, 60, 80]}
           />
           <MetricCard 
              title="Qualified Leads"
              value="892"
              subValue="Ready for Booking"
              trend="24%"
              trendDirection="up"
              icon={Target}
              delay={0.1}
              sparklineData={[20, 30, 25, 40, 50, 45, 60, 70, 85]}
           />
           <MetricCard 
              title="Calls Booked"
              value="234"
              subValue="This Month"
              trend="31%"
              trendDirection="up"
              icon={Calendar}
              delay={0.15}
              color="text-accent"
              sparklineData={[5, 10, 8, 15, 20, 25, 40, 50, 65]}
           />
        </div>

        {/* ROW 2: The Pipeline Engine (Span 12) */}
        <Card className="col-span-12 !p-0 overflow-visible z-20" delay={0.2}>
           <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
           <div className="p-4 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-primary" />
                <h3 className="text-sm font-bold text-white">Conversion Pipeline</h3>
              </div>
              <span className="text-[10px] font-mono text-zinc-500 bg-white/5 px-2 py-1 rounded">
                 REALTIME_DATA_STREAM
              </span>
           </div>
           <div className="p-6 overflow-x-auto">
              <PipelineVisualizer />
           </div>
        </Card>

        {/* ROW 3: Left Column (Chart + Ledger) & Right Column (Scanning Intelligence) */}
        
        {/* Left Column (Span 8) */}
        <div className="col-span-12 lg:col-span-8 grid grid-cols-1 gap-4 h-full">
           
           {/* Chart */}
           <Card className="min-h-[320px] flex flex-col" delay={0.3}>
              <div className="flex items-center justify-between mb-4">
                 <div className="flex items-center gap-2">
                    <Activity size={16} className="text-primary" />
                    <h3 className="text-sm font-bold text-white">Performance Velocity</h3>
                 </div>
                 <div className="flex gap-2">
                    <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                       <span className="w-2 h-2 rounded-full bg-primary" /> Volume
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                       <span className="w-2 h-2 rounded-full bg-accent" /> Bookings
                    </div>
                 </div>
              </div>
              <div className="flex-1 w-full relative">
                 <PerformanceChart />
              </div>
           </Card>

           {/* Financials */}
           <CommissionLedger metrics={MOCK_METRICS} />
        </div>

        {/* Right Column (Span 4) - The New Strategy Engine */}
        <div className="col-span-12 lg:col-span-4 h-full min-h-[400px]">
           <OptimizationHub />
        </div>

      </div>
    </DashboardLayout>
  );
};