import React from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title: string;
  currentClientId?: string;
  currentClientName?: string;
  showBackButton?: boolean;
  onBack?: () => void;
  onOpenOnboarding?: () => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  title,
  currentClientId,
  currentClientName,
  showBackButton,
  onBack,
  onOpenOnboarding,
}) => {
  return (
    <div className="min-h-screen bg-background">
      {/* Fixed Sidebar */}
      <Sidebar
        currentClientId={currentClientId}
        currentClientName={currentClientName}
        onOpenOnboarding={onOpenOnboarding}
      />

      {/* Main Content Area (with left margin to account for fixed sidebar) */}
      <div className="ml-64 min-h-screen flex flex-col">
        {/* TopBar */}
        <TopBar title={title} showBackButton={showBackButton} onBack={onBack} />

        {/* Page Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
};
