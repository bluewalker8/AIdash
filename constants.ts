import { LogEntry, DashboardMetrics } from './types';

export const MOCK_METRICS: DashboardMetrics = {
  creditsRemaining: 1450,
  revenueGenerated: 31000,
  roiMultiplier: 20.6,
  totalCallsBooked: 142
};

export const INITIAL_LOGS: LogEntry[] = [
  { id: '1', timestamp: '14:02', message: 'AI detected "Price Objection". Deploying "Investment Reframe"...', type: 'action' },
  { id: '2', timestamp: '14:05', message: 'Lead qualified (Score: 92/100). Booking link sent 🔗.', type: 'success' },
  { id: '3', timestamp: '14:07', message: 'Negative sentiment detected. Tagging for Sunday Review.', type: 'warning' },
  { id: '4', timestamp: '14:09', message: 'Analyzing DM request from @coach_sarah...', type: 'info' },
  { id: '5', timestamp: '14:11', message: 'Objection handled. Lead requested availability.', type: 'success' },
  { id: '6', timestamp: '14:12', message: 'Follow-up sequence initiated for lead #4092.', type: 'info' },
];

export const COLORS = {
  primary: '#635BFF', // Stripe Purple
  accent: '#FFE135', // Electric Banana
  background: '#050505', // Void Black
  card: '#0A0A0C', // Dark Matter
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
};