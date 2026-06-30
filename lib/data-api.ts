// Cliente HTTP para sincronizar dados do workspace com o Supabase via API.
import type { EnrichedLead, LeadInteraction, ProposalDraft } from "@/types/lead";

export interface WorkspaceDataPayload {
  success: boolean;
  workspaceId?: string;
  tenantKey?: string;
  leads: EnrichedLead[];
  interactions: LeadInteraction[];
  proposals: ProposalDraft[];
  message?: string;
}

async function parseJson<T>(response: Response): Promise<T> {
  const payload = (await response.json()) as T & { message?: string };
  if (!response.ok) {
    throw new Error(
      (payload as { message?: string }).message ??
        `Requisição falhou (${response.status}).`,
    );
  }
  return payload;
}

export async function fetchWorkspaceData(): Promise<WorkspaceDataPayload> {
  const response = await fetch("/api/data/workspace", { cache: "no-store" });
  return parseJson<WorkspaceDataPayload>(response);
}

export async function upsertLeadsRemote(leads: EnrichedLead[]): Promise<EnrichedLead[]> {
  const response = await fetch("/api/data/leads", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ leads }),
  });
  const data = await parseJson<{ success: boolean; leads: EnrichedLead[] }>(response);
  return data.leads;
}

export async function upsertLeadRemote(lead: EnrichedLead): Promise<EnrichedLead> {
  const response = await fetch("/api/data/leads", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lead }),
  });
  const data = await parseJson<{ success: boolean; lead: EnrichedLead }>(response);
  return data.lead;
}

export async function clearLeadsRemote(): Promise<void> {
  const response = await fetch("/api/data/leads", { method: "DELETE" });
  await parseJson<{ success: boolean }>(response);
}

export async function createInteractionRemote(
  interaction: LeadInteraction,
): Promise<LeadInteraction> {
  const response = await fetch("/api/data/interactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ interaction }),
  });
  const data = await parseJson<{ success: boolean; interaction: LeadInteraction }>(response);
  return data.interaction;
}

export async function upsertInteractionsRemote(
  interactions: LeadInteraction[],
): Promise<LeadInteraction[]> {
  const response = await fetch("/api/data/interactions", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ interactions }),
  });
  const data = await parseJson<{ success: boolean; interactions: LeadInteraction[] }>(
    response,
  );
  return data.interactions;
}

export async function upsertProposalRemote(proposal: ProposalDraft): Promise<ProposalDraft> {
  const response = await fetch("/api/data/proposals", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ proposal }),
  });
  const data = await parseJson<{ success: boolean; proposal: ProposalDraft }>(response);
  return data.proposal;
}

export async function clearInteractionsRemote(): Promise<void> {
  const response = await fetch("/api/data/interactions", { method: "DELETE" });
  await parseJson<{ success: boolean }>(response);
}

export async function clearProposalsRemote(): Promise<void> {
  const response = await fetch("/api/data/proposals", { method: "DELETE" });
  await parseJson<{ success: boolean }>(response);
}

export async function migrateLocalDataRemote(input: {
  leads?: EnrichedLead[];
  interactions?: LeadInteraction[];
  proposals?: ProposalDraft[];
}): Promise<WorkspaceDataPayload> {
  const response = await fetch("/api/data/migrate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseJson<WorkspaceDataPayload>(response);
}
