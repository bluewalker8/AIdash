import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Building2, LayoutDashboard, Settings, LogOut, ChevronRight, UserPlus } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface SidebarProps {
  currentClientId?: string;
  currentClientName?: string;
  onOpenOnboarding?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentClientId, currentClientName, onOpenOnboarding }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const isAgencyView = location.pathname === '/agency';
  const isClientView = location.pathname.startsWith('/client/');

  return (
    <div className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col h-screen fixed left-0 top-0">
      {/* Logo/Brand */}
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-primary rounded-lg flex items-center justify-center">
            <Building2 className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-none">SellByChat</h1>
            <p className="text-zinc-500 text-xs font-mono">Mission Control</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {/* Agency View */}
        <button
          onClick={() => navigate('/agency')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            isAgencyView
              ? 'bg-primary text-white'
              : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
          }`}
        >
          <LayoutDashboard size={18} />
          <span className="font-medium text-sm">Agency View</span>
        </button>

        {/* Current Client (if viewing a client) */}
        {isClientView && currentClientName && (
          <div className="mt-6">
            <div className="text-xs text-zinc-600 uppercase tracking-wider font-mono mb-2 px-4">
              Current Client
            </div>
            <button
              onClick={() => navigate(`/client/${currentClientId}`)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-zinc-800 text-white border border-primary/30"
            >
              <Building2 size={18} className="text-primary" />
              <span className="font-medium text-sm flex-1 text-left truncate">
                {currentClientName}
              </span>
              <ChevronRight size={16} className="text-zinc-600" />
            </button>

            {/* Onboarding option for this client */}
            {onOpenOnboarding && (
              <button
                onClick={onOpenOnboarding}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg mt-2 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-all"
              >
                <UserPlus size={18} />
                <span className="font-medium text-sm">Onboarding</span>
              </button>
            )}
          </div>
        )}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-zinc-800 space-y-2">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white transition-all"
        >
          <LogOut size={18} />
          <span className="font-medium text-sm">Sign Out</span>
        </button>
      </div>
    </div>
  );
};
