// filepath: components/dashboard/enrichment-badge.tsx
"use client";

import { AlertTriangle, CheckCircle2, Clock, Loader2, SearchX, Sparkles } from "lucide-react";
import type { EnrichmentState } from "@/types/lead";
import { ENRICHMENT_STATE_LABELS } from "@/lib/enrichment-status";
import { cn } from "@/lib/utils";

const stateClass: Record<EnrichmentState, string> = {
  nao_iniciado: "badge-neutral",
  aguardando: "badge-warning",
  processando: "badge-primary",
  enriquecido: "badge-success",
  parcial: "badge-info",
  nao_encontrado: "badge-neutral",
  falhou: "badge-danger",
};

function StateIcon({ state }: { state: EnrichmentState }) {
  if (state === "processando") return <Loader2 className="h-3 w-3 animate-spin" />;
  if (state === "enriquecido") return <CheckCircle2 className="h-3 w-3" />;
  if (state === "parcial") return <Sparkles className="h-3 w-3" />;
  if (state === "nao_encontrado") return <SearchX className="h-3 w-3" />;
  if (state === "falhou") return <AlertTriangle className="h-3 w-3" />;
  return <Clock className="h-3 w-3" />;
}

export function EnrichmentBadge({ state, compact = false, className }: { state: EnrichmentState; compact?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-2xs font-semibold",
        stateClass[state],
        compact && "gap-1 px-1.5 py-0.5 text-2xs",
        className
      )}
      title={ENRICHMENT_STATE_LABELS[state]}
    >
      <StateIcon state={state} />
      {compact ? ENRICHMENT_STATE_LABELS[state].replace(" enriquecimento", "") : ENRICHMENT_STATE_LABELS[state]}
    </span>
  );
}
