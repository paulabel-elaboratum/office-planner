import { createClient } from '@supabase/supabase-js'

// Supabase-Client mit den Env-Variablen initialisieren
// Fallback-Werte damit die App auch ohne .env.local rendert (DB-Calls schlagen dann still fehl)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  console.warn('⚠️  NEXT_PUBLIC_SUPABASE_URL fehlt – bitte .env.local anlegen.')
}

// Typ für die office_days Tabelle
export type OfficeDayRow = {
  id: string
  name: string
  date: string // Format: YYYY-MM-DD
  created_at: string
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
