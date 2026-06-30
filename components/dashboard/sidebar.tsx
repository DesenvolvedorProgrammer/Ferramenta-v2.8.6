// filepath: components/dashboard/sidebar.tsx
"use client";

import { motion } from "motion/react";
import {
  BarChart3,
  CalendarDays,
  Download,
  FolderKanban,
  KanbanSquare,
  Library,
  NotebookPen,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import { APP_VERSION } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type ViewKey =
  | "dashboard"
  | "search"
  | "analysis"
  | "leads"
  | "campaigns"
  | "crm"
  | "agenda"
  | "sales"
  | "sites"
  | "tools"
  | "history"
  | "saved-searches"
  | "templates"
  | "notes"
  | "backup"
  | "settings";

const nav = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3, group: "main" },
  { id: "search", label: "Buscar Leads", icon: Search, group: "main" },
  { id: "crm", label: "CRM & Vendas", icon: KanbanSquare, group: "main" },
  { id: "agenda", label: "Agenda", icon: CalendarDays, group: "work" },
  { id: "sites", label: "Hub de Sites", icon: FolderKanban, group: "work" },
  { id: "tools", label: "Ferramentas", icon: Wrench, group: "work" },
  { id: "templates", label: "Templates", icon: Library, group: "system" },
  { id: "notes", label: "Anotações", icon: NotebookPen, group: "system" },
  { id: "backup", label: "Backup", icon: Download, group: "system" },
] as const;

const groups = [
  { key: "main", label: "Operação" },
  { key: "work", label: "Produção" },
  { key: "system", label: "Biblioteca" },
];

export function Sidebar({
  active,
  onChange,
  mobile = false,
}: {
  active: ViewKey;
  onChange: (view: ViewKey) => void;
  mobile?: boolean;
}) {
  return (
    <aside
      className={cn(
        "glass-sidebar relative flex flex-col overflow-hidden",
        mobile
          ? "block h-full w-full rounded-2xl p-5"
          : "sticky top-4 hidden h-[calc(100vh-32px)] w-64 shrink-0 rounded-2xl lg:flex lg:flex-col",
      )}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/55 to-transparent" />

      <div className="relative px-5 pb-5 pt-6">
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ rotate: -6, scale: 1.04 }}
            className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-primary shadow-glow"
          >
            <Sparkles className="h-5 w-5 text-white" />
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent" />
          </motion.div>
          <div>
            <p className="text-sm font-semibold leading-tight text-white">
              H.A Studio
            </p>
            <p className="text-2xs font-medium text-primary">
              Lead Machine v{APP_VERSION}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-surface-bright bg-surface-medium/50 p-3">
          <div className="flex items-center gap-2">
            <div className="status-dot shrink-0" />
            <p className="text-2xs font-medium text-content-secondary">
              Sistema operacional
            </p>
          </div>
          <p className="mt-1.5 text-2xs leading-4 text-content-muted">
            IA local, enriquecimento e CRM conectados em fluxo seguro.
          </p>
        </div>
      </div>

      <div className="divider mx-5" />

      <nav className="table-scrollbar relative flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {groups.map((group) => {
          const items = nav.filter((item) => item.group === group.key);
          return (
            <div key={group.key}>
              <p className="mb-2 px-3 text-2xs font-medium uppercase tracking-widest text-content-subtle">
                {group.label}
              </p>
              <div className="space-y-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = active === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileHover={{ x: 3 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => onChange(item.id)}
                      className={cn(
                        "relative flex w-full items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200",
                        isActive ? "nav-active" : "nav-item",
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={
                            mobile ? "mobile-active-nav" : "desktop-active-nav"
                          }
                          className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/16 to-transparent"
                          transition={{
                            type: "spring",
                            stiffness: 360,
                            damping: 30,
                          }}
                        />
                      )}
                      <Icon
                        className={cn(
                          "relative h-4 w-4 shrink-0 transition-colors",
                          isActive ? "text-primary" : "text-content-muted",
                        )}
                      />
                      <span className="relative">{item.label}</span>
                      {isActive && (
                        <span className="relative ml-auto flex h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_12px_rgba(99,102,241,.9)]" />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="divider mx-5" />

      <div className="m-3 rounded-2xl border border-surface-bright bg-surface-medium/50 p-4">
        <div className="mb-1.5 flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span className="text-2xs font-medium text-content-secondary">
            Uso responsável
          </span>
        </div>
        <p className="text-2xs leading-4 text-content-subtle">
          Dados públicos • Sem login forçado • Decisão humana
        </p>
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-success/20 bg-success/10 px-3 py-2 text-2xs text-emerald-300/80">
          <Zap className="h-3.5 w-3.5" /> Pipeline pronto
        </div>
      </div>
    </aside>
  );
}
