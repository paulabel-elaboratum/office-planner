// ============================================================
// Supabase Edge Function: remind
//
// Gibt zurück, welche Teammitglieder für nächste Woche
// noch keine Bürotage eingetragen haben.
//
// Aufruf per HTTP POST (z.B. via n8n Cron jeden Freitag):
//   POST https://<PROJEKT>.supabase.co/functions/v1/remind
//   Authorization: Bearer <SUPABASE_ANON_KEY>
//
// Für n8n: HTTP Request Node → POST → URL oben
// ============================================================

import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// ── Konfiguration ─────────────────────────────────────────────
// Muss mit der App-Konfiguration (page.tsx) übereinstimmen!
const TEAM_MEMBERS = ['Anna', 'Ben', 'Clara', 'David']
// ─────────────────────────────────────────────────────────────

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
  // CORS Preflight für Browser-Requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  // Supabase-Client mit Service Role Key (voller DB-Zugriff, kein RLS)
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  )

  // ── Nächste Woche berechnen ──────────────────────────────────
  const today = new Date()
  const dayOfWeek = today.getDay() // 0=So, 1=Mo, ..., 6=Sa

  // Tage bis zum nächsten Montag
  const daysUntilNextMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek
  const nextMonday = new Date(today)
  nextMonday.setDate(today.getDate() + daysUntilNextMonday)

  // Mo–Fr der nächsten Woche als YYYY-MM-DD
  const nextWeekDates = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(nextMonday)
    d.setDate(nextMonday.getDate() + i)
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  })

  // ── Eingetragene Personen für nächste Woche abfragen ─────────
  const { data, error } = await supabase
    .from('office_days')
    .select('name')
    .in('date', nextWeekDates)

  if (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } },
    )
  }

  // Auswerten wer bereits mind. einen Tag eingetragen hat
  const peopleWithEntries = new Set(data.map((d: { name: string }) => d.name))
  const missingEntries = TEAM_MEMBERS.filter(name => !peopleWithEntries.has(name))
  const hasEntries = TEAM_MEMBERS.filter(name => peopleWithEntries.has(name))

  const result = {
    // Nächste Woche (Datum-Bereich)
    nextWeek: {
      from: nextWeekDates[0],
      to: nextWeekDates[4],
      dates: nextWeekDates,
    },
    // Zusammenfassung
    summary: {
      total: TEAM_MEMBERS.length,
      missingCount: missingEntries.length,
      allComplete: missingEntries.length === 0,
    },
    // Wer hat NICHT eingetragen → Erinnerung nötig
    missingEntries,
    // Wer hat bereits eingetragen
    hasEntries,
    // Zeitstempel
    checkedAt: new Date().toISOString(),
  }

  return new Response(JSON.stringify(result, null, 2), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...corsHeaders },
  })
})
