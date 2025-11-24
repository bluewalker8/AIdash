import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

declare const Deno: any;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req: any) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase Client
    // Note: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are automatically injected in Edge Functions
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const body = await req.json();
    const { ghl_location_id, contact_id, stage, source, full_name } = body;

    // Validation
    if (!ghl_location_id || !contact_id) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: ghl_location_id or contact_id' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // 1. Identify the Client (Account ID)
    const { data: integration, error: intError } = await supabase
      .from('client_integrations')
      .select('account_id')
      .eq('ghl_location_id', ghl_location_id)
      .single();

    if (intError || !integration) {
      console.error("Integration Error:", intError);
      return new Response(
        JSON.stringify({ error: 'Unknown GHL Location ID' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // 2. Map Text Stage to Integer (Waterfall Logic)
    // The input is normalized to UPPERCASE to prevent case-sensitivity errors
    const stageInput = (stage || '').toUpperCase(); 
    
    const stageMap: Record<string, number> = {
      'OPENS': 1,
      'REPLIED': 2,
      'DISCOVERY': 3,
      'PITCHED': 4,
      'LINK_SENT': 5,
      'LINKSENT': 5
    };

    // Default to 1 (OPENS) if the stage is unknown
    const newOrder = stageMap[stageInput] || 1;

    // 3. Fetch Existing Lead
    const { data: currentLead } = await supabase
      .from('leads')
      .select('stage_order')
      .eq('ghl_contact_id', contact_id)
      .single();

    let shouldUpdate = true;
    // Prevent downgrading status (safety check)
    if (currentLead && newOrder < currentLead.stage_order) {
      shouldUpdate = false;
    }

    if (shouldUpdate) {
      const { error: upsertError } = await supabase
        .from('leads')
        .upsert({
          ghl_contact_id: contact_id,
          account_id: integration.account_id,
          full_name: full_name || 'Unknown',
          source_type: source || 'DM_INBOUND',
          current_stage: stage || 'OPENS',
          stage_order: newOrder,
          has_replied: true,
          last_updated: new Date().toISOString()
        }, { onConflict: 'ghl_contact_id' });

      if (upsertError) throw upsertError;
    }

    return new Response(
      JSON.stringify({ success: true, updated: shouldUpdate }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error: any) {
    console.error('Webhook Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
})