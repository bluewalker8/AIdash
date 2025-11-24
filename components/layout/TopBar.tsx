import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TopBarProps {
  title: string;
  showBackButton?: boolean;
  onBack?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ title, showBackButton, onBack }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/agency');
    }
  };

  return (
    <div className="h-16 bg-zinc-900/50 border-b border-zinc-800 flex items-center px-6 backdrop-blur-sm sticky top-0 z-10">
      <div className="flex items-center gap-4 flex-1">
        {showBackButton && (
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
          >
            <ChevronLeft size={20} />
            <span className="text-sm font-medium">Back to Agency</span>
          </button>
        )}

        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-white">{title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-xs text-zinc-500 font-mono">
          {new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          })}
        </div>
      </div>
    </div>
  );
};
