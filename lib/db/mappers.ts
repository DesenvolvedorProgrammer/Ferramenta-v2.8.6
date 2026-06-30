// Conversão entre tipos da aplicação e linhas do Supabase.
import type {
  EnrichedLead,
  EvidenceItem,
  InstagramProfile,
  LeadInteraction,
  OllamaAnalysis,
  ProposalDraft,
  WebsiteAudit,
} from "@/types/lead";
import type { Database, Json } from "@/types/database";

type LeadRow = Database["public"]["Tables"]["leads"]["Row"];
type LeadInsert = Database["public"]["Tables"]["leads"]["Insert"];
type InteractionRow = Database["public"]["Tables"]["lead_interactions"]["Row"];
type InteractionInsert = Database["public"]["Tables"]["lead_interactions"]["Insert"];
type ProposalRow = Database["public"]["Tables"]["proposal_drafts"]["Row"];
type ProposalInsert = Database["public"]["Tables"]["proposal_drafts"]["Insert"];

const DEFAULT_INSTAGRAM: InstagramProfile = { status: "not_attempted" };

const DEFAULT_WEBSITE_AUDIT: WebsiteAudit = {
  checked: false,
  hasSsl: false,
  hasWhatsAppButton: false,
  hasInstagramLink: false,
  usesLinktree: false,
  appearsBroken: false,
  isLikelyAggregator: false,
  notes: [],
};

const DEFAULT_ANALYSIS: OllamaAnalysis = {
  status_link: "Não identificado",
  nota_urgencia: 0,
  score_oportunidade: 0,
  diagnostico: "",
  oportunidade: "",
  motivo_score: "",
  script_abordagem: "",
  follow_up_1: "",
  follow_up_2: "",
  objecoes_possiveis: [],
  confianca: "baixa",
};

function asJson<T>(value: Json, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  return value as T;
}

function toJson<T>(value: T): Json {
  return value as unknown as Json;
}

function toIsoDate(value: string | undefined): string | null {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
}

function toDateOnly(value: string | undefined): string {
  if (!value) return new Date().toISOString().slice(0, 10);
  return value.length >= 10 ? value.slice(0, 10) : value;
}

export function leadToRow(lead: EnrichedLead, workspaceId: string): LeadInsert {
  return {
    id: lead.id,
    workspace_id: workspaceId,
    name: lead.name,
    category: lead.category ?? null,
    phone: lead.phone ?? null,
    normalized_phone: lead.normalizedPhone ?? null,
    whatsapp_quality: lead.whatsappQuality,
    address: lead.address ?? null,
    city: lead.city ?? null,
    rating: lead.rating ?? null,
    reviews_count: lead.reviewsCount ?? null,
    website: lead.website ?? null,
    instagram_url: lead.instagramUrl ?? null,
    maps_url: lead.mapsUrl ?? null,
    source: lead.source,
    collection_status: lead.collectionStatus,
    collection_message: lead.collectionMessage ?? null,
    instagram: toJson(lead.instagram),
    website_audit: toJson(lead.websiteAudit),
    analysis: toJson(lead.analysis),
    commercial_status: lead.commercialStatus,
    next_action: lead.nextAction,
    tags: lead.tags,
    confidence_score: lead.confidenceScore,
    temperature: lead.temperature ?? null,
    enrichment_state: lead.enrichmentState ?? null,
    last_contact_at: toIsoDate(lead.lastContactAt),
    next_follow_up_at: toIsoDate(lead.nextFollowUpAt),
    proposal_value: lead.proposalValue ?? null,
    is_duplicate: lead.isDuplicate ?? false,
    duplicate_reason: lead.duplicateReason ?? null,
    evidence: toJson(lead.evidence),
    created_at: lead.createdAt,
  };
}

export function rowToLead(row: LeadRow): EnrichedLead {
  return {
    id: row.id,
    name: row.name,
    category: row.category ?? undefined,
    phone: row.phone ?? undefined,
    normalizedPhone: row.normalized_phone ?? undefined,
    whatsappQuality: row.whatsapp_quality as EnrichedLead["whatsappQuality"],
    address: row.address ?? undefined,
    city: row.city ?? undefined,
    rating: row.rating ?? undefined,
    reviewsCount: row.reviews_count ?? undefined,
    website: row.website ?? undefined,
    instagramUrl: row.instagram_url ?? undefined,
    mapsUrl: row.maps_url ?? undefined,
    source: row.source as EnrichedLead["source"],
    collectionStatus: row.collection_status as EnrichedLead["collectionStatus"],
    collectionMessage: row.collection_message ?? undefined,
    createdAt: row.created_at,
    instagram: asJson<InstagramProfile>(row.instagram, DEFAULT_INSTAGRAM),
    websiteAudit: asJson<WebsiteAudit>(row.website_audit, DEFAULT_WEBSITE_AUDIT),
    analysis: asJson<OllamaAnalysis>(row.analysis, DEFAULT_ANALYSIS),
    commercialStatus: row.commercial_status as EnrichedLead["commercialStatus"],
    nextAction: row.next_action as EnrichedLead["nextAction"],
    tags: row.tags ?? [],
    confidenceScore: Number(row.confidence_score ?? 0),
    temperature: (row.temperature as EnrichedLead["temperature"]) ?? undefined,
    enrichmentState: (row.enrichment_state as EnrichedLead["enrichmentState"]) ?? undefined,
    lastContactAt: row.last_contact_at ?? undefined,
    nextFollowUpAt: row.next_follow_up_at ?? undefined,
    proposalValue: row.proposal_value ?? undefined,
    isDuplicate: row.is_duplicate ?? undefined,
    duplicateReason: row.duplicate_reason ?? undefined,
    evidence: asJson<EvidenceItem[]>(row.evidence, []),
  };
}

export function interactionToRow(
  interaction: LeadInteraction,
  workspaceId: string,
): InteractionInsert {
  return {
    id: interaction.id,
    workspace_id: workspaceId,
    lead_id: interaction.leadId,
    type: interaction.type,
    title: interaction.title,
    note: interaction.note,
    created_at: interaction.createdAt,
  };
}

export function rowToInteraction(row: InteractionRow): LeadInteraction {
  return {
    id: row.id,
    leadId: row.lead_id,
    type: row.type as LeadInteraction["type"],
    title: row.title,
    note: row.note,
    createdAt: row.created_at,
  };
}

export function proposalToRow(proposal: ProposalDraft, workspaceId: string): ProposalInsert {
  return {
    id: proposal.id,
    workspace_id: workspaceId,
    lead_id: proposal.leadId,
    title: proposal.title,
    offer: proposal.offer,
    price: proposal.price,
    deadline: toDateOnly(proposal.deadline),
    message_short: proposal.messageShort,
    message_long: proposal.messageLong,
    status: proposal.status,
    created_at: proposal.createdAt,
    updated_at: proposal.updatedAt,
  };
}

export function rowToProposal(row: ProposalRow): ProposalDraft {
  return {
    id: row.id,
    leadId: row.lead_id,
    title: row.title,
    offer: row.offer,
    price: Number(row.price ?? 0),
    deadline: row.deadline,
    messageShort: row.message_short,
    messageLong: row.message_long,
    status: row.status as ProposalDraft["status"],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
