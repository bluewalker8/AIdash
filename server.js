import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Initialize Express
const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());

// Logging Middleware (Crucial for Cloud Run debugging)
app.use((req, res, next) => {
  console.log(`[Request] ${req.method} ${req.path}`);
  next();
});

// --- HEALTH CHECK ---
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    server: 'Express', 
    timestamp: new Date().toISOString() 
  });
});

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabase;
if (supabaseUrl && supabaseKey) {
  supabase = createClient(supabaseUrl, supabaseKey);
  console.log("✅ Supabase Client Initialized");
} else {
  console.warn("⚠️ Missing Supabase Credentials. Webhooks will fail.");
}

// --- API ROUTE: Universal Webhook Listener (Multi-Tenant) ---
app.post('/api/webhooks/universal-listener', async (req, res) => {
  console.log('🔔 Webhook Payload Received:', JSON.stringify(req.body, null, 2));

  try {
    if (!supabase) {
      console.error('❌ Server misconfiguration: Missing Database Credentials');
      return res.status(500).json({ error: 'Server misconfiguration: Missing Database Credentials' });
    }

    const { ghl_location_id, contact_id, stage, source, full_name } = req.body;

    // Validation
    if (!ghl_location_id || !contact_id) {
      console.error('❌ Missing required fields');
      return res.status(400).json({ error: 'Missing required fields: ghl_location_id or contact_id' });
    }

    // 1. SMART ROUTING: Find Client by GHL Location ID
    console.log(`🔍 Looking up client for location: ${ghl_location_id}`);
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('id, name, status, pipeline_config')
      .eq('ghl_location_id', ghl_location_id)
      .single();

    let clientId = null;
    let clientName = 'Unassigned';

    // Handle unknown client - GRACEFUL FALLBACK
    if (clientError || !client) {
      console.warn(`⚠️ Unknown Client Location: ${ghl_location_id}`);
      console.warn('💡 Lead will be saved as UNASSIGNED (client_id: null)');
      console.warn('   → Add this client via Agency Dashboard to assign future leads');
      // clientId stays null - lead will be saved as unassigned
    } else {
      // Client found
      console.log(`✅ Client Found: ${client.name} (ID: ${client.id})`);

      // Check if client is active
      if (client.status === 'inactive' || client.status === 'paused') {
        console.warn(`⚠️ ${client.status === 'inactive' ? 'Inactive' : 'Paused'} Client: ${client.name} (${client.id})`);
        console.warn('💡 Lead will still be saved but client is not active');
      }

      clientId = client.id;
      clientName = client.name;
    }

    // 2. DYNAMIC STAGE MAPPING: Use client's pipeline_config
    const stageInput = (stage || '').toUpperCase();
    let newOrder = 1; // Default

    if (client && client.pipeline_config) {
      // Parse pipeline_config if it's a string, otherwise use as-is
      const pipelineConfig = typeof client.pipeline_config === 'string'
        ? JSON.parse(client.pipeline_config)
        : client.pipeline_config;

      // Find matching stage (case-insensitive)
      const matchedStage = pipelineConfig.find(
        (s) => s.name.toUpperCase().replace(/\s+/g, '_') === stageInput.replace(/\s+/g, '_')
      );

      if (matchedStage) {
        newOrder = matchedStage.order;
        console.log(`📊 Stage Mapped: "${stage}" -> Order ${newOrder} (from pipeline_config)`);
      } else {
        console.warn(`⚠️ Stage "${stage}" not found in pipeline_config, defaulting to order 1`);
      }
    } else {
      // Fallback to hardcoded map if no pipeline_config
      const fallbackStageMap = {
        'OPENS': 1,
        'REPLIED': 2,
        'DISCOVERY': 3,
        'PITCHED': 4,
        'LINK_SENT': 5,
        'LINKSENT': 5
      };
      newOrder = fallbackStageMap[stageInput] || 1;
      console.warn('⚠️ Using fallback stage mapping (no pipeline_config)');
    }

    // 3. Fetch Existing Lead (Filter by Client ID for Multi-Tenancy)
    let leadQuery = supabase
      .from('leads')
      .select('stage_order')
      .eq('ghl_contact_id', contact_id);

    // Only filter by client_id if we have one
    if (clientId) {
      leadQuery = leadQuery.eq('client_id', clientId);
    }

    const { data: currentLead } = await leadQuery.single();

    let shouldUpdate = true;

    // Logic: Don't move backward in the pipeline unless strictly necessary
    if (currentLead && newOrder < currentLead.stage_order) {
      shouldUpdate = false;
      console.log(`ℹ️ Skipping update: New stage ${newOrder} < Current ${currentLead.stage_order}`);
    }

    // 4. UPSERT LEAD with Smart Client Assignment
    if (shouldUpdate) {
      const { error: upsertError } = await supabase
        .from('leads')
        .upsert({
          ghl_contact_id: contact_id,
          client_id: clientId,              // 🔒 Can be null if client not found
          full_name: full_name || 'Unknown',
          source_type: source || 'DM_INBOUND',
          current_stage: stage || 'OPENS',
          stage_order: newOrder,
          has_replied: newOrder >= 2,        // Only true if replied or further
          last_updated: new Date().toISOString()
        }, { onConflict: 'ghl_contact_id' });

      if (upsertError) throw upsertError;
      console.log(`✅ Lead ${currentLead ? 'Updated' : 'Created'}: ${contact_id} -> Stage ${newOrder} (Client: ${clientName})`);
    }

    return res.status(200).json({
      success: true,
      updated: shouldUpdate,
      client_name: clientName,
      client_id: clientId,
      assigned: clientId !== null
    });

  } catch (error) {
    console.error('❌ Webhook Error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// --- API ROUTE: Health Error Reporting (for n8n) ---
app.post('/api/health/report-error', async (req, res) => {
  console.log('🚨 Health Error Report Received:', JSON.stringify(req.body, null, 2));

  try {
    if (!supabase) {
      console.error('❌ Server misconfiguration: Missing Database Credentials');
      return res.status(500).json({ error: 'Server misconfiguration' });
    }

    const { ghl_location_id, error_message, error_source } = req.body;

    // Validation
    if (!ghl_location_id || !error_message) {
      console.error('❌ Missing required fields');
      return res.status(400).json({ error: 'Missing required fields: ghl_location_id or error_message' });
    }

    // Find the client
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('id, name')
      .eq('ghl_location_id', ghl_location_id)
      .single();

    if (clientError || !client) {
      console.warn(`⚠️ Unknown client for error report: ${ghl_location_id}`);
      return res.status(404).json({ error: 'Client not found' });
    }

    // Update client health status
    const { error: updateError } = await supabase
      .from('clients')
      .update({
        health_status: 'error',
        last_error_message: error_message,
        last_health_check: new Date().toISOString()
      })
      .eq('id', client.id);

    if (updateError) throw updateError;

    // Log to health_logs table (if it exists)
    await supabase
      .from('client_health_logs')
      .insert({
        client_id: client.id,
        error_message: error_message,
        error_source: error_source || 'unknown'
      });

    console.log(`🚨 Health Status Updated: ${client.name} marked as ERROR`);
    console.log(`   Error: ${error_message}`);

    return res.status(200).json({
      success: true,
      client_name: client.name,
      client_id: client.id
    });

  } catch (error) {
    console.error('❌ Error Report Handler Error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// --- API ROUTE: Clear Health Error ---
app.post('/api/health/clear-error', async (req, res) => {
  try {
    if (!supabase) {
      return res.status(500).json({ error: 'Server misconfiguration' });
    }

    const { client_id } = req.body;

    if (!client_id) {
      return res.status(400).json({ error: 'Missing client_id' });
    }

    const { error } = await supabase
      .from('clients')
      .update({
        health_status: 'healthy',
        last_error_message: null,
        last_health_check: new Date().toISOString()
      })
      .eq('id', client_id);

    if (error) throw error;

    console.log(`✅ Health Status Cleared for client: ${client_id}`);

    return res.status(200).json({ success: true });

  } catch (error) {
    console.error('❌ Clear Error Handler Error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// --- SERVE STATIC FRONTEND ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.join(__dirname, 'dist');

// Verify dist folder exists before starting server
if (!fs.existsSync(distPath)) {
  console.error('❌ CRITICAL ERROR: /dist folder not found!');
  console.error('💡 Run "npm run build" to create the dist folder before starting the server.');
  process.exit(1);
}

const indexPath = path.join(distPath, 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error('❌ CRITICAL ERROR: /dist/index.html not found!');
  console.error('💡 The build process may have failed. Check your Vite configuration.');
  process.exit(1);
}

console.log('✅ Frontend build verified: /dist folder exists');

// Serve files from the 'dist' directory created by 'npm run build'
app.use(express.static(distPath, {
  index: false,  // Don't serve index.html automatically
  maxAge: '1h',  // Reduce cache time during development
  etag: true,    // Enable ETags for cache validation
  lastModified: true,
  setHeaders: (res, filePath) => {
    // Ensure correct MIME types for JavaScript modules
    if (filePath.endsWith('.js')) {
      res.set('Content-Type', 'application/javascript');
    }
    // Prevent aggressive caching on HTML
    if (filePath.endsWith('.html')) {
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.set('Pragma', 'no-cache');
      res.set('Expires', '0');
    }
  }
}));

// Handle SPA routing: Return index.html for any unknown route (but NOT for assets or API)
app.get('*', (req, res) => {
  // Don't intercept asset requests or API routes
  if (req.path.startsWith('/assets/') || req.path.startsWith('/api/')) {
    return res.status(404).send('Not Found');
  }

  res.sendFile(indexPath, (err) => {
    if (err) {
      console.error('❌ Error serving index.html:', err);
      res.status(500).send('Internal Server Error');
    }
  });
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log('='.repeat(60));
  console.log('🚀 SellByChat AI Server Started Successfully');
  console.log('='.repeat(60));
  console.log(`📡 Port: ${PORT}`);
  console.log(`📁 Static Files: ${distPath}`);
  console.log(`🔗 Health Check: http://localhost:${PORT}/health`);
  console.log(`📥 Webhook Endpoint: http://localhost:${PORT}/api/webhooks/universal-listener`);
  console.log(`🗃️  Supabase: ${supabase ? '✅ Connected' : '⚠️ Not configured'}`);
  console.log('='.repeat(60));
});