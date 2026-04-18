import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Dark Web / Breach Monitoring using HaveIBeenPwned API
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, domain, otxApiKey } = await req.json();

    // ── AlienVault OTX lookup (server-side, no CORS) ─────────────────────
    if (domain && otxApiKey) {
      try {
        const otxRes = await fetch(
          `https://otx.alienvault.com/api/v1/indicators/domain/${domain}/general`,
          { headers: { 'X-OTX-API-KEY': otxApiKey } }
        );
        if (otxRes.ok) {
          const otxData = await otxRes.json();
          const pulseCount = otxData.pulse_info?.count || 0;
          return new Response(
            JSON.stringify({
              source: 'AlienVault OTX',
              domain,
              pulse_count: pulseCount,
              reputation: otxData.reputation || 0,
              malicious: pulseCount > 0,
              tags: otxData.pulse_info?.tags?.flat()?.slice(0, 6) || [],
              country: otxData.country_code || null
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        } else {
          console.warn('OTX responded with', otxRes.status);
          return new Response(
            JSON.stringify({ source: 'AlienVault OTX', domain, pulse_count: 0, malicious: false, error: `OTX status ${otxRes.status}` }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      } catch (otxErr) {
        console.error('OTX fetch error:', otxErr);
      }
    }

    if (!email && !domain) {
      return new Response(
        JSON.stringify({ error: 'Email, domain, or otxApiKey+domain required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const results = {
      exposure_score: 0,
      breach_data: [] as Array<{
        name: string;
        domain: string;
        date: string;
        data_classes: string[];
      }>,
      total_breaches: 0,
      most_recent_breach: null as string | null
    };

    // Check email breaches using HaveIBeenPwned API
    if (email) {
      try {
        const response = await fetch(
          `https://haveibeenpwned.com/api/v3/breachedaccount/${encodeURIComponent(email)}`,
          {
            headers: {
              'User-Agent': 'Zerophish-AI',
              'hibp-api-key': Deno.env.get('HIBP_API_KEY') || ''
            }
          }
        );

        if (response.ok) {
          const breaches = await response.json();
          results.total_breaches = breaches.length;
          results.breach_data = breaches.slice(0, 5).map((breach: any) => ({
            name: breach.Name,
            domain: breach.Domain,
            date: breach.BreachDate,
            data_classes: breach.DataClasses
          }));

          if (breaches.length > 0) {
            results.most_recent_breach = breaches[0].BreachDate;
            results.exposure_score = Math.min(breaches.length * 15, 100);
          }
        } else if (response.status === 404) {
          results.exposure_score = 0;
        }
      } catch (error) {
        console.error('HIBP API error:', error);
        results.exposure_score = 0;
      }
    }

    // Check domain for suspicious TLDs
    if (domain) {
      try {
        const suspiciousTLDs = ['.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top'];
        const hasSuspiciousTLD = suspiciousTLDs.some(tld => domain.endsWith(tld));

        if (hasSuspiciousTLD) {
          results.exposure_score += 25;
          results.breach_data.push({
            name: 'Suspicious TLD',
            domain: domain,
            date: new Date().toISOString().split('T')[0],
            data_classes: ['Potentially Malicious Domain']
          });
        }
      } catch (error) {
        console.error('Domain check error:', error);
      }
    }

    return new Response(
      JSON.stringify(results),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Dark web check error:', error);
    return new Response(
      JSON.stringify({
        error: 'Failed to check dark web exposure',
        exposure_score: 0,
        breach_data: []
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
