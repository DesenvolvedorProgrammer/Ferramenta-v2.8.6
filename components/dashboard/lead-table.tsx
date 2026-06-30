"use client";

import { motion } from "motion/react";
import {
  Bot,
  Building2,
  ExternalLink,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  PhoneOff,
} from "lucide-react";
import type { CommercialStatus, EnrichedLead } from "@/types/lead";
import { COMMERCIAL_STATUS_LABELS } from "@/lib/constants";
import {
  createWhatsAppUrl,
  isUsableWhatsApp,
  whatsAppQualityLabel,
} from "@/services/phone";
import { Button } from "@/components/ui/button";
import { ScoreBadge } from "@/components/dashboard/urgency-badge";
import { EnrichmentBadge } from "@/components/dashboard/enrichment-badge";
import { getLeadEnrichmentState } from "@/lib/enrichment-status";
import { cn } from "@/lib/utils";

export function LeadTable({
  leads,
  onSelect,
  onStatusChange,
}: {
  leads: EnrichedLead[];
  onSelect: (lead: EnrichedLead) => void;
  onStatusChange: (leadId: string, status: CommercialStatus) => void;
}) {
  if (!leads.length) {
    return (
      <div className="empty-state rounded-2xl p-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
          <MoreHorizontal className="h-6 w-6" />
        </div>
        <h3 className="mt-5 text-xl font-semibold text-white">
          Nenhum lead para exibir ainda
        </h3>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-content-muted">
          Pesquise um nicho e cidade para encontrar oportunidades comerciais.
        </p>
      </div>
    );
  }

  return (
    <>
      <LeadCardList leads={leads} onSelect={onSelect} onStatusChange={onStatusChange} />
      <LeadDesktopTable leads={leads} onSelect={onSelect} onStatusChange={onStatusChange} />
    </>
  );
}

function LeadCardList({
  leads,
  onSelect,
  onStatusChange,
}: {
  leads: EnrichedLead[];
  onSelect: (lead: EnrichedLead) => void;
  onStatusChange: (leadId: string, status: CommercialStatus) => void;
}) {
  return (
    <div className="grid gap-3 2xl:hidden">
      {leads.map((lead, index) => {
        const canWhatsApp = isUsableWhatsApp(lead.whatsappQuality, lead.normalizedPhone);
        return (
          <motion.article
            key={lead.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index * 0.02, 0.22), type: "spring", stiffness: 170, damping: 21 }}
            className="glass-card stat-card rounded-2xl p-4"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelect(lead)}
                    className="group/name flex min-w-0 items-center gap-2 text-left"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-medium text-content-muted">
                      <Building2 className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-base font-semibold text-content-primary transition-colors group-hover/name:text-primary">
                        {lead.name}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-content-muted">
                        <span>{lead.category ?? "Nicho não identificado"}</span>
                        {lead.city && (
                          <>
                            <span className="text-content-disabled">•</span>
                            <MapPin className="h-3 w-3" />
                            <span>{lead.city}</span>
                          </>
                        )}
                      </span>
                    </span>
                  </button>
                  <ScoreBadge score={lead.analysis.score_oportunidade} />
                  <EnrichmentBadge state={getLeadEnrichmentState(lead)} compact />
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <InfoBlock label="Contato" value={lead.phone ?? "Sem telefone"} helper={whatsAppQualityLabel(lead.whatsappQuality)} />
                  <InfoBlock label="Presença digital" value={lead.analysis.status_link} helper={lead.website ? "Site informado" : "Site ausente ou fraco"} />
                  <InfoBlock label="Próxima ação" value={lead.nextAction.replace(/_/g, " ")} helper="Gerencie no detalhe do lead" />
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:w-60">
                <select
                  value={lead.commercialStatus}
                  onChange={(event) => onStatusChange(lead.id, event.target.value as CommercialStatus)}
                  className="rounded-lg border border-border-subtle bg-surface-medium px-3 py-2 text-xs text-content-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/25"
                >
                  {Object.entries(COMMERCIAL_STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-2 lg:justify-end">
                  <Button size="sm" variant="secondary" onClick={() => onSelect(lead)}>Ver</Button>
                  {canWhatsApp ? (
                    <Button size="sm" asChild>
                      <a href={createWhatsAppUrl(lead.normalizedPhone, lead.analysis.script_abordagem)} target="_blank" rel="noreferrer">
                        <MessageCircle className="h-3.5 w-3.5" /> WA
                      </a>
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" disabled>
                      <PhoneOff className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  {lead.mapsUrl && (
                    <Button size="icon" variant="ghost" asChild>
                      <a href={lead.mapsUrl} target="_blank" rel="noreferrer" aria-label="Abrir no Maps">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}

function LeadDesktopTable({
  leads,
  onSelect,
  onStatusChange,
}: {
  leads: EnrichedLead[];
  onSelect: (lead: EnrichedLead) => void;
  onStatusChange: (leadId: string, status: CommercialStatus) => void;
}) {
  return (
    <div className="glass-card hidden overflow-hidden rounded-2xl 2xl:block">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="border-b border-border-subtle bg-surface-medium/50">
          <tr>
            {[
              ["Empresa", "w-[25%]"],
              ["Score", "w-[9%]"],
              ["IA", "w-[10%]"],
              ["Enriq.", "w-[11%]"],
              ["Contato", "w-[15%]"],
              ["Status", "w-[14%]"],
              ["Próxima ação", "w-[11%]"],
              ["", "w-[5%]"],
            ].map(([col, width]) => (
              <th
                key={col}
                className={cn(
                  "px-4 py-3 text-2xs font-semibold uppercase tracking-widest text-content-subtle",
                  width,
                  col === "" && "text-right",
                )}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {leads.map((lead, index) => {
            const canWhatsApp = isUsableWhatsApp(lead.whatsappQuality, lead.normalizedPhone);
            return (
              <motion.tr
                key={lead.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.012, 0.18), type: "spring", stiffness: 170, damping: 21 }}
                className="lead-row group align-top transition-colors"
              >
                <td className="px-4 py-4">
                  <button onClick={() => onSelect(lead)} className="text-left group/name">
                    <span className="block truncate font-semibold text-content-primary transition-colors group-hover/name:text-primary">
                      {lead.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-content-muted">
                      {lead.category ?? "Não identificado"}{lead.city ? ` • ${lead.city}` : ""}
                    </span>
                    <span className="mt-2 inline-flex rounded-lg border border-border-subtle bg-surface-medium/60 px-2 py-0.5 text-2xs text-content-muted">
                      {lead.analysis.status_link}
                    </span>
                  </button>
                </td>
                <td className="px-4 py-4"><ScoreBadge score={lead.analysis.score_oportunidade} /></td>
                <td className="px-4 py-4"><AiStatus lead={lead} /></td>
                <td className="px-4 py-4"><EnrichmentBadge state={getLeadEnrichmentState(lead)} compact /></td>
                <td className="px-4 py-4">
                  <p className="truncate text-xs font-medium text-content-secondary">{lead.phone ?? "Sem telefone"}</p>
                  <p className="mt-0.5 truncate text-2xs text-content-subtle">{whatsAppQualityLabel(lead.whatsappQuality)}</p>
                </td>
                <td className="px-4 py-4">
                  <select
                    value={lead.commercialStatus}
                    onChange={(event) => onStatusChange(lead.id, event.target.value as CommercialStatus)}
                    className="w-full rounded-lg border border-border-subtle bg-surface-medium px-2.5 py-1.5 text-xs text-content-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/25"
                  >
                    {Object.entries(COMMERCIAL_STATUS_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-4 text-xs capitalize leading-relaxed text-content-muted">
                  {lead.nextAction.replace(/_/g, " ")}
                </td>
                <td className="px-4 py-4 text-right">
                  <div className="flex justify-end gap-1.5">
                    <Button size="sm" variant="secondary" onClick={() => onSelect(lead)}>Ver</Button>
                    {canWhatsApp ? (
                      <Button size="sm" asChild>
                        <a href={createWhatsAppUrl(lead.normalizedPhone, lead.analysis.script_abordagem)} target="_blank" rel="noreferrer">
                          <MessageCircle className="h-3.5 w-3.5" /> WA
                        </a>
                      </Button>
                    ) : (
                      <Button size="sm" variant="ghost" disabled>
                        <PhoneOff className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function InfoBlock({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface-medium/45 px-3 py-2.5">
      <p className="text-2xs font-semibold uppercase tracking-widest text-content-subtle">{label}</p>
      <p className="mt-1 truncate text-sm font-medium text-content-primary">{value}</p>
      <p className="mt-0.5 truncate text-2xs text-content-muted">{helper}</p>
    </div>
  );
}

function AiStatus({ lead }: { lead: EnrichedLead }) {
  const isAi = lead.tags.includes("IA Local") || lead.analysis.confianca === "alta";
  const isFallback = lead.tags.includes("Análise padrão") || lead.tags.includes("Análise padrão rápida");
  const label = isAi ? "IA Local" : isFallback ? "Padrão" : "Aguardando";

  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-2xs font-medium",
      isAi ? "badge-primary" : "badge-neutral",
    )}>
      <Bot className="h-3 w-3" /> {label}
    </span>
  );
}
