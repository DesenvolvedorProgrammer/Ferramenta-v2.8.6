// filepath: components/dashboard/sites-view.tsx
// ─── Hub de Sites — Preview grande (xl:grid-cols-[1360px_300px]) ────────────
// Gerencia projetos de sites: CRUD, preview iframe, ferramentas rápidas.
// ATENÇÃO: 522 linhas — candidato a divisão em v2.8.x (SitePreview + SiteCard).
"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bot,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  FolderOpen,
  Github,
  Globe2,
  LayoutPanelTop,
  Maximize2,
  Minimize2,
  Plus,
  RefreshCw,
  Rocket,
  Search,
  Star,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import type {
  SiteProject,
  SiteProjectChecklist,
  SiteProjectFinancialStatus,
  SiteProjectKind,
  SiteProjectStatus,
} from "@/types/lead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createId } from "@/lib/utils";

const categories = [
  "Pizzaria",
  "Clínica",
  "Churrascaria",
  "Barbearia",
  "Contabilidade",
  "Advocacia",
  "Restaurante",
  "Landing Page",
  "Institucional",
  "Delivery",
  "Outro",
];
const statuses: { value: SiteProjectStatus; label: string }[] = [
  { value: "ideia", label: "Ideia" },
  { value: "em_desenvolvimento", label: "Em desenvolvimento" },
  { value: "revisao", label: "Revisão" },
  { value: "publicado", label: "Publicado" },
  { value: "pausado", label: "Pausado" },
];

const financialStatuses: {
  value: SiteProjectFinancialStatus;
  label: string;
}[] = [
  { value: "sem_proposta", label: "Sem proposta" },
  { value: "proposta_enviada", label: "Proposta enviada" },
  { value: "aprovado", label: "Aprovado" },
  { value: "pago", label: "Pago" },
  { value: "entregue", label: "Entregue" },
];

const aiLinks = {
  chatgpt: "https://chatgpt.com/",
  claude: "https://claude.ai/",
  gemini: "https://gemini.google.com/",
};

const checklistLabels: { key: keyof SiteProjectChecklist; label: string }[] = [
  { key: "layout", label: "Layout revisado" },
  { key: "mobile", label: "Versão mobile conferida" },
  { key: "whatsapp", label: "WhatsApp funcionando" },
  { key: "footerLinks", label: "Links do rodapé funcionando" },
  { key: "privacyPolicy", label: "Política de privacidade" },
  { key: "termsOfUse", label: "Termos de uso" },
  { key: "domain", label: "Domínio configurado" },
  { key: "deploy", label: "Deploy conferido" },
  { key: "form", label: "Formulário testado" },
  { key: "seo", label: "SEO básico" },
  { key: "performance", label: "Performance ok" },
  { key: "review", label: "Cliente revisou" },
];

const emptyChecklist: SiteProjectChecklist = {
  layout: false,
  mobile: false,
  whatsapp: false,
  footerLinks: false,
  privacyPolicy: false,
  termsOfUse: false,
  domain: false,
  deploy: false,
  form: false,
  seo: false,
  performance: false,
  review: false,
};

const initialForm = {
  name: "",
  category: "Pizzaria",
  status: "em_desenvolvimento" as SiteProjectStatus,
  stack: "Next.js + Tailwind",
  client: "",
  projectValue: "",
  deadline: "",
  deliveryDate: "",
  financialStatus: "sem_proposta" as SiteProjectFinancialStatus,
  projectKind: "pessoal" as SiteProjectKind,
  startedAt: "",
  localUrl: "",
  productionUrl: "",
  folderPath: "",
  githubUrl: "",
  vercelUrl: "",
  prompt: "",
  notes: "",
};

type PreviewSource = "production" | "local";

export function SitesView({
  projects,
  onChange,
}: {
  projects: SiteProject[];
  onChange: (projects: SiteProject[]) => void;
}) {
  const [form, setForm] = useState(initialForm);
  const [selectedId, setSelectedId] = useState<string | undefined>(
    projects[0]?.id,
  );
  const [editingId, setEditingId] = useState<string | undefined>();
  const [categoryFilter, setCategoryFilter] = useState("todos");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [kindFilter, setKindFilter] = useState("todos");
  const [query, setQuery] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMinimized, setPreviewMinimized] = useState(false);
  const [previewSource, setPreviewSource] =
    useState<PreviewSource>("production");
  const [iframeKey, setIframeKey] = useState(0);
  const [copied, setCopied] = useState<string | undefined>();

  const selected = projects.find((project) => project.id === selectedId);
  const previewUrl =
    previewSource === "production"
      ? selected?.productionUrl || selected?.localUrl
      : selected?.localUrl || selected?.productionUrl;
  const isSelfPreview = Boolean(
    previewUrl &&
    typeof window !== "undefined" &&
    normalizeUrl(previewUrl) === normalizeUrl(window.location.origin),
  );

  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory =
        categoryFilter === "todos" || project.category === categoryFilter;
      const projectKind = getProjectKind(project);
      const matchesStatus =
        statusFilter === "todos" || project.status === statusFilter;
      const matchesKind =
        kindFilter === "todos" || projectKind === kindFilter;
      const searchable = [
        project.name,
        project.client,
        project.category,
        project.stack,
        project.productionUrl,
        project.localUrl,
        project.notes,
        project.prompt,
        project.financialStatus,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchesQuery =
        !normalizedQuery || searchable.includes(normalizedQuery);
      return matchesCategory && matchesStatus && matchesKind && matchesQuery;
    });
  }, [projects, categoryFilter, statusFilter, kindFilter, query]);

  const sortedProjects = useMemo(() => {
    return [...filteredProjects].sort(
      (a, b) =>
        Number(Boolean(b.favorite)) - Number(Boolean(a.favorite)) ||
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }, [filteredProjects]);

  function saveProject() {
    if (!form.name.trim()) return;
    const now = new Date().toISOString();
    const isClientProject = form.projectKind === "cliente";
    const cleanClient = isClientProject ? clean(form.client) : undefined;
    const cleanValue = isClientProject ? parseProjectValue(form.projectValue) : undefined;
    const cleanDeadline = isClientProject ? clean(form.deadline) : undefined;
    const cleanStartedAt = isClientProject ? clean(form.startedAt) : undefined;
    const cleanDeliveryDate = isClientProject ? clean(form.deliveryDate) : undefined;
    const cleanFinancial = isClientProject ? form.financialStatus : "sem_proposta";

    if (editingId) {
      onChange(
        projects.map((project) =>
          project.id === editingId
            ? {
                ...project,
                name: form.name.trim(),
                category: form.category,
                status: form.status,
                stack: form.stack.trim() || "Next.js",
                projectKind: form.projectKind,
                client: cleanClient,
                projectValue: cleanValue,
                deadline: cleanDeadline,
                startedAt: cleanStartedAt,
                deliveryDate: cleanDeliveryDate,
                financialStatus: cleanFinancial,
                localUrl: clean(form.localUrl),
                productionUrl: clean(form.productionUrl),
                folderPath: clean(form.folderPath),
                githubUrl: clean(form.githubUrl),
                vercelUrl: clean(form.vercelUrl),
                prompt: clean(form.prompt),
                notes: clean(form.notes),
                updatedAt: now,
              }
            : project,
        ),
      );
      setSelectedId(editingId);
      setEditingId(undefined);
      setForm(initialForm);
      return;
    }

    const project: SiteProject = {
      id: createId("site"),
      name: form.name.trim(),
      category: form.category,
      status: form.status,
      stack: form.stack.trim() || "Next.js",
      projectKind: form.projectKind,
      client: cleanClient,
      projectValue: cleanValue,
      deadline: cleanDeadline,
      startedAt: cleanStartedAt,
      deliveryDate: cleanDeliveryDate,
      financialStatus: cleanFinancial,
      localUrl: clean(form.localUrl),
      productionUrl: clean(form.productionUrl),
      folderPath: clean(form.folderPath),
      githubUrl: clean(form.githubUrl),
      vercelUrl: clean(form.vercelUrl),
      chatgptUrl: aiLinks.chatgpt,
      claudeUrl: aiLinks.claude,
      geminiUrl: aiLinks.gemini,
      prompt: clean(form.prompt),
      notes: clean(form.notes),
      favorite: false,
      checklist: emptyChecklist,
      createdAt: now,
      updatedAt: now,
    };
    onChange([project, ...projects]);
    setSelectedId(project.id);
    setPreviewOpen(true);
    setPreviewMinimized(false);
    setPreviewSource(project.productionUrl ? "production" : "local");
    setForm(initialForm);
  }

  function editProject(project: SiteProject) {
    setEditingId(project.id);
    setSelectedId(project.id);
    setForm({
      name: project.name,
      category: project.category,
      status: project.status,
      stack: project.stack,
      projectKind: getProjectKind(project),
      client: project.client ?? "",
      projectValue: project.projectValue ? String(project.projectValue) : "",
      deadline: project.deadline ?? "",
      startedAt: project.startedAt ?? "",
      deliveryDate: project.deliveryDate ?? "",
      financialStatus: project.financialStatus ?? "sem_proposta",
      localUrl: project.localUrl ?? "",
      productionUrl: project.productionUrl ?? "",
      folderPath: project.folderPath ?? "",
      githubUrl: project.githubUrl ?? "",
      vercelUrl: project.vercelUrl ?? "",
      prompt: project.prompt ?? "",
      notes: project.notes ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(undefined);
    setForm(initialForm);
  }

  function removeProject(id: string) {
    const project = projects.find((item) => item.id === id);
    if (!project) return;
    const confirmed = window.confirm(
      `Remover ${project.name} da central? O projeto não será apagado do seu computador, só desta lista.`,
    );
    if (!confirmed) return;
    onChange(projects.filter((item) => item.id !== id));
    if (selectedId === id) {
      setSelectedId(undefined);
      setPreviewOpen(false);
    }
  }

  function duplicateProject(project: SiteProject) {
    const now = new Date().toISOString();
    const clone: SiteProject = {
      ...project,
      id: createId("site"),
      name: `${project.name} cópia`,
      status: "ideia",
      favorite: false,
      createdAt: now,
      updatedAt: now,
    };
    onChange([clone, ...projects]);
    setSelectedId(clone.id);
  }

  function updateProject(id: string, patch: Partial<SiteProject>) {
    onChange(
      projects.map((project) =>
        project.id === id
          ? { ...project, ...patch, updatedAt: new Date().toISOString() }
          : project,
      ),
    );
  }

  function toggleChecklist(
    project: SiteProject,
    key: keyof SiteProjectChecklist,
  ) {
    const checklist = project.checklist ?? emptyChecklist;
    updateProject(project.id, {
      checklist: { ...checklist, [key]: !checklist[key] },
    });
  }

  async function copy(value: string | undefined, label: string) {
    if (!value) return;
    await navigator.clipboard.writeText(value).catch(() => undefined);
    setCopied(label);
    window.setTimeout(() => setCopied(undefined), 1500);
  }

  function openPreview(
    project: SiteProject,
    source: PreviewSource = project.productionUrl ? "production" : "local",
  ) {
    setSelectedId(project.id);
    setPreviewSource(source);
    setPreviewOpen(true);
    setPreviewMinimized(false);
    setIframeKey((key) => key + 1);
  }

  return (
    <div className="space-y-5">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong relative overflow-hidden rounded-3xl p-6"
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute left-10 top-0 h-px w-48 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        <p className="text-xs uppercase tracking-[.35em] text-white/60">
          Central da agência
        </p>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="max-w-4xl text-4xl font-extrabold tracking-tight text-white md:text-5xl">
              Sites reais, organizados como uma esteira de produção.
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-content-secondary">
              Cadastre seus projetos, visualize produção ou localhost, edite
              rapidamente e abra VSCode, GitHub, Vercel e ferramentas de IA sem
              perder tempo.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-[1.5rem] border border-primary/12 bg-white/[.04] p-3 text-center">
            <Metric label="Projetos" value={projects.length} />
            <Metric
              label="Publicados"
              value={projects.filter((p) => p.status === "publicado").length}
            />
            <Metric
              label="Pagos"
              value={
                projects.filter(
                  (p) =>
                    p.financialStatus === "pago" ||
                    p.financialStatus === "entregue",
                ).length
              }
            />
          </div>
        </div>
      </motion.section>

      <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
        <section className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {editingId ? (
                <Edit3 className="h-4 w-4 text-white" />
              ) : (
                <Plus className="h-4 w-4 text-white" />
              )}
              <h3 className="font-bold text-white">
                {editingId ? "Editar site" : "Adicionar site real"}
              </h3>
            </div>
            {editingId && (
              <button
                onClick={cancelEdit}
                className="rounded-full border border-primary/12 px-3 py-1 text-xs text-content-secondary hover:bg-white/10"
              >
                Cancelar
              </button>
            )}
          </div>
          <div className="mt-5 space-y-5">
            <div className="rounded-[1.6rem] border border-surface-bright bg-black/25 p-3">
              <p className="mb-3 text-2xs font-bold uppercase tracking-[.28em] text-content-muted">
                Tipo do projeto
              </p>
              <div className="grid grid-cols-2 gap-2">
                {([
                  ["pessoal", "Pessoal", "Projeto meu, portfólio ou teste"],
                  ["cliente", "Cliente", "Projeto com cliente e entrega"],
                ] as const).map(([value, label, description]) => {
                  const active = form.projectKind === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          projectKind: value,
                          client: value === "pessoal" ? "" : form.client,
                          projectValue:
                            value === "pessoal" ? "" : form.projectValue,
                          deadline: value === "pessoal" ? "" : form.deadline,
                          startedAt: value === "pessoal" ? "" : form.startedAt,
                          deliveryDate:
                            value === "pessoal" ? "" : form.deliveryDate,
                          financialStatus:
                            value === "pessoal"
                              ? "sem_proposta"
                              : form.financialStatus,
                        })
                      }
                      className={`rounded-2xl border px-3 py-3 text-left transition ${active ? "border-white bg-white text-black" : "border-surface-bright bg-surface-medium/35 text-content-secondary hover:border-primary/40"}`}
                    >
                      <span className="block text-sm font-extrabold">{label}</span>
                      <span className={`mt-1 block text-2xs ${active ? "text-black/55" : "text-content-muted"}`}>
                        {description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <FormSectionTitle
              title="Registro de Site"
              description="Identificação principal do projeto e do nicho visual."
            />
            {form.projectKind === "cliente" && (
              <Input
                placeholder="Nome do cliente. Ex: João Silva / Clínica Vitalis"
                value={form.client}
                onChange={(e) => setForm({ ...form, client: e.target.value })}
              />
            )}
            <Input
              placeholder="Nome do site/projeto. Ex: Fornella Pizzeria"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                className="rounded-2xl border border-surface-bright bg-black/50 px-4 py-3 text-sm text-white"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
              <select
                className="rounded-2xl border border-surface-bright bg-black/50 px-4 py-3 text-sm text-white"
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as SiteProjectStatus,
                  })
                }
              >
                {statuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            {form.projectKind === "cliente" && (
              <>
                <FormSectionTitle
                  title="Dados do Cliente"
                  description="Valor, prazo e datas para acompanhar a entrega."
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder="Valor do site. Ex: 997"
                    value={form.projectValue}
                    onChange={(e) =>
                      setForm({ ...form, projectValue: e.target.value })
                    }
                  />
                  <Input
                    placeholder="Prazo combinado. Ex: 7 dias"
                    value={form.deadline}
                    onChange={(e) =>
                      setForm({ ...form, deadline: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="text-2xs uppercase tracking-[.22em] text-content-muted">
                      Início
                    </span>
                    <Input
                      type="date"
                      value={form.startedAt}
                      onChange={(e) =>
                        setForm({ ...form, startedAt: e.target.value })
                      }
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-2xs uppercase tracking-[.22em] text-content-muted">
                      Entrega final
                    </span>
                    <Input
                      type="date"
                      value={form.deliveryDate}
                      onChange={(e) =>
                        setForm({ ...form, deliveryDate: e.target.value })
                      }
                    />
                  </label>
                </div>
                <select
                  className="w-full rounded-2xl border border-surface-bright bg-black/50 px-4 py-3 text-sm text-white"
                  value={form.financialStatus}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      financialStatus: e.target
                        .value as SiteProjectFinancialStatus,
                    })
                  }
                >
                  {financialStatuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </>
            )}

            <FormSectionTitle
              title="Informações de Site"
              description="Links, pasta local, deploy e observações técnicas."
            />
            <Input
              placeholder="Stack/tecnologia. Ex: Next.js + Tailwind"
              value={form.stack}
              onChange={(e) => setForm({ ...form, stack: e.target.value })}
            />
            <Input
              placeholder="URL local. Ex: http://localhost:3001"
              value={form.localUrl}
              onChange={(e) => setForm({ ...form, localUrl: e.target.value })}
            />
            {looksLikeCurrentApp(form.localUrl) && (
              <Warning>
                Essa URL parece ser o próprio H.A Studio. Para preview de outro
                projeto local, rode esse projeto em outra porta, como
                localhost:3001.
              </Warning>
            )}
            <Input
              placeholder="URL produção. Ex: https://fornella.vercel.app"
              value={form.productionUrl}
              onChange={(e) =>
                setForm({ ...form, productionUrl: e.target.value })
              }
            />
            <Input
              placeholder="Pasta local. Ex: C:\\projetos\\fornella"
              value={form.folderPath}
              onChange={(e) => setForm({ ...form, folderPath: e.target.value })}
            />
            <Input
              placeholder="GitHub URL do repositório"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            />
            <Input
              placeholder="Vercel URL do projeto"
              value={form.vercelUrl}
              onChange={(e) => setForm({ ...form, vercelUrl: e.target.value })}
            />
            <textarea
              className="min-h-24 w-full rounded-2xl border border-surface-bright bg-black/50 px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
              placeholder={
                form.projectKind === "cliente"
                  ? "O que o cliente pediu, referências, ajustes e checklist do projeto"
                  : "Prompt base, ideias, ajustes técnicos e checklist pessoal do projeto"
              }
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
            <Button className="w-full" onClick={saveProject}>
              {editingId ? (
                <Edit3 className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}{" "}
              {editingId ? "Salvar alterações" : "Salvar site na central"}
            </Button>
          </div>
        </section>

        <section className="space-y-5">
          <div className="glass-card rounded-3xl p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar projeto, stack, URL ou observação..."
                  className="h-12 w-full rounded-2xl border border-primary/12 bg-black/40 pl-11 pr-4 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  className="rounded-2xl border border-surface-bright bg-black/50 px-4 py-3 text-sm text-white"
                  value={kindFilter}
                  onChange={(e) => setKindFilter(e.target.value)}
                >
                  <option value="todos">Pessoal + clientes</option>
                  <option value="pessoal">Só pessoal</option>
                  <option value="cliente">Só clientes</option>
                </select>
                <select
                  className="rounded-2xl border border-surface-bright bg-black/50 px-4 py-3 text-sm text-white"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="todos">Todos os status</option>
                  {statuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {["todos", ...categories].map((category) => {
                const count =
                  category === "todos"
                    ? projects.length
                    : projects.filter(
                        (project) => project.category === category,
                      ).length;
                return (
                  <button
                    key={category}
                    onClick={() => setCategoryFilter(category)}
                    className={`rounded-full border px-4 py-2 text-xs transition ${categoryFilter === category ? "border-white bg-white text-black" : "border-surface-bright bg-surface-medium/45 text-content-secondary hover:border-primary/30"}`}
                  >
                    {category === "todos" ? "Todos" : category}{" "}
                    <span className="opacity-60">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {sortedProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  active={selectedId === project.id}
                  index={index}
                  onSelect={() => setSelectedId(project.id)}
                  onPreview={() => openPreview(project)}
                  onEdit={() => editProject(project)}
                  onDuplicate={() => duplicateProject(project)}
                  onRemove={() => removeProject(project.id)}
                  onFavorite={() =>
                    updateProject(project.id, { favorite: !project.favorite })
                  }
                />
              ))}
            </AnimatePresence>
          </div>

          {!projects.length && <EmptySites />}
          {projects.length > 0 && !sortedProjects.length && (
            <div className="empty-state rounded-3xl p-8 text-center">
              <Search className="mx-auto h-10 w-10 text-primary" />
              <h3 className="mt-4 text-xl font-bold text-white">
                Nenhum projeto nesse filtro
              </h3>
              <p className="mt-2 text-sm text-content-muted">
                Tente outro termo, categoria ou status.
              </p>
            </div>
          )}
        </section>
      </div>

      <AnimatePresence>
        {selected && previewOpen && (
          <motion.section
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={
              previewMinimized
                ? "glass-strong rounded-2xl p-4"
                : "relative ml-0 grid w-full max-w-[1900px] gap-5 xl:grid-cols-[minmax(0,1fr)_260px] xl:items-start"
            }
          >
            <div className="glass-strong flex min-h-[1040px] flex-col overflow-hidden rounded-2xl shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-bright bg-surface-medium px-4 py-3">
                <div>
                  <p className="text-xs uppercase tracking-[.25em] text-content-muted">
                    Preview
                  </p>
                  <h3 className="font-bold text-white">{selected.name}</h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Toggle
                    active={previewSource === "production"}
                    disabled={!selected.productionUrl}
                    onClick={() => {
                      setPreviewSource("production");
                      setIframeKey((key) => key + 1);
                    }}
                  >
                    Produção
                  </Toggle>
                  <Toggle
                    active={previewSource === "local"}
                    disabled={!selected.localUrl}
                    onClick={() => {
                      setPreviewSource("local");
                      setIframeKey((key) => key + 1);
                    }}
                  >
                    Local
                  </Toggle>
                  <IconButton
                    title="Recarregar preview"
                    onClick={() => setIframeKey((key) => key + 1)}
                    icon={RefreshCw}
                  />
                  <IconButton
                    title={
                      previewMinimized
                        ? "Expandir preview"
                        : "Minimizar preview"
                    }
                    onClick={() => setPreviewMinimized(!previewMinimized)}
                    icon={previewMinimized ? Maximize2 : Minimize2}
                  />
                  <IconButton
                    title="Fechar preview"
                    onClick={() => setPreviewOpen(false)}
                    icon={X}
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openExternal(previewUrl)}
                  >
                    <ExternalLink className="h-4 w-4" /> Abrir
                  </Button>
                </div>
              </div>

              {!previewMinimized && (
                <div className="h-[calc(100vh-40px)] min-h-[1040px] max-h-[1550px] w-full flex-1 overflow-hidden bg-white">
                  {previewUrl ? (
                    isSelfPreview ? (
                      <div className="flex h-full items-center justify-center p-8 text-center">
                        <div className="max-w-lg rounded-3xl border border-yellow-500/20 bg-yellow-500/10 p-6 text-yellow-100">
                          <LayoutPanelTop className="mx-auto h-10 w-10" />
                          <h3 className="mt-4 text-xl font-extrabold">
                            Essa URL abre o próprio H.A Studio
                          </h3>
                          <p className="mt-3 text-sm leading-6 text-yellow-100/80">
                            Use a URL de produção da Vercel ou rode o outro
                            projeto em uma porta diferente, como localhost:3001.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <iframe
                        key={`${selected.id}-${previewSource}-${iframeKey}`}
                        title={`Preview de ${selected.name}`}
                        src={previewUrl}
                        className="block h-full min-h-[1040px] w-full border-0 bg-white"
                      />
                    )
                  ) : (
                    <div className="flex h-full items-center justify-center p-8 text-center text-content-muted">
                      Adicione uma URL local ou de produção para visualizar o
                      site aqui.
                    </div>
                  )}
                </div>
              )}
            </div>

            {!previewMinimized && (
              <aside className="w-full space-y-4 xl:sticky xl:top-24 xl:w-[260px] xl:shrink-0 xl:self-start">
                <div className="glass-card rounded-2xl p-5">
                  <h3 className="text-lg font-extrabold text-white">
                    Ferramentas rápidas
                  </h3>
                  <div className="mt-4 grid gap-2">
                    <Action
                      icon={Eye}
                      label="Abrir preview local"
                      disabled={!selected.localUrl}
                      onClick={() => openExternal(selected.localUrl)}
                    />
                    <Action
                      icon={Rocket}
                      label="Abrir produção"
                      disabled={!selected.productionUrl}
                      onClick={() => openExternal(selected.productionUrl)}
                    />
                    <Action
                      icon={FolderOpen}
                      label="Abrir no VSCode"
                      disabled={!selected.folderPath}
                      onClick={() =>
                        openExternal(toVsCodeUrl(selected.folderPath))
                      }
                    />
                    <Action
                      icon={Github}
                      label="GitHub"
                      disabled={!selected.githubUrl}
                      onClick={() => openExternal(selected.githubUrl)}
                    />
                    <Action
                      icon={Rocket}
                      label="Vercel"
                      disabled={!selected.vercelUrl}
                      onClick={() => openExternal(selected.vercelUrl)}
                    />
                    <Action
                      icon={Bot}
                      label="ChatGPT"
                      onClick={() =>
                        openExternal(selected.chatgptUrl ?? aiLinks.chatgpt)
                      }
                    />
                    <Action
                      icon={Bot}
                      label="Claude"
                      onClick={() =>
                        openExternal(selected.claudeUrl ?? aiLinks.claude)
                      }
                    />
                    <Action
                      icon={Bot}
                      label="Gemini"
                      onClick={() =>
                        openExternal(selected.geminiUrl ?? aiLinks.gemini)
                      }
                    />
                    <Action
                      icon={Copy}
                      label={
                        copied === "pasta"
                          ? "Caminho copiado"
                          : "Copiar caminho da pasta"
                      }
                      disabled={!selected.folderPath}
                      onClick={() => copy(selected.folderPath, "pasta")}
                    />
                    <Action
                      icon={Bot}
                      label={
                        copied === "prompt"
                          ? "Prompt copiado"
                          : "Gerar prompt para melhorar este site"
                      }
                      onClick={() =>
                        copy(buildImproveSitePrompt(selected), "prompt")
                      }
                    />
                    <Action
                      icon={Copy}
                      label={
                        copied === "briefing"
                          ? "Briefing copiado"
                          : "Gerar briefing do projeto"
                      }
                      onClick={() =>
                        copy(buildProjectBriefing(selected), "briefing")
                      }
                    />
                    <Action
                      icon={Copy}
                      label={
                        copied === "checklist"
                          ? "Checklist copiado"
                          : "Copiar checklist de entrega"
                      }
                      onClick={() =>
                        copy(buildDeliveryChecklistText(selected), "checklist")
                      }
                    />
                    <Action
                      icon={Copy}
                      label={
                        copied === "resumo-cliente"
                          ? "Resumo copiado"
                          : "Copiar resumo para cliente"
                      }
                      onClick={() =>
                        copy(buildClientSummary(selected), "resumo-cliente")
                      }
                    />
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <h3 className="text-lg font-extrabold text-white">
                    Dados do projeto
                  </h3>
                  <div className="mt-4 space-y-2 text-sm text-content-secondary">
                    <InfoRow
                      label="Tipo"
                      value={getProjectKind(selected) === "cliente" ? "Cliente" : "Pessoal"}
                    />
                    {getProjectKind(selected) === "cliente" && (
                      <>
                        <InfoRow
                          label="Cliente"
                          value={selected.client || "Não informado"}
                        />
                        <InfoRow
                          label="Valor"
                          value={formatCurrency(selected.projectValue)}
                        />
                        <InfoRow
                          label="Prazo"
                          value={selected.deadline || "Não informado"}
                        />
                        <InfoRow
                          label="Início"
                          value={formatDate(selected.startedAt)}
                        />
                        <InfoRow
                          label="Entrega"
                          value={formatDate(selected.deliveryDate)}
                        />
                        <InfoRow
                          label="Financeiro"
                          value={financialStatusLabel(selected.financialStatus)}
                        />
                      </>
                    )}
                    <InfoRow label="Nicho" value={selected.category} />
                    <InfoRow label="Stack" value={selected.stack} />
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <h3 className="text-lg font-extrabold text-white">Checklist</h3>
                  <div className="mt-4 space-y-3 text-sm text-content-secondary">
                    {checklistLabels.map((item) => {
                      const checklist = selected.checklist ?? emptyChecklist;
                      return (
                        <label
                          key={item.key}
                          className="flex cursor-pointer items-center gap-3 rounded-2xl border border-surface-bright bg-surface-medium/35 p-3 transition hover:bg-white/[.06]"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(checklist[item.key])}
                            onChange={() => toggleChecklist(selected, item.key)}
                          />{" "}
                          {item.label}
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <h3 className="text-lg font-extrabold text-white">Notas</h3>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-content-secondary">
                    {selected.notes || "Sem notas ainda."}
                  </p>
                </div>
              </aside>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

type SiteTheme = {
  label: string;
  icon: string;
  accent: string;
  accentSoft: string;
  border: string;
  background: string;
  previewBackground: string;
  signature: string;
  motif: string;
  cardLine: string;
};

function getSiteTheme(project: SiteProject): SiteTheme {
  const text = `${project.category} ${project.name} ${project.notes ?? ""}`.toLowerCase();
  const has = (...terms: string[]) => terms.some((term) => text.includes(term));

  if (has("pizz", "fornella", "pizza", "delivery")) {
    return {
      label: "Pizzaria",
      icon: "🔥",
      accent: "#ef4444",
      accentSoft: "rgba(239,68,68,.16)",
      border: "rgba(239,68,68,.42)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(239,68,68,.22), transparent 34%), linear-gradient(135deg, rgba(34,10,10,.98), rgba(10,8,8,.98))",
      previewBackground:
        "radial-gradient(circle at 20% 0%, rgba(239,68,68,.24), transparent 35%), linear-gradient(135deg, rgba(255,255,255,.10), rgba(239,68,68,.05))",
      signature: "Vermelho • Forno • Pedido rápido",
      motif: "forno a lenha",
      cardLine: "Identidade quente, artesanal e focada em pedidos.",
    };
  }

  if (has("clín", "clinic", "saúde", "saude", "méd", "med", "vitalis", "dent")) {
    return {
      label: "Saúde",
      icon: "♡",
      accent: "#5eead4",
      accentSoft: "rgba(94,234,212,.14)",
      border: "rgba(94,234,212,.36)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(94,234,212,.18), transparent 34%), linear-gradient(135deg, rgba(10,29,28,.98), rgba(7,10,13,.98))",
      previewBackground:
        "radial-gradient(circle at 20% 0%, rgba(94,234,212,.20), transparent 35%), linear-gradient(135deg, rgba(255,255,255,.10), rgba(94,234,212,.04))",
      signature: "Teal • Saúde • Confiança",
      motif: "atendimento humanizado",
      cardLine: "Visual limpo para clínica, agenda e credibilidade.",
    };
  }

  if (has("barbear", "barber", "cabelo")) {
    return {
      label: "Barbearia",
      icon: "✂",
      accent: "#f59e0b",
      accentSoft: "rgba(245,158,11,.14)",
      border: "rgba(245,158,11,.36)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(245,158,11,.18), transparent 34%), linear-gradient(135deg, rgba(36,26,10,.98), rgba(8,8,8,.98))",
      previewBackground:
        "radial-gradient(circle at 20% 0%, rgba(245,158,11,.20), transparent 35%), linear-gradient(135deg, rgba(255,255,255,.10), rgba(245,158,11,.04))",
      signature: "Preto • Dourado • Presença",
      motif: "corte premium",
      cardLine: "Tema escuro com detalhe dourado para barbearia.",
    };
  }

  if (has("advoc", "juríd", "jurid", "direito")) {
    return {
      label: "Jurídico",
      icon: "§",
      accent: "#eab308",
      accentSoft: "rgba(234,179,8,.13)",
      border: "rgba(234,179,8,.34)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(234,179,8,.16), transparent 34%), linear-gradient(135deg, rgba(30,24,10,.98), rgba(8,8,8,.98))",
      previewBackground:
        "radial-gradient(circle at 20% 0%, rgba(234,179,8,.18), transparent 35%), linear-gradient(135deg, rgba(255,255,255,.10), rgba(234,179,8,.04))",
      signature: "Dourado • Autoridade • Seriedade",
      motif: "confiança jurídica",
      cardLine: "Card sóbrio para serviço de alto valor.",
    };
  }

  if (has("contab", "finance", "consult")) {
    return {
      label: "B2B",
      icon: "▣",
      accent: "#60a5fa",
      accentSoft: "rgba(96,165,250,.14)",
      border: "rgba(96,165,250,.35)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(96,165,250,.18), transparent 34%), linear-gradient(135deg, rgba(10,20,36,.98), rgba(8,8,12,.98))",
      previewBackground:
        "radial-gradient(circle at 20% 0%, rgba(96,165,250,.20), transparent 35%), linear-gradient(135deg, rgba(255,255,255,.10), rgba(96,165,250,.04))",
      signature: "Azul • Dados • Organização",
      motif: "operação B2B",
      cardLine: "Tema consultivo para empresas e gestão.",
    };
  }

  if (has("estética", "estetica", "beleza", "salão", "salao")) {
    return {
      label: "Beleza",
      icon: "✦",
      accent: "#f0abfc",
      accentSoft: "rgba(240,171,252,.14)",
      border: "rgba(240,171,252,.35)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(240,171,252,.18), transparent 34%), linear-gradient(135deg, rgba(34,18,38,.98), rgba(9,8,10,.98))",
      previewBackground:
        "radial-gradient(circle at 20% 0%, rgba(240,171,252,.20), transparent 35%), linear-gradient(135deg, rgba(255,255,255,.10), rgba(240,171,252,.04))",
      signature: "Rosa • Beleza • Conversão",
      motif: "agenda estética",
      cardLine: "Visual sofisticado para serviço visual e atendimento.",
    };
  }


  if (has("restaurante", "restaurant", "churrasc", "açougue", "acougue", "mercado")) {
    return {
      label: has("churrasc") ? "Churrascaria" : has("açougue", "acougue", "mercado") ? "Mercado" : "Restaurante",
      icon: has("churrasc") ? "♨" : has("açougue", "acougue", "mercado") ? "◈" : "🍽",
      accent: has("açougue", "acougue", "mercado") ? "#22c55e" : "#fb923c",
      accentSoft: has("açougue", "acougue", "mercado") ? "rgba(34,197,94,.14)" : "rgba(251,146,60,.14)",
      border: has("açougue", "acougue", "mercado") ? "rgba(34,197,94,.34)" : "rgba(251,146,60,.36)",
      background: has("açougue", "acougue", "mercado")
        ? "radial-gradient(circle at 18% 0%, rgba(34,197,94,.18), transparent 34%), linear-gradient(135deg, rgba(9,29,17,.98), rgba(8,8,8,.98))"
        : "radial-gradient(circle at 18% 0%, rgba(251,146,60,.18), transparent 34%), linear-gradient(135deg, rgba(34,18,8,.98), rgba(8,8,8,.98))",
      previewBackground: has("açougue", "acougue", "mercado")
        ? "radial-gradient(circle at 20% 0%, rgba(34,197,94,.20), transparent 35%), linear-gradient(135deg, rgba(255,255,255,.10), rgba(34,197,94,.04))"
        : "radial-gradient(circle at 20% 0%, rgba(251,146,60,.20), transparent 35%), linear-gradient(135deg, rgba(255,255,255,.10), rgba(251,146,60,.04))",
      signature: has("açougue", "acougue", "mercado") ? "Verde • Oferta • Bairro" : "Âmbar • Mesa • Delivery",
      motif: has("açougue", "acougue", "mercado") ? "compra local" : "experiência gastronômica",
      cardLine: has("açougue", "acougue", "mercado")
        ? "Card com energia comercial para mercado, açougue e ofertas."
        : "Tema quente para restaurante, churrascaria e experiência de mesa.",
    };
  }

  if (has("landing", "lp", "captura", "venda", "checkout")) {
    return {
      label: "Landing",
      icon: "↗",
      accent: "#8b5cf6",
      accentSoft: "rgba(139,92,246,.14)",
      border: "rgba(139,92,246,.36)",
      background:
        "radial-gradient(circle at 18% 0%, rgba(139,92,246,.18), transparent 34%), linear-gradient(135deg, rgba(26,16,43,.98), rgba(8,8,10,.98))",
      previewBackground:
        "radial-gradient(circle at 20% 0%, rgba(139,92,246,.20), transparent 35%), linear-gradient(135deg, rgba(255,255,255,.10), rgba(139,92,246,.04))",
      signature: "Roxo • CTA • Conversão",
      motif: "funil rápido",
      cardLine: "Tema focado em promessa, ação clara e conversão.",
    };
  }

  return {
    label: project.category || "Projeto",
    icon: "◆",
    accent: "#6366f1",
    accentSoft: "rgba(99,102,241,.14)",
    border: "rgba(99,102,241,.34)",
    background:
      "radial-gradient(circle at 18% 0%, rgba(99,102,241,.18), transparent 34%), linear-gradient(135deg, rgba(28,28,28,.98), rgba(8,8,8,.98))",
    previewBackground:
      "radial-gradient(circle at 20% 0%, rgba(99,102,241,.20), transparent 35%), linear-gradient(135deg, rgba(255,255,255,.10), rgba(99,102,241,.04))",
    signature: "Indigo • Premium • Operação",
    motif: "projeto digital",
    cardLine: "Tema neutro para projetos variados.",
  };
}

function ProjectCard({
  project,
  active,
  index,
  onSelect,
  onPreview,
  onEdit,
  onDuplicate,
  onRemove,
  onFavorite,
}: {
  project: SiteProject;
  active: boolean;
  index: number;
  onSelect: () => void;
  onPreview: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
  onFavorite: () => void;
}) {
  const checklist = project.checklist ?? emptyChecklist;
  const completed = Object.values(checklist).filter(Boolean).length;
  const progress = Math.round((completed / checklistLabels.length) * 100);
  const theme = getSiteTheme(project);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.98 }}
      transition={{
        delay: index * 0.03,
        type: "spring",
        stiffness: 180,
        damping: 18,
      }}
      whileHover={{ y: -5, scale: 1.015 }}
      className="group relative overflow-hidden rounded-[1.8rem] border p-5 text-left shadow-[0_24px_90px_rgba(0,0,0,.28)] transition"
      style={{
        background: theme.background,
        borderColor: active ? theme.accent : theme.border,
        boxShadow: active
          ? `0 24px 90px rgba(0,0,0,.35), 0 0 42px ${theme.accent}24`
          : `0 24px 90px rgba(0,0,0,.28), 0 0 30px ${theme.accent}10`,
      }}
    >
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-90 blur-3xl transition group-hover:opacity-100"
        style={{ backgroundColor: `${theme.accent}2e` }}
      />
      <div
        className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full opacity-60 blur-3xl"
        style={{ backgroundColor: `${theme.accent}16` }}
      />
      <div className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent" />
      <div
        className="pointer-events-none absolute -right-1 top-10 text-[7rem] font-extrabold leading-none opacity-[.055] blur-[.2px]"
        style={{ color: theme.accent }}
      >
        {theme.icon}
      </div>

      <div className="relative flex items-start justify-between gap-3">
        <button onClick={onSelect} className="min-w-0 flex-1 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-2xl border text-base font-extrabold shadow-[inset_0_0_18px_rgba(255,255,255,.06)]"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.accentSoft,
                color: theme.accent,
              }}
            >
              {theme.icon}
            </span>
            <p
              className="text-2xs font-extrabold uppercase tracking-[.32em]"
              style={{ color: theme.accent }}
            >
              {theme.label}
            </p>
            <span className="rounded-full border border-white/10 bg-white/[.055] px-2 py-1 text-2xs font-bold uppercase tracking-[.16em] text-content-secondary">
              {getProjectKind(project) === "cliente" ? "Cliente" : "Pessoal"}
            </span>
          </div>
          <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
            {project.name}
          </h3>
          <p className="mt-2 truncate text-xs text-content-secondary">
            {project.stack}
          </p>
          <p className="mt-3 max-w-[92%] text-xs leading-5 text-content-secondary/85">
            {theme.cardLine}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span
              className="rounded-full border px-3 py-1 text-2xs font-bold uppercase tracking-[.18em]"
              style={{ borderColor: theme.border, color: theme.accent, backgroundColor: theme.accentSoft }}
            >
              {theme.signature}
            </span>
            <span className="rounded-full border border-white/10 bg-black/25 px-3 py-1 text-2xs uppercase tracking-[.18em] text-content-secondary">
              {theme.motif}
            </span>
          </div>
          {getProjectKind(project) === "cliente" && project.client && (
            <p className="mt-3 truncate rounded-xl border border-white/10 bg-white/[.045] px-3 py-2 text-xs text-content-secondary">
              Cliente: <span className="text-white">{project.client}</span>
            </p>
          )}
        </button>
        <button
          onClick={onFavorite}
          className={`rounded-full border p-2 transition ${project.favorite ? "bg-white text-black" : "bg-black/30 text-content-secondary hover:text-white"}`}
          style={{
            borderColor: project.favorite ? "rgba(255,255,255,.85)" : theme.border,
          }}
          aria-label="Favoritar projeto"
        >
          <Star
            className="h-4 w-4"
            fill={project.favorite ? "currentColor" : "none"}
          />
        </button>
      </div>

      <button
        onClick={onPreview}
        className="relative mt-5 block h-32 w-full overflow-hidden rounded-[1.35rem] border text-left transition group-hover:scale-[1.01]"
        style={{ borderColor: theme.border, background: theme.previewBackground }}
      >
        <div className="absolute inset-0 opacity-45" style={{ background: `linear-gradient(120deg, transparent, ${theme.accent}2a, transparent)` }} />
        <div className="absolute left-0 top-0 h-full w-1" style={{ backgroundColor: theme.accent }} />
        <div className="relative flex h-full flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-2xs uppercase tracking-[.28em] text-content-secondary">
                Preview
              </p>
              <p className="mt-2 text-sm font-semibold text-white">
                {project.productionUrl
                  ? "Produção conectada"
                  : project.localUrl
                    ? "Local conectado"
                    : "Sem URL"}
              </p>
            </div>
            <Eye className="h-6 w-6 text-white/60 transition group-hover:scale-110 group-hover:text-white" />
          </div>
          <div className="flex items-center justify-between gap-3 text-2xs uppercase tracking-[.18em] text-content-secondary">
            <span>{project.productionUrl ? "deploy ativo" : project.localUrl ? "localhost" : "aguardando link"}</span>
            <span style={{ color: theme.accent }}>{project.category}</span>
          </div>
        </div>
      </button>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <span
            className="rounded-full border px-3 py-1 text-2xs text-white"
            style={{ borderColor: theme.border, backgroundColor: theme.accentSoft }}
          >
            {statusLabel(project.status)}
          </span>
          {getProjectKind(project) === "cliente" ? (
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-2xs text-emerald-200">
              {financialStatusLabel(project.financialStatus)}
            </span>
          ) : (
            <span className="rounded-full border border-white/10 bg-white/[.045] px-3 py-1 text-2xs text-content-secondary">
              Projeto pessoal
            </span>
          )}
        </div>
        <span className="text-xs text-content-secondary">Checklist {progress}%</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${progress}%`, backgroundColor: theme.accent }}
        />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 text-2xs">
        <QuickAction label="Preview" icon={Eye} onClick={onPreview} />
        <QuickAction label="Editar" icon={Edit3} onClick={onEdit} />
        <QuickAction label="Duplicar" icon={Copy} onClick={onDuplicate} />
        <QuickAction
          label="Excluir"
          icon={Trash2}
          onClick={onRemove}
          destructive
        />
      </div>
    </motion.article>
  );
}


function getProjectKind(project: SiteProject): SiteProjectKind {
  return project.projectKind ?? (project.client ? "cliente" : "pessoal");
}

function FormSectionTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="pt-2">
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-surface-bright to-transparent" />
        <p className="text-2xs font-extrabold uppercase tracking-[.28em] text-white">
          {title}
        </p>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-surface-bright to-transparent" />
      </div>
      <p className="mt-2 text-center text-2xs leading-5 text-content-muted">
        {description}
      </p>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-primary/10 bg-white/[.035] px-3 py-2">
      <span className="text-xs text-content-muted">{label}</span>
      <span className="text-right text-xs font-semibold text-white">
        {value}
      </span>
    </div>
  );
}

function buildImproveSitePrompt(project: SiteProject) {
  return `Você é um especialista em design, copy e conversão para sites comerciais.\n\nAnalise e melhore este projeto sem mudar a proposta principal.\n\nProjeto: ${project.name}\nCliente: ${project.client || "não informado"}\nCategoria/nicho: ${project.category}\nStack: ${project.stack}\nURL produção: ${project.productionUrl || "não informado"}\nURL local: ${project.localUrl || "não informado"}\nStatus: ${statusLabel(project.status)}\nFinanceiro: ${financialStatusLabel(project.financialStatus)}\nValor do projeto: ${formatCurrency(project.projectValue)}\nPrazo: ${project.deadline || "não informado"}\nEntrega: ${formatDate(project.deliveryDate)}\n\nObjetivo: deixar o site mais profissional, responsivo, rápido e com CTA claro para WhatsApp.\n\nConfira especialmente:\n- primeira dobra e promessa principal;\n- hierarquia visual;\n- mobile;\n- botões de WhatsApp;\n- rodapé, políticas e termos;\n- formulário;\n- performance e deploy;\n- clareza para o cliente final.\n\nNotas do projeto:\n${project.notes || "Sem notas."}`;
}

function buildProjectBriefing(project: SiteProject) {
  return `BRIEFING DO PROJETO\n\nProjeto: ${project.name}\nCliente: ${project.client || "Não informado"}\nNicho: ${project.category}\nStatus do projeto: ${statusLabel(project.status)}\nStatus financeiro: ${financialStatusLabel(project.financialStatus)}\nValor: ${formatCurrency(project.projectValue)}\nPrazo: ${project.deadline || "Não informado"}\nData de entrega: ${formatDate(project.deliveryDate)}\nStack: ${project.stack}\nURL local: ${project.localUrl || "Não informada"}\nURL produção: ${project.productionUrl || "Não informada"}\nGitHub: ${project.githubUrl || "Não informado"}\nVercel: ${project.vercelUrl || "Não informado"}\n\nObjetivo do site:\nCriar uma presença digital profissional, responsiva e focada em conversão para WhatsApp/contato.\n\nObservações:\n${project.notes || "Sem observações."}`;
}

function buildDeliveryChecklistText(project: SiteProject) {
  return `CHECKLIST DE ENTREGA — ${project.name}\n\n${checklistLabels.map((item) => `☐ ${item.label}`).join("\n")}\n\nURLs:\n- Produção: ${project.productionUrl || "Não informada"}\n- Vercel: ${project.vercelUrl || "Não informada"}\n\nObservações finais:\n${project.notes || "Sem observações."}`;
}

function buildClientSummary(project: SiteProject) {
  return `Olá${project.client ? `, ${project.client}` : ""}! Segue o resumo do projeto ${project.name}:\n\n- Status: ${statusLabel(project.status)}\n- Status financeiro: ${financialStatusLabel(project.financialStatus)}\n- Prazo combinado: ${project.deadline || "a confirmar"}\n- Data de entrega: ${formatDate(project.deliveryDate)}\n- Valor do projeto: ${formatCurrency(project.projectValue)}\n- Link de produção: ${project.productionUrl || "será enviado assim que publicado"}\n\nAntes da entrega final, vamos conferir mobile, WhatsApp, links, políticas, domínio, deploy e formulário para garantir que tudo esteja funcionando.`;
}

function QuickAction({
  label,
  icon: Icon,
  onClick,
  destructive,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 transition ${destructive ? "border-red-500/20 bg-red-500/10 text-red-200 hover:bg-red-500/15" : "border-surface-bright bg-surface-medium/45 text-content-secondary hover:border-primary/30 hover:bg-primary/10"}`}
    >
      <Icon className="h-3.5 w-3.5" /> {label}
    </button>
  );
}

function Action({
  icon: Icon,
  label,
  onClick,
  disabled,
  destructive,
}: {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  destructive?: boolean;
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${destructive ? "border-red-500/20 bg-red-500/10 text-red-200 hover:bg-red-500/15" : "border-surface-bright bg-surface-medium/45 text-zinc-200 hover:border-primary/30 hover:bg-primary/10"}`}
    >
      <Icon className="h-4 w-4" /> {label}
    </button>
  );
}

function Toggle({
  active,
  disabled,
  children,
  onClick,
}: {
  active: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`rounded-full border px-3 py-2 text-xs transition disabled:cursor-not-allowed disabled:opacity-40 ${active ? "border-white bg-white text-black" : "border-surface-bright bg-surface-medium/45 text-content-secondary hover:border-primary/30"}`}
    >
      {children}
    </button>
  );
}

function IconButton({
  icon: Icon,
  title,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  onClick: () => void;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="rounded-full border border-surface-bright bg-surface-medium/45 p-2 text-content-secondary transition hover:border-white/25 hover:bg-white/10 hover:text-white"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

function Warning({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-3 text-xs leading-5 text-yellow-100">
      {children}
    </div>
  );
}

function EmptySites() {
  return (
    <div className="empty-state rounded-3xl p-8 text-center">
      <Globe2 className="mx-auto h-10 w-10 text-primary" />
      <h3 className="mt-4 text-xl font-bold text-white">
        Nenhum site cadastrado ainda
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-content-muted">
        Cadastre seus sites reais para usar essa central como painel de produção
        e abrir previews grandes sem mexer no layout do iframe.
      </p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-2xl font-extrabold text-white">{value}</p>
      <p className="mt-1 text-2xs uppercase tracking-[.2em] text-content-muted">
        {label}
      </p>
    </div>
  );
}

function statusLabel(status: SiteProjectStatus) {
  return statuses.find((item) => item.value === status)?.label ?? status;
}

function financialStatusLabel(status?: SiteProjectFinancialStatus) {
  return (
    financialStatuses.find((item) => item.value === (status ?? "sem_proposta"))
      ?.label ?? "Sem proposta"
  );
}

function parseProjectValue(value: string) {
  const numeric = Number(value.replace(/[^0-9.,]/g, "").replace(/,/g, "."));
  return Number.isFinite(numeric) && numeric > 0 ? numeric : undefined;
}

function formatCurrency(value?: number) {
  if (!value) return "Não informado";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatDate(value?: string) {
  if (!value) return "Não informada";
  const [year, month, day] = value.slice(0, 10).split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

function clean(value: string) {
  const cleanValue = value.trim();
  return cleanValue.length ? cleanValue : undefined;
}

function normalizeUrl(value?: string) {
  if (!value) return "";
  return value.replace(/\/$/, "").toLowerCase();
}

function looksLikeCurrentApp(url: string) {
  if (typeof window === "undefined" || !url.trim()) return false;
  return normalizeUrl(url) === normalizeUrl(window.location.origin);
}

function openExternal(url?: string) {
  if (!url) return;
  window.open(url, "_blank", "noopener,noreferrer");
}

function toVsCodeUrl(path?: string) {
  if (!path) return undefined;
  const normalized = path.replace(/\\/g, "/");
  return `vscode://file/${encodeURI(normalized)}`;
}
