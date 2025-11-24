export enum ViewState {
  HOME = 'HOME',
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  DEMO = 'DEMO',
  AGENCY = 'AGENCY'
}

export interface Client {
  id: string;
  name: string;
  ghl_location_id: string;
  status: 'active' | 'inactive' | 'onboarding';
  logo_url?: string;
  created_at?: string;
}

export interface Lead {
  id: string;
  client_id: string;
  ghl_contact_id: string;
  full_name: string;
  source_type: string;
  current_stage: string;
  stage_order: number;
  has_replied: boolean;
  last_updated: string;
  created_at?: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'action';
}

export interface DashboardMetrics {
  creditsRemaining: number;
  revenueGenerated: number;
  roiMultiplier: number;
  totalCallsBooked: number;
}