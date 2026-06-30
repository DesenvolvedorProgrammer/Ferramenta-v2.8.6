// Cliente Supabase para uso no browser (Client Components).
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env.local");
  }

  return { url, anonKey };
}

/** Cliente base (anon). Para RLS, prefira createAuthenticatedClient com token do Clerk. */
export function createClient() {
  const { url, anonKey } = getSupabaseEnv();

  return createSupabaseClient<Database>(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

/** Cliente browser autenticado com JWT do Clerk (template "supabase"). */
export function createAuthenticatedClient(accessToken: string) {
  const { url, anonKey } = getSupabaseEnv();

  return createSupabaseClient<Database>(url, anonKey, {
    global: {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

/** Obtém entradas de vendas do Supabase. */
export async function getSales(supabase: any) {
  const { data, error } = await supabase
    .from('sales_entries')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}
