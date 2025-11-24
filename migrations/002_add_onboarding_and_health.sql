-- ============================================
-- Agency Operating System Upgrade
-- ============================================
-- Adds onboarding wizard support and health monitoring

-- 1. ADD NEW COLUMNS TO CLIENTS TABLE
ALTER TABLE public.clients
ADD COLUMN IF NOT EXISTS contact_email TEXT,
ADD COLUMN IF NOT EXISTS pipeline_config JSONB DEFAULT '[
  {"name": "Opens", "order": 1},
  {"name": "Replied", "order": 2},
  {"name": "Discovery", "order": 3},
  {"name": "Pitched", "order": 4},
  {"name": "Link Sent", "order": 5}
]'::jsonb,
ADD COLUMN IF NOT EXISTS health_status TEXT DEFAULT 'healthy' CHECK (health_status IN ('healthy', 'error', 'warning')),
ADD COLUMN IF NOT EXISTS last_error_message TEXT,
ADD COLUMN IF NOT EXISTS last_health_check TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 2. ADD INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_clients_health_status ON public.clients(health_status);
CREATE INDEX IF NOT EXISTS idx_clients_contact_email ON public.clients(contact_email);

-- 3. UPDATE EXISTING CLIENTS WITH DEFAULT PIPELINE
UPDATE public.clients
SET pipeline_config = '[
  {"name": "Opens", "order": 1},
  {"name": "Replied", "order": 2},
  {"name": "Discovery", "order": 3},
  {"name": "Pitched", "order": 4},
  {"name": "Link Sent", "order": 5}
]'::jsonb
WHERE pipeline_config IS NULL;

-- 4. CREATE HEALTH LOGS TABLE (Optional - for tracking history)
CREATE TABLE IF NOT EXISTS public.client_health_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE,
    error_message TEXT NOT NULL,
    error_source TEXT, -- 'n8n', 'ghl', 'webhook', etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_health_logs_client_id ON public.client_health_logs(client_id);
CREATE INDEX IF NOT EXISTS idx_health_logs_created_at ON public.client_health_logs(created_at DESC);

-- 5. VERIFICATION QUERY (Run separately to check)
-- SELECT id, name, contact_email, health_status, pipeline_config FROM public.clients;

-- ============================================
-- Migration Complete
-- ============================================
