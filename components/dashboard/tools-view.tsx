// filepath: components/dashboard/tools-view.tsx
// ─── Ferramentas manuais — v2.8.4 ─────────────────────────────────────────
// Central simples para links e atalhos de aplicativos usados na operação.
// Visual automático por domínio/ferramenta, sem campo manual de URL de imagem.
"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Link2,
  MonitorUp,
  Plus,
  Rocket,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import type { WorkspaceTool, WorkspaceToolKind } from "@/types/lead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createId } from "@/lib/utils";

const emptyForm = {
  name: "",
  kind: "web" as WorkspaceToolKind,
  url: "",
  description: "",
};

type ToolTheme = {
  brand: string;
  accent: string;
  foreground: string;
  border: string;
  background: string;
  badge: string;
  logoUrl?: string;
  fallback: string;
};

const knownTools: Array<{
  keys: string[];
  theme: ToolTheme;
}> = [
  {
    keys: ["chatgpt", "openai", "chat.openai.com"],
    theme: {
      brand: "ChatGPT",
      accent: "#f5f5f5",
      foreground: "#0e0e0e",
      border: "rgba(245,245,245,.32)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(255,255,255,.18), transparent 34%), linear-gradient(135deg, rgba(35,35,35,.98), rgba(8,8,8,.98))",
      badge: "OpenAI",
      logoUrl: "https://www.google.com/s2/favicons?sz=64&domain=chatgpt.com",
      fallback: "◎",
    },
  },
  {
    keys: ["claude", "anthropic"],
    theme: {
      brand: "Claude",
      accent: "#d97757",
      foreground: "#fff7ed",
      border: "rgba(217,119,87,.42)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(217,119,87,.24), transparent 34%), linear-gradient(135deg, rgba(38,27,22,.98), rgba(12,10,9,.98))",
      badge: "Anthropic",
      logoUrl: "https://www.google.com/s2/favicons?sz=64&domain=claude.ai",
      fallback: "C",
    },
  },
  {
    keys: ["gemini", "google ai", "bard"],
    theme: {
      brand: "Gemini",
      accent: "#8ab4f8",
      foreground: "#eef2ff",
      border: "rgba(138,180,248,.42)",
      background:
        "radial-gradient(circle at 15% 0%, rgba(138,180,248,.22), transparent 32%), radial-gradient(circle at 85% 10%, rgba(168,85,247,.20), transparent 32%), linear-gradient(135deg, rgba(18,24,38,.98), rgba(8,8,12,.98))",
      badge: "Google",
      logoUrl: "https://www.google.com/s2/favicons?sz=64&domain=gemini.google.com",
      fallback: "✦",
    },
  },
  {
    keys: ["vercel"],
    theme: {
      brand: "Vercel",
      accent: "#ffffff",
      foreground: "#050505",
      border: "rgba(255,255,255,.28)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(255,255,255,.16), transparent 30%), linear-gradient(135deg, rgba(20,20,20,.98), rgba(0,0,0,.98))",
      badge: "Deploy",
      logoUrl: "https://www.google.com/s2/favicons?sz=64&domain=vercel.com",
      fallback: "▲",
    },
  },
  {
    keys: ["github", "git hub"],
    theme: {
      brand: "GitHub",
      accent: "#e5e7eb",
      foreground: "#0b0b0b",
      border: "rgba(229,231,235,.28)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(229,231,235,.16), transparent 34%), linear-gradient(135deg, rgba(31,31,31,.98), rgba(7,7,7,.98))",
      badge: "Repo",
      logoUrl: "https://www.google.com/s2/favicons?sz=64&domain=github.com",
      fallback: "GH",
    },
  },
  {
    keys: ["vscode", "visual studio code", "code.visualstudio", "vscode://"],
    theme: {
      brand: "VSCode",
      accent: "#38bdf8",
      foreground: "#eff6ff",
      border: "rgba(56,189,248,.42)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(56,189,248,.25), transparent 34%), linear-gradient(135deg, rgba(10,30,45,.98), rgba(5,12,18,.98))",
      badge: "App",
      logoUrl: "https://www.google.com/s2/favicons?sz=64&domain=code.visualstudio.com",
      fallback: "</>",
    },
  },
  {
    keys: ["figma"],
    theme: {
      brand: "Figma",
      accent: "#a855f7",
      foreground: "#faf5ff",
      border: "rgba(168,85,247,.42)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(168,85,247,.22), transparent 34%), linear-gradient(135deg, rgba(28,17,38,.98), rgba(8,8,12,.98))",
      badge: "Design",
      logoUrl: "https://www.google.com/s2/favicons?sz=64&domain=figma.com",
      fallback: "F",
    },
  },
  {
    keys: ["canva"],
    theme: {
      brand: "Canva",
      accent: "#22d3ee",
      foreground: "#ecfeff",
      border: "rgba(34,211,238,.42)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(34,211,238,.22), transparent 34%), linear-gradient(135deg, rgba(10,34,38,.98), rgba(5,12,14,.98))",
      badge: "Design",
      logoUrl: "https://www.google.com/s2/favicons?sz=64&domain=canva.com",
      fallback: "C",
    },
  },
  {
    keys: ["notion"],
    theme: {
      brand: "Notion",
      accent: "#f5f5f5",
      foreground: "#0e0e0e",
      border: "rgba(245,245,245,.28)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(255,255,255,.16), transparent 34%), linear-gradient(135deg, rgba(30,30,30,.98), rgba(9,9,9,.98))",
      badge: "Docs",
      logoUrl: "https://www.google.com/s2/favicons?sz=64&domain=notion.so",
      fallback: "N",
    },
  },
];

function normalizeUrl(url: string, kind: WorkspaceToolKind) {
  const clean = url.trim();
  if (!clean) return "";

  if (kind === "app") {
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(clean)) return clean;
    if (/^[a-z]:\\/i.test(clean)) {
      return `vscode://file/${clean.replace(/\\/g, "/")}`;
    }
    return clean;
  }

  if (/^https?:\/\//i.test(clean)) return clean;
  return `https://${clean}`;
}

function getHost(url: string) {
  try {
    return new URL(normalizeUrl(url, "web")).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function faviconForDomain(domain: string) {
  if (!domain) return undefined;
  return `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(domain)}`;
}

function getToolTheme(tool: WorkspaceTool): ToolTheme {
  const normalized = `${tool.name} ${tool.url} ${getHost(tool.url)}`.toLowerCase();
  const known = knownTools.find((item) =>
    item.keys.some((key) => normalized.includes(key.toLowerCase())),
  );

  if (known) return known.theme;

  const host = tool.kind === "web" ? getHost(tool.url) : "";
  return {
    brand: host || (tool.kind === "app" ? "Aplicativo" : "Ferramenta"),
    accent: tool.kind === "app" ? "#38bdf8" : "#6366f1",
    foreground: "#eef2ff",
    border: tool.kind === "app" ? "rgba(56,189,248,.32)" : "rgba(99,102,241,.32)",
    background:
      tool.kind === "app"
        ? "radial-gradient(circle at 18% 0%, rgba(56,189,248,.18), transparent 34%), linear-gradient(135deg, rgba(15,23,42,.98), rgba(8,8,8,.98))"
        : "radial-gradient(circle at 18% 0%, rgba(99,102,241,.18), transparent 34%), linear-gradient(135deg, rgba(28,28,28,.98), rgba(8,8,8,.98))",
    badge: tool.kind === "app" ? "App" : "Web",
    logoUrl: tool.kind === "web" ? faviconForDomain(host) : undefined,
    fallback: tool.name.trim().slice(0, 1).toUpperCase() || "F",
  };
}

function ToolLogo({ tool }: { tool: WorkspaceTool }) {
  const theme = getToolTheme(tool);

  if (theme.logoUrl) {
    return (
      <div
        className="flex h-12 w-12 items-center justify-center rounded-2xl border bg-white shadow-lg"
        style={{ borderColor: theme.border, boxShadow: `0 0 30px ${theme.accent}22` }}
      >
        <img src={theme.logoUrl} alt="" className="h-7 w-7 rounded-md object-contain" />
      </div>
    );
  }

  return (
    <div
      className="flex h-12 w-12 items-center justify-center rounded-2xl border text-sm font-extrabold shadow-lg"
      style={{
        borderColor: theme.border,
        background: `${theme.accent}18`,
        color: theme.accent,
        boxShadow: `0 0 30px ${theme.accent}22`,
      }}
    >
      {theme.fallback}
    </div>
  );
}

export function ToolsView({
  tools,
  onChange,
}: {
  tools: WorkspaceTool[];
  onChange: (tools: WorkspaceTool[]) => void;
}) {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<"todos" | WorkspaceToolKind>("todos");
  const [message, setMessage] = useState<string | undefined>();

  const filteredTools = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchesKind = kindFilter === "todos" || tool.kind === kindFilter;
      const matchesQuery =
        !cleanQuery ||
        [tool.name, tool.description, tool.url]
          .join(" ")
          .toLowerCase()
          .includes(cleanQuery);
      return matchesKind && matchesQuery;
    });
  }, [tools, query, kindFilter]);

  const selectedTool = tools.find((tool) => tool.id === selectedId);
  const selectedTheme = selectedTool ? getToolTheme(selectedTool) : undefined;

  function resetForm() {
    setForm(emptyForm);
    setEditingId(undefined);
  }

  function saveTool() {
    const name = form.name.trim();
    const url = form.url.trim();
    const description = form.description.trim();

    if (!name || !url || !description) {
      setMessage("Preencha nome, link/caminho e para que você usa a ferramenta.");
      return;
    }

    const now = new Date().toISOString();
    if (editingId) {
      const next = tools.map((tool) =>
        tool.id === editingId
          ? {
              ...tool,
              name,
              kind: form.kind,
              url,
              description,
              updatedAt: now,
            }
          : tool,
      );
      onChange(next);
      setMessage("Ferramenta atualizada.");
      resetForm();
      return;
    }

    const tool: WorkspaceTool = {
      id: createId("tool"),
      name,
      kind: form.kind,
      url,
      description,
      createdAt: now,
      updatedAt: now,
    };

    onChange([tool, ...tools]);
    setSelectedId(tool.id);
    setMessage("Ferramenta salva na central.");
    resetForm();
  }

  function editTool(tool: WorkspaceTool) {
    setEditingId(tool.id);
    setForm({
      name: tool.name,
      kind: tool.kind,
      url: tool.url,
      description: tool.description,
    });
  }

  function removeTool(id: string) {
    if (!window.confirm("Remover esta ferramenta da central?")) return;
    onChange(tools.filter((tool) => tool.id !== id));
    if (selectedId === id) setSelectedId(undefined);
    if (editingId === id) resetForm();
    setMessage("Ferramenta removida.");
  }

  function openTool(tool: WorkspaceTool) {
    const target = normalizeUrl(tool.url, tool.kind);
    if (!target) return;
    window.open(target, "_blank", "noopener,noreferrer");
  }

  async function copyTool(tool: WorkspaceTool) {
    try {
      await navigator.clipboard.writeText(normalizeUrl(tool.url, tool.kind));
      setMessage("Link/caminho copiado.");
    } catch {
      setMessage("Não foi possível copiar automaticamente.");
    }
  }

  return (
    <div className="space-y-5">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong relative overflow-hidden rounded-3xl p-6"
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <p className="text-xs uppercase tracking-[.35em] text-primary/70">
          Vendas & CRM
        </p>
        <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-white md:text-5xl">
          Ferramentas da operação.
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-content-secondary">
          Salve páginas, IAs, editores e atalhos de app. O card identifica a
          ferramenta pelo link e aplica automaticamente logo, cor e tema visual.
        </p>
      </motion.section>

      {message && (
        <div className="rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3 text-sm text-primary">
          {message}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
        <section className="glass-card rounded-3xl p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {editingId ? <Edit3 className="h-4 w-4 text-white" /> : <Plus className="h-4 w-4 text-white" />}
              <h3 className="text-lg font-extrabold text-white">
                {editingId ? "Editar ferramenta" : "Adicionar ferramenta"}
              </h3>
            </div>
            {editingId && (
              <button
                onClick={resetForm}
                className="rounded-full border border-surface-bright px-3 py-1 text-xs text-content-secondary hover:bg-white/10"
              >
                Cancelar
              </button>
            )}
          </div>

          <div className="mt-5 space-y-3">
            <Input
              placeholder="Nome da ferramenta. Ex: VSCode, ChatGPT, Vercel"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm({ ...form, kind: "web" })}
                className={`rounded-2xl border px-4 py-3 text-sm transition ${form.kind === "web" ? "border-white bg-white text-black" : "border-surface-bright bg-surface-medium/45 text-content-secondary hover:border-primary/30"}`}
              >
                Página web
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, kind: "app" })}
                className={`rounded-2xl border px-4 py-3 text-sm transition ${form.kind === "app" ? "border-white bg-white text-black" : "border-surface-bright bg-surface-medium/45 text-content-secondary hover:border-primary/30"}`}
              >
                Aplicativo
              </button>
            </div>
            <Input
              placeholder={form.kind === "app" ? "Link do app/protocolo. Ex: vscode://file/C:/projetos/site" : "Link da página. Ex: https://chatgpt.com"}
              value={form.url}
              onChange={(event) => setForm({ ...form, url: event.target.value })}
            />
            <textarea
              className="min-h-32 w-full rounded-2xl border border-surface-bright bg-surface-medium px-4 py-3 text-sm text-text-primary outline-none placeholder:text-text-disabled focus:border-primary focus:ring-2 focus:ring-primary/50"
              placeholder="O que faz / pra que você usa esta ferramenta?"
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
            <Button className="w-full" onClick={saveTool}>
              {editingId ? <Edit3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editingId ? "Salvar alterações" : "Adicionar ferramenta"}
            </Button>
          </div>
        </section>

        <section className="space-y-5">
          <div className="glass-card rounded-3xl p-4">
            <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
              <Input
                placeholder="Buscar por nome, uso ou link..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <div className="flex gap-2">
                {(["todos", "web", "app"] as const).map((kind) => (
                  <button
                    key={kind}
                    onClick={() => setKindFilter(kind)}
                    className={`rounded-xl border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${kindFilter === kind ? "border-white bg-white text-black" : "border-surface-bright bg-surface-medium/45 text-content-secondary hover:border-primary/30"}`}
                  >
                    {kind === "todos" ? "Todas" : kind === "web" ? "Web" : "Apps"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredTools.length ? (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {filteredTools.map((tool, index) => {
                const theme = getToolTheme(tool);
                return (
                  <motion.article
                    key={tool.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.025 }}
                    className="group relative overflow-hidden rounded-3xl border p-5 transition hover:-translate-y-1"
                    style={{
                      background: theme.background,
                      borderColor: theme.border,
                      boxShadow: `0 24px 80px rgba(0,0,0,.28), 0 0 35px ${theme.accent}14`,
                    }}
                  >
                    <div
                      className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full blur-3xl transition group-hover:opacity-100"
                      style={{ backgroundColor: `${theme.accent}22` }}
                    />
                    <div className="relative flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <ToolLogo tool={tool} />
                        <div className="min-w-0">
                          <h3 className="truncate text-lg font-extrabold text-white">{tool.name}</h3>
                          <p className="mt-1 flex items-center gap-1 text-xs text-content-secondary">
                            {tool.kind === "web" ? <Link2 className="h-3 w-3" /> : <MonitorUp className="h-3 w-3" />}
                            {tool.kind === "web" ? getHost(tool.url) || "Página web" : "Aplicativo/protocolo"}
                          </p>
                        </div>
                      </div>
                      <span
                        className="rounded-full border px-2.5 py-1 text-2xs font-extrabold uppercase tracking-widest"
                        style={{ borderColor: theme.border, color: theme.accent, backgroundColor: `${theme.accent}12` }}
                      >
                        {theme.badge}
                      </span>
                    </div>

                    <p className="relative mt-4 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-content-secondary">
                      {tool.description}
                    </p>

                    <div className="relative mt-5 grid grid-cols-2 gap-2">
                      <Button variant="secondary" size="sm" onClick={() => setSelectedId(tool.id)}>
                        <Eye className="h-3.5 w-3.5" /> Ver
                      </Button>
                      <Button size="sm" onClick={() => openTool(tool)}>
                        {tool.kind === "web" ? <ExternalLink className="h-3.5 w-3.5" /> : <Rocket className="h-3.5 w-3.5" />}
                        Abrir
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => editTool(tool)}>
                        <Edit3 className="h-3.5 w-3.5" /> Editar
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => removeTool(tool.id)}>
                        <Trash2 className="h-3.5 w-3.5" /> Remover
                      </Button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state rounded-3xl p-10 text-center">
              <Wrench className="mx-auto h-11 w-11 text-primary" />
              <h3 className="mt-4 text-2xl font-extrabold text-white">Nenhuma ferramenta salva</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-content-muted">
                Adicione ferramentas manuais como ChatGPT, Vercel, VSCode, GitHub,
                editores, geradores de imagem ou atalhos de aplicativos locais.
              </p>
            </div>
          )}
        </section>
      </div>

      {selectedTool && selectedTheme && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl border p-6 shadow-2xl"
            style={{
              background: selectedTheme.background,
              borderColor: selectedTheme.border,
              boxShadow: `0 24px 100px rgba(0,0,0,.5), 0 0 45px ${selectedTheme.accent}18`,
            }}
          >
            <div
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full blur-3xl"
              style={{ backgroundColor: `${selectedTheme.accent}22` }}
            />
            <div className="relative flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <ToolLogo tool={selectedTool} />
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-[.3em]" style={{ color: selectedTheme.accent }}>
                    {selectedTool.kind === "web" ? "Página web" : "Aplicativo"} • {selectedTheme.brand}
                  </p>
                  <h3 className="mt-1 text-2xl font-extrabold text-white">{selectedTool.name}</h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedId(undefined)}
                className="rounded-xl border border-surface-bright p-2 text-content-secondary hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative mt-6 space-y-4">
              <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                <p className="text-xs uppercase tracking-[.2em] text-content-muted">Pra que eu uso</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-content-secondary">
                  {selectedTool.description}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                <p className="text-xs uppercase tracking-[.2em] text-content-muted">Link/caminho</p>
                <p className="mt-2 break-all font-mono text-xs text-content-secondary">
                  {normalizeUrl(selectedTool.url, selectedTool.kind)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => openTool(selectedTool)}>
                  <ExternalLink className="h-4 w-4" /> Ir direto para a ferramenta
                </Button>
                <Button variant="secondary" onClick={() => copyTool(selectedTool)}>
                  <Copy className="h-4 w-4" /> Copiar link/caminho
                </Button>
                <Button variant="outline" onClick={() => editTool(selectedTool)}>
                  <Edit3 className="h-4 w-4" /> Editar
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
