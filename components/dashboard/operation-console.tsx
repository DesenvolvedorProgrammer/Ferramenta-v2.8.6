// filepath: components/dashboard/operation-console.tsx
"use client";

import { motion } from "motion/react";
import { AlertTriangle, CheckCircle2, CircleDotDashed, Terminal, XCircle } from "lucide-react";
import type { OperationLog } from "@/types/lead";
import { cn } from "@/lib/utils";

const icons = {
  running: CircleDotDashed,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
};

export function OperationConsole({ logs }: { logs: OperationLog[] }) {
  const visible = logs.slice(0, 9);
  return (
    <section className="glass-card rounded-2xl p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.34em] text-white/50">Console da operação</p>
          <h3 className="mt-2 text-xl font-bold text-white">O que a ferramenta está fazendo</h3>
        </div>
        <div className="rounded-2xl border border-surface-bright bg-surface-medium/60 p-3 text-white/70"><Terminal className="h-5 w-5" /></div>
      </div>
      <div className="mt-5 space-y-3">
        {visible.length ? visible.map((log, index) => {
          const Icon = icons[log.status];
          return (
            <motion.div key={log.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(index * 0.035, 0.25), type: "spring", stiffness: 170, damping: 20 }} className="grid gap-3 rounded-xl border border-surface-bright bg-surface-lowest/80 p-3 font-mono md:grid-cols-[80px_1fr]">
              <div className="flex items-center gap-2 text-xs text-content-muted"><Icon className={cn("h-4 w-4", log.status === "success" && "text-emerald-300", log.status === "warning" && "text-amber-300", log.status === "error" && "text-red-300", log.status === "running" && "text-white animate-pulse")} />{log.time}</div>
              <div><p className="text-sm font-semibold text-white">{log.title}</p><p className="mt-1 text-xs leading-5 text-content-muted">{log.message}</p></div>
            </motion.div>
          );
        }) : <p className="rounded-2xl border border-surface-bright bg-surface-lowest/80 p-4 text-sm text-content-muted">Ainda não há logs. Faça uma busca para acompanhar cada etapa.</p>}
      </div>
    </section>
  );
}
