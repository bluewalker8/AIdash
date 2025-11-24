# 🚀 Agency Operating System Upgrade Guide

## Overview
This upgrade transforms your SaaS into a fully automated Agency Operating System with:
- 9-step onboarding wizard
- Dynamic pipeline configuration per client
- Automated health monitoring
- Error reporting from n8n workflows

---

## ✅ What's Been Created

### 1. Database Migration
**File**: `migrations/002_add_onboarding_and_health.sql`

**New Columns Added to `clients` table**:
- `contact_email` (TEXT) - Client's email address
- `pipeline_config` (JSONB) - Client-specific sales stages
- `health_status` (TEXT) - 'healthy', 'error', 'warning'
- `last_error_message` (TEXT) - Latest error details
- `last_health_check` (TIMESTAMP) - Last health check time

**New Table Created**:
- `client_health_logs` - Historical error tracking

**To Apply**:
1. Open Supabase SQL Editor
2. Copy and paste the entire migration file
3. Execute

---

### 2. Onboarding Wizard Component
**File**: `src/components/onboarding/OnboardingWizard.tsx`

**Features**:
- ✅ Full-screen modal with 9 progressive steps
- ✅ Step 1: Basic client info (Name, GHL ID, Email)
- ✅ Step 2: Copy DASHBOARD_API_URL for GHL Custom Values
- ✅ Step 3-7: n8n workflow setup instructions
- ✅ Step 8: Dynamic Pipeline Configurator (Add/Remove/Reorder stages)
- ✅ Step 9: Review & Save

**Pipeline Configurator** (Step 8):
- Users can add/remove stages
- Drag to reorder (visual indicator with grip icon)
- Each stage has a name and order number
- Saved as JSONB in `pipeline_config` column

**Default Stages**:
```json
[
  {"name": "Opens", "order": 1},
  {"name": "Replied", "order": 2},
  {"name": "Discovery", "order": 3},
  {"name": "Pitched", "order": 4},
  {"name": "Link Sent", "order": 5}
]
```

---

### 3. Backend Updates (server.js)

#### 3.1 Dynamic Stage Mapping
**Before**: Hardcoded stage map
```javascript
const stageMap = {
  'OPENS': 1,
  'REPLIED': 2,
  ...
};
```

**After**: Reads from `client.pipeline_config`
```javascript
// Automatically maps incoming stage names to client's pipeline
const matchedStage = pipelineConfig.find(
  (s) => s.name.toUpperCase() === stageInput.toUpperCase()
);
newOrder = matchedStage.order;
```

**Benefits**:
- Each client can have custom stages
- No code changes needed for new stages
- Supports any stage names (e.g., "Booked Call", "Contract Sent", etc.)

#### 3.2 Health Error Reporting

**New Endpoint**: `POST /api/health/report-error`

**Request Body**:
```json
{
  "ghl_location_id": "BxQKWTFxYotfafsWTh8w",
  "error_message": "Failed to send message: API timeout",
  "error_source": "n8n"
}
```

**What it does**:
1. Finds the client by GHL Location ID
2. Updates `health_status` to 'error'
3. Saves `error_message` for display
4. Logs to `client_health_logs` table
5. Triggers alert in Agency Dashboard

**New Endpoint**: `POST /api/health/clear-error`

**Request Body**:
```json
{
  "client_id": "83517a99-165b-4d78-bd2a-3d6cccd27314"
}
```

Resets client to 'healthy' status.

---

## 🔧 Integration Steps

### Step 1: Apply Database Migration
```bash
# 1. Open Supabase Dashboard
# 2. Go to SQL Editor
# 3. Paste migrations/002_add_onboarding_and_health.sql
# 4. Execute
```

### Step 2: Update AgencyDashboard.tsx
Replace the simple "Add Client" button with the wizard:

```tsx
import { OnboardingWizard } from '../components/onboarding/OnboardingWizard';

// In your component:
const [isWizardOpen, setIsWizardOpen] = useState(false);

// Replace button:
<button onClick={() => setIsWizardOpen(true)}>
  Add Client
</button>

// Add wizard:
<OnboardingWizard
  isOpen={isWizardOpen}
  onClose={() => setIsWizardOpen(false)}
  onComplete={(client) => {
    setClients([client, ...clients]);
    setIsWizardOpen(false);
  }}
/>
```

### Step 3: Add Health Status Indicators
In AgencyDashboard client cards:

```tsx
{client.health_status === 'error' && (
  <div
    className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white cursor-pointer"
    title={client.last_error_message}
  >
    !
  </div>
)}
```

### Step 4: Update Frontend Queries
Make sure to fetch the new columns:

```typescript
const { data } = await supabase
  .from('clients')
  .select('*, pipeline_config, health_status, last_error_message')
  .order('created_at', { ascending: false });
```

### Step 5: Update PipelineVisualizer.tsx
Make it read from `client.pipeline_config`:

```tsx
interface PipelineVisualizerProps {
  pipelineConfig: { name: string; order: number }[];
  leads: Lead[];
}

// Generate columns dynamically:
const columns = pipelineConfig.map((stage) => ({
  name: stage.name,
  order: stage.order,
  leads: leads.filter((l) => l.stage_order === stage.order)
}));
```

### Step 6: Configure n8n Error Reporting
In your n8n workflow, add an "Error Trigger" node:

**HTTP Request Node**:
- URL: `https://your-api.com/api/health/report-error`
- Method: POST
- Body:
```json
{
  "ghl_location_id": "{{$json.location_id}}",
  "error_message": "{{$json.error}}",
  "error_source": "n8n"
}
```

---

## 📊 Testing the Upgrade

### Test 1: Create Client with Custom Pipeline
1. Open Agency Dashboard
2. Click "Add Client"
3. Complete Steps 1-7
4. In Step 8, modify stages:
   - Add "Consultation Booked"
   - Remove "Discovery"
   - Reorder stages
5. Complete wizard
6. Verify client appears in dashboard

### Test 2: Dynamic Stage Mapping
```bash
# Send webhook with custom stage:
curl -X POST http://localhost:8080/api/webhooks/universal-listener \
  -H "Content-Type: application/json" \
  -d '{
    "ghl_location_id": "CLIENT_GHL_ID",
    "contact_id": "test_123",
    "stage": "Consultation Booked",
    "full_name": "Test Lead"
  }'

# Check logs - should show:
# 📊 Stage Mapped: "Consultation Booked" -> Order 6 (from pipeline_config)
```

### Test 3: Health Monitoring
```bash
# Simulate n8n error:
curl -X POST http://localhost:8080/api/health/report-error \
  -H "Content-Type: application/json" \
  -d '{
    "ghl_location_id": "CLIENT_GHL_ID",
    "error_message": "Failed to send message: API timeout",
    "error_source": "n8n"
  }'

# Check Agency Dashboard - should show red (!) icon on client card
```

---

## 🎯 What This Enables

1. **White-Label Onboarding**: Each client gets custom pipeline stages
2. **Self-Service Setup**: Wizard guides users through complex setup
3. **Proactive Monitoring**: Errors auto-reported from n8n
4. **No Code Changes**: Add new clients with different pipelines without touching code
5. **Historical Tracking**: All errors logged to `client_health_logs`

---

## 🚨 Important Notes

1. **Backward Compatibility**: Existing clients without `pipeline_config` will use the default 5 stages
2. **n8n Integration**: You must add error reporting nodes to your workflows
3. **Health Checks**: Consider adding a cron job to check stale `last_health_check` timestamps
4. **Security**: The error endpoint is open - consider adding authentication

---

## 📞 n8n Webhook Configuration

### For Each Client Workflow:

1. **On Success**: Update health_status to 'healthy'
```http
POST /api/health/clear-error
Body: { "client_id": "{{$json.client_id}}" }
```

2. **On Error**: Report the error
```http
POST /api/health/report-error
Body: {
  "ghl_location_id": "{{$json.location_id}}",
  "error_message": "{{$json.error}}",
  "error_source": "n8n"
}
```

---

## ✅ Deployment Checklist

- [ ] Database migration applied
- [ ] Frontend rebuilt with OnboardingWizard
- [ ] AgencyDashboard updated with wizard integration
- [ ] Health status indicators added to client cards
- [ ] PipelineVisualizer updated for dynamic stages
- [ ] Backend deployed with new endpoints
- [ ] n8n workflows updated with error reporting
- [ ] Test end-to-end with a dummy client

---

**The system is now a fully automated Agency Operating System! 🎉**
