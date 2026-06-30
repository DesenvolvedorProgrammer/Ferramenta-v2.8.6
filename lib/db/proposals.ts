// Serviço de propostas no Supabase (server-side).
import type { ProposalDraft } from "@/types/lead";
import { createServerClient } from "@/lib/supabase/server";
import { getOrCreateWorkspaceId } from "@/lib/workspace";
import { proposalToRow, rowToProposal } from "@/lib/db/mappers";

export async function listProposals(): Promise<ProposalDraft[]> {
  const workspaceId = await getOrCreateWorkspaceId();
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("proposal_drafts")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("updated_at", { ascending: false });

  if (error) throw new Error(`Erro ao listar propostas: ${error.message}`);
  return (data ?? []).map(rowToProposal);
}

export async function upsertProposal(proposal: ProposalDraft): Promise<ProposalDraft> {
  const workspaceId = await getOrCreateWorkspaceId();
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("proposal_drafts")
    .upsert(proposalToRow(proposal, workspaceId), { onConflict: "id,workspace_id" })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Erro ao salvar proposta: ${error?.message ?? "desconhecido"}`);
  }

  return rowToProposal(data);
}

export async function upsertProposals(proposals: ProposalDraft[]): Promise<ProposalDraft[]> {
  if (!proposals.length) return [];

  const workspaceId = await getOrCreateWorkspaceId();
  const supabase = await createServerClient();
  const rows = proposals.map((item) => proposalToRow(item, workspaceId));

  const { data, error } = await supabase
    .from("proposal_drafts")
    .upsert(rows, { onConflict: "id,workspace_id" })
    .select("*");

  if (error) throw new Error(`Erro ao salvar propostas: ${error.message}`);
  return (data ?? []).map(rowToProposal);
}

export async function deleteAllProposals(): Promise<void> {
  const workspaceId = await getOrCreateWorkspaceId();
  const supabase = await createServerClient();

  const { error } = await supabase
    .from("proposal_drafts")
    .delete()
    .eq("workspace_id", workspaceId);

  if (error) throw new Error(`Erro ao limpar propostas: ${error.message}`);
}
