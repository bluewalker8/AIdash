import React, { useState } from 'react';
import { X, ChevronRight, ChevronLeft, Check, Copy, Plus, Trash2, GripVertical } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface PipelineStage {
  name: string;
  order: number;
}

interface OnboardingWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (client: any) => void;
}

const TOTAL_STEPS = 9;

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ isOpen, onClose, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Data
  const [clientName, setClientName] = useState('');
  const [ghlLocationId, setGhlLocationId] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [workflowId, setWorkflowId] = useState('');
  const [pipelineStages, setPipelineStages] = useState<PipelineStage[]>([
    { name: 'Opens', order: 1 },
    { name: 'Replied', order: 2 },
    { name: 'Discovery', order: 3 },
    { name: 'Pitched', order: 4 },
    { name: 'Link Sent', order: 5 },
  ]);

  // Dashboard API URL for copy
  const dashboardApiUrl = `https://sellbychat-ai-604685262734.us-west1.run.app/api/webhooks/universal-listener`;

  const handleNext = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleAddStage = () => {
    const newOrder = pipelineStages.length + 1;
    setPipelineStages([...pipelineStages, { name: '', order: newOrder }]);
  };

  const handleRemoveStage = (order: number) => {
    const updated = pipelineStages
      .filter((s) => s.order !== order)
      .map((s, idx) => ({ ...s, order: idx + 1 }));
    setPipelineStages(updated);
  };

  const handleStageNameChange = (order: number, newName: string) => {
    setPipelineStages(
      pipelineStages.map((s) => (s.order === order ? { ...s, name: newName } : s))
    );
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
      const { data, error } = await supabase
        .from('clients')
        .insert([
          {
            name: clientName,
            ghl_location_id: ghlLocationId,
            contact_email: contactEmail,
            pipeline_config: pipelineStages,
            status: 'onboarding',
            health_status: 'healthy',
          },
        ])
        .select()
        .single();

      if (error) throw error;

      onComplete(data);
      onClose();
    } catch (error: any) {
      console.error('Error creating client:', error);
      alert(error.message || 'Failed to create client');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const canProceed = () => {
    if (currentStep === 1) return clientName && ghlLocationId && contactEmail;
    if (currentStep === 6) return workflowId;
    if (currentStep === 8) return pipelineStages.every((s) => s.name.trim());
    return true;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-8 py-6 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Client Onboarding Wizard</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Step {currentStep} of {TOTAL_STEPS}
            </p>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-2 bg-zinc-800">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300"
            style={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
          />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {/* Step 1: Basic Info */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Client Information</h3>
                <p className="text-zinc-400 text-sm">Enter the basic details for this client</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g., Acme Fitness"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    GHL Location ID *
                  </label>
                  <input
                    type="text"
                    value={ghlLocationId}
                    onChange={(e) => setGhlLocationId(e.target.value)}
                    placeholder="e.g., BxQKWTFxYotfafsWTh8w"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Contact Email *
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="e.g., admin@acmefitness.com"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Update GHL Custom Values */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">
                  🔴 CRITICAL: Update GHL Custom Values
                </h3>
                <p className="text-zinc-400 text-sm">
                  Copy this URL and paste it into your GoHighLevel Custom Values
                </p>
              </div>

              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-6">
                <label className="block text-sm font-medium text-zinc-400 mb-2">
                  DASHBOARD_API_URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={dashboardApiUrl}
                    readOnly
                    className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2 text-white font-mono text-sm"
                  />
                  <button
                    onClick={() => handleCopy(dashboardApiUrl)}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                  >
                    <Copy size={16} />
                    Copy
                  </button>
                </div>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
                <p className="text-amber-300 text-sm">
                  ⚠️ Make sure to save this in GHL Settings → Custom Values before proceeding
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Duplicate n8n Workflow */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Duplicate n8n Workflow</h3>
                <p className="text-zinc-400 text-sm">
                  Create a copy of the base workflow for this client
                </p>
              </div>

              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-6">
                <ol className="space-y-3 text-zinc-300">
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      1
                    </span>
                    <span>Open n8n dashboard</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      2
                    </span>
                    <span>Find the "SellByChat Base" workflow</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      3
                    </span>
                    <span>
                      Click "Duplicate" and rename to "{clientName || 'Client Name'}"
                    </span>
                  </li>
                </ol>
              </div>
            </div>
          )}

          {/* Step 4: Connect n8n to GHL */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Connect n8n to GHL</h3>
                <p className="text-zinc-400 text-sm">Link the n8n workflow to GoHighLevel API</p>
              </div>

              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-6">
                <ol className="space-y-3 text-zinc-300">
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      1
                    </span>
                    <span>Open the duplicated workflow</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      2
                    </span>
                    <span>Click on the "GoHighLevel" node</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      3
                    </span>
                    <span>Add credentials for Location ID: {ghlLocationId || '[Location ID]'}</span>
                  </li>
                </ol>
              </div>
            </div>
          )}

          {/* Step 5: Connect AI Brain */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Connect AI Brain to n8n</h3>
                <p className="text-zinc-400 text-sm">
                  Link the AI agent webhook to the n8n workflow
                </p>
              </div>

              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-6">
                <p className="text-zinc-300 mb-4">
                  Copy the webhook URL from the "AI Agent" node and paste it into the client's
                  configuration
                </p>
                <div className="bg-zinc-900 border border-zinc-700 rounded p-3 font-mono text-sm text-zinc-400">
                  https://n8n.yourdomain.com/webhook/ai-agent/{ghlLocationId}
                </div>
              </div>
            </div>
          )}

          {/* Step 6: Link Wait Workflow */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Link "Wait Workflow" to "AI Reply"
                </h3>
                <p className="text-zinc-400 text-sm">Enter the Workflow ID for linking</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Workflow ID *
                </label>
                <input
                  type="text"
                  value={workflowId}
                  onChange={(e) => setWorkflowId(e.target.value)}
                  placeholder="e.g., 12345"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>
          )}

          {/* Step 7: Connect Final Webhook */}
          {currentStep === 7 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Connect Final Webhook to n8n Agent
                </h3>
                <p className="text-zinc-400 text-sm">Complete the workflow connection</p>
              </div>

              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-6">
                <p className="text-zinc-300">
                  Make sure the final webhook node is pointing to the correct agent endpoint
                </p>
              </div>
            </div>
          )}

          {/* Step 8: Pipeline Configurator */}
          {currentStep === 8 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Configure Sales Pipeline</h3>
                <p className="text-zinc-400 text-sm">
                  Define the stages for this client's pipeline
                </p>
              </div>

              <div className="space-y-3">
                {pipelineStages.map((stage) => (
                  <div
                    key={stage.order}
                    className="flex items-center gap-3 bg-zinc-950 border border-zinc-800 rounded-lg p-3"
                  >
                    <GripVertical className="text-zinc-600" size={20} />
                    <span className="text-zinc-500 font-mono text-sm w-8">{stage.order}</span>
                    <input
                      type="text"
                      value={stage.name}
                      onChange={(e) => handleStageNameChange(stage.order, e.target.value)}
                      placeholder="Stage name"
                      className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {pipelineStages.length > 1 && (
                      <button
                        onClick={() => handleRemoveStage(stage.order)}
                        className="text-red-400 hover:text-red-300 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                ))}

                <button
                  onClick={handleAddStage}
                  className="w-full py-3 border-2 border-dashed border-zinc-700 rounded-lg text-zinc-400 hover:border-zinc-600 hover:text-zinc-300 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus size={18} />
                  Add Stage
                </button>
              </div>
            </div>
          )}

          {/* Step 9: Review */}
          {currentStep === 9 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Review & Save</h3>
                <p className="text-zinc-400 text-sm">
                  Confirm all details before creating the client
                </p>
              </div>

              <div className="space-y-4 bg-zinc-950 border border-zinc-800 rounded-lg p-6">
                <div>
                  <label className="text-sm text-zinc-500">Client Name</label>
                  <p className="text-white font-medium">{clientName}</p>
                </div>
                <div>
                  <label className="text-sm text-zinc-500">GHL Location ID</label>
                  <p className="text-white font-mono">{ghlLocationId}</p>
                </div>
                <div>
                  <label className="text-sm text-zinc-500">Contact Email</label>
                  <p className="text-white">{contactEmail}</p>
                </div>
                <div>
                  <label className="text-sm text-zinc-500">Pipeline Stages</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {pipelineStages.map((stage) => (
                      <span
                        key={stage.order}
                        className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-sm"
                      >
                        {stage.order}. {stage.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-zinc-800 flex items-center justify-between">
          <button
            onClick={handleBack}
            disabled={currentStep === 1}
            className="flex items-center gap-2 px-4 py-2 text-zinc-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={18} />
            Back
          </button>

          {currentStep < TOTAL_STEPS ? (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex items-center gap-2 px-6 py-2.5 bg-white text-zinc-950 rounded-lg font-medium hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight size={18} />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              disabled={isSubmitting || !canProceed()}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                'Creating...'
              ) : (
                <>
                  <Check size={18} />
                  Complete Setup
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
