import { BarChart3, MessageCircle, Target, TrendingUp, Globe2, CheckCircle2 } from "lucide-react";
import type { EnrichedLead } from "@/types/lead";

export function StatsCards({ leads }: { leads: EnrichedLead[] }) {
  const total = leads.length;
  const high = leads.filter((lead) => lead.analysis.score_oportunidade >= 80).length;
  const withoutSite = leads.filter((lead) => lead.analysis.status_link === "Sem site" || !lead.website).length;
  const whatsapp = leads.filter((lead) => Boolean(lead.normalizedPhone)).length;
  const contacted = leads.filter((lead) => lead.commercialStatus !== "novo").length;
  const avg = total ? Math.round(leads.reduce((sum, lead) => sum + lead.analysis.score_oportunidade, 0) / total) : 0;

  const items = [
    { label: "Leads captados", value: total, helper: "Busca atual", icon: BarChart3, accent: "indigo" },
    { label: "Alta oportunidade", value: high, helper: "Score ≥ 80", icon: Target, accent: "rose" },
    { label: "Sem presença", value: withoutSite, helper: "Site fraco ou ausente", icon: Globe2, accent: "amber" },
    { label: "WhatsApp", value: whatsapp, helper: "Prontos para contato", icon: MessageCircle, accent: "emerald" },
    { label: "Score médio", value: `${avg}%`, helper: "Qualidade da lista", icon: TrendingUp, accent: "sky" },
    { label: "Contatados", value: contacted, helper: "Status alterado", icon: CheckCircle2, accent: "emerald" },
  ];

  const accentMap = {
    indigo: {
      icon: "text-primary bg-primary/12 border-primary/28",
      value: "text-primary",
    },
    rose: {
      icon: "text-rose-400 bg-rose-500/12 border-rose-500/28",
      value: "text-rose-300",
    },
    sky: {
      icon: "text-accent-info bg-accent-info/12 border-accent-info/28",
      value: "text-accent-info",
    },
    amber: {
      icon: "text-amber-300 bg-amber-500/12 border-amber-500/28",
      value: "text-amber-300",
    },
    emerald: {
      icon: "text-emerald-300 bg-emerald-500/12 border-emerald-500/28",
      value: "text-emerald-300",
    },
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      {items.map((item) => {
        const Icon = item.icon;
        const accent = accentMap[item.accent as keyof typeof accentMap];
        return (
          <div key={item.label} className="glass-card stat-card rounded-2xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-content-muted truncate">{item.label}</p>
                <p className={`mt-2 text-2xl font-extrabold tabular-nums ${accent.value}`}>{item.value}</p>
                <p className="mt-1.5 text-2xs text-content-subtle">{item.helper}</p>
              </div>
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${accent.icon}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
