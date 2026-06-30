// Serviço de leads no Supabase (server-side).
import type { EnrichedLead } from "@/types/lead";
import { createServerClient } from "@/lib/supabase/server";
import { getOrCreateWorkspaceId } from "@/lib/workspace";
import { leadToRow, rowToLead } from "@/lib/db/mappers";

export async function listLeads(): Promise<EnrichedLead[]> {
  const workspaceId = await getOrCreateWorkspaceId();
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Erro ao listar leads: ${error.message}`);
  return (data ?? []).map(rowToLead);
}

export async function upsertLeads(leads: EnrichedLead[]): Promise<EnrichedLead[]> {
  if (!leads.length) return [];

  const workspaceId = await getOrCreateWorkspaceId();
  const supabase = await createServerClient();
  const rows = leads.map((lead) => leadToRow(lead, workspaceId));

  const { data, error } = await supabase
    .from("leads")
    .upsert(rows, { onConflict: "id,workspace_id" })
    .select("*");

  if (error) throw new Error(`Erro ao salvar leads: ${error.message}`);
  return (data ?? []).map(rowToLead);
}

export async function upsertLead(lead: EnrichedLead): Promise<EnrichedLead> {
  const [saved] = await upsertLeads([lead]);
  return saved;
}

export async function deleteAllLeads(): Promise<void> {
  const workspaceId = await getOrCreateWorkspaceId();
  const supabase = await createServerClient();

  const { error } = await supabase.from("leads").delete().eq("workspace_id", workspaceId);
  if (error) throw new Error(`Erro ao limpar leads: ${error.message}`);
}
