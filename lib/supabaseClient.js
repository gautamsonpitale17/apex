import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (import.meta.env.DEV && (!supabaseUrl?.trim() || !supabaseAnonKey?.trim())) {
  console.warn(
    '[supabase] Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env (see .env.example). Live data and owner tools will fail until configured.'
  )
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '')
