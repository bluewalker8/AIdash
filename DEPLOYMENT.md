# Deployment Guide for Google Cloud Run

This guide explains how to deploy SellByChat AI to Google Cloud Run.

## Architecture Overview

This is a **monorepo** containing:
- **Frontend**: React + Vite (builds to `/dist` folder)
- **Backend**: Express server (`server.js`) that:
  - Serves the React app from `/dist`
  - Handles API routes (webhooks, health checks)
  - Connects to Supabase for data storage

## Prerequisites

1. **Google Cloud CLI** installed ([install guide](https://cloud.google.com/sdk/docs/install))
2. **Docker** installed (for local testing)
3. **Google Cloud Project** with billing enabled
4. **Supabase Account** with a project created

## Environment Variables Required

Set these in Google Cloud Run:

```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
PORT=8080  # Cloud Run sets this automatically
```

## Local Testing

### 1. Build and Test with Docker

```bash
# Build the Docker image
docker build -t sellbychat-ai .

# Run the container locally
docker run -p 8080:8080 \
  -e SUPABASE_URL=your-url \
  -e SUPABASE_SERVICE_ROLE_KEY=your-key \
  sellbychat-ai

# Test the endpoints
curl http://localhost:8080/health
curl -X POST http://localhost:8080/api/webhooks/universal-listener \
  -H "Content-Type: application/json" \
  -d '{
    "ghl_location_id": "test-location",
    "contact_id": "test-contact-123",
    "stage": "OPENS",
    "source": "IG_COMMENT",
    "full_name": "Test User"
  }'
```

### 2. Build and Test Locally (Without Docker)

```bash
# Install dependencies
npm install

# Build the frontend
npm run build

# Start the server
npm start
```

## Deploy to Google Cloud Run

### Option 1: Deploy with gcloud CLI

```bash
# 1. Authenticate with Google Cloud
gcloud auth login

# 2. Set your project
gcloud config set project YOUR_PROJECT_ID

# 3. Enable required APIs
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com

# 4. Deploy to Cloud Run
gcloud run deploy sellbychat-ai \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars SUPABASE_URL=your-url,SUPABASE_SERVICE_ROLE_KEY=your-key
```

### Option 2: Deploy with Docker Image

```bash
# 1. Build and tag the image
docker build -t gcr.io/YOUR_PROJECT_ID/sellbychat-ai .

# 2. Push to Google Container Registry
docker push gcr.io/YOUR_PROJECT_ID/sellbychat-ai

# 3. Deploy to Cloud Run
gcloud run deploy sellbychat-ai \
  --image gcr.io/YOUR_PROJECT_ID/sellbychat-ai \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars SUPABASE_URL=your-url,SUPABASE_SERVICE_ROLE_KEY=your-key
```

## Verify Deployment

After deployment, Cloud Run will give you a URL like:
`https://sellbychat-ai-xxxxx-uc.a.run.app`

Test the endpoints:

```bash
# Health check
curl https://your-cloud-run-url.run.app/health

# Webhook endpoint
curl -X POST https://your-cloud-run-url.run.app/api/webhooks/universal-listener \
  -H "Content-Type: application/json" \
  -d '{
    "ghl_location_id": "your-location-id",
    "contact_id": "test-contact-123",
    "stage": "OPENS",
    "source": "IG_COMMENT",
    "full_name": "Test User"
  }'
```

## Configure Webhooks

### GoHighLevel Webhook
1. Go to your GHL Location Settings
2. Navigate to Webhooks
3. Add webhook URL: `https://your-cloud-run-url.run.app/api/webhooks/universal-listener`
4. Select trigger: "Opportunity Created"
5. Set payload to include: `contact_id`, `stage`, `source`, `full_name`

### n8n Webhook
1. In your n8n workflow, add an HTTP Request node
2. Set URL: `https://your-cloud-run-url.run.app/api/webhooks/universal-listener`
3. Set method: POST
4. Set body to JSON with: `ghl_location_id`, `contact_id`, `stage`, `source`, `full_name`

## Troubleshooting

### Issue: 404 on API routes
**Cause**: Dockerfile not building the frontend, or server not starting correctly.
**Solution**: Check Cloud Run logs with `gcloud run services logs read sellbychat-ai`

### Issue: 500 Internal Server Error
**Cause**: Missing environment variables or Supabase connection issues.
**Solution**: Verify env vars are set correctly in Cloud Run console.

### Issue: CORS errors
**Cause**: Frontend making requests to wrong origin.
**Solution**: Ensure frontend is served from the same domain as the API (which it is with this setup).

## Monitoring

View logs in real-time:
```bash
gcloud run services logs tail sellbychat-ai --project YOUR_PROJECT_ID
```

## Cost Optimization

Cloud Run charges based on:
- CPU time (per 100ms)
- Memory usage
- Number of requests

To minimize costs:
- Set minimum instances to 0 (scales to zero when idle)
- Set maximum instances based on expected traffic
- Use the smallest memory allocation that works (default: 512MB)

```bash
gcloud run services update sellbychat-ai \
  --min-instances 0 \
  --max-instances 10 \
  --memory 512Mi
```

## Database Setup

Ensure your Supabase database has these tables:

### `client_integrations` table
```sql
CREATE TABLE client_integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID NOT NULL,
  ghl_location_id TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### `leads` table
```sql
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ghl_contact_id TEXT UNIQUE NOT NULL,
  account_id UUID NOT NULL,
  full_name TEXT,
  source_type TEXT,
  current_stage TEXT,
  stage_order INTEGER,
  has_replied BOOLEAN DEFAULT FALSE,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Next Steps

1. Set up monitoring and alerts in Google Cloud Console
2. Configure custom domain (optional)
3. Set up CI/CD with GitHub Actions (optional)
4. Enable Cloud Run authentication for non-public endpoints (optional)
