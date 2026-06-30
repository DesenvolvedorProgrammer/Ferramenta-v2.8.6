// Serviço de interações com leads no Supabase (server-side).
import type { LeadInteraction } from "@/types/lead";
import { createServerClient } from "@/lib/supabase/server";
import { getOrCreateWorkspaceId } from "@/lib/workspace";
import { interactionToRow, rowToInteraction } from "@/lib/db/mappers";

export async function listInteractions(): Promise<LeadInteraction[]> {
  const workspaceId = await getOrCreateWorkspaceId();
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("lead_interactions")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Erro ao listar interações: ${error.message}`);
  return (data ?? []).map(rowToInteraction);
}

export async function createInteraction(
  interaction: LeadInteraction,
): Promise<LeadInteraction> {
  const workspaceId = await getOrCreateWorkspaceId();
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("lead_interactions")
    .insert(interactionToRow(interaction, workspaceId))
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Erro ao criar interação: ${error?.message ?? "desconhecido"}`);
  }

  return rowToInteraction(data);
}

export async function upsertInteractions(
  interactions: LeadInteraction[],
): Promise<LeadInteraction[]> {
  if (!interactions.length) return [];

  const workspaceId = await getOrCreateWorkspaceId();
  const supabase = await createServerClient();
  const rows = interactions.map((item) => interactionToRow(item, workspaceId));

  const { data, error } = await supabase
    .from("lead_interactions")
    .upsert(rows, { onConflict: "id,workspace_id" })
    .select("*");

  if (error) throw new Error(`Erro ao salvar interações: ${error.message}`);
  return (data ?? []).map(rowToInteraction);
}

export async function deleteAllInteractions(): Promise<void> {
  const workspaceId = await getOrCreateWorkspaceId();
  const supabase = await createServerClient();

  const { error } = await supabase
    .from("lead_interactions")
    .delete()
    .eq("workspace_id", workspaceId);

  if (error) throw new Error(`Erro ao limpar interações: ${error.message}`);
}
