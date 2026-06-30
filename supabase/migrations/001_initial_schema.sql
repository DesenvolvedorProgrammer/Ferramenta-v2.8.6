-- H.A Studio Lead Machine v2.8.5 — schema inicial
-- Espelha os tipos TypeScript em types/lead.ts com isolamento por workspace (tenant).

create extension if not exists "pgcrypto";

-- ─── Workspace (tenant) ────────────────────────────────────────────────────

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null unique,
  name text not null default 'Meu workspace',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index workspaces_clerk_user_id_idx on public.workspaces (clerk_user_id);

-- Retorna o workspace_id do JWT do Clerk (claim "sub").
create or replace function public.current_workspace_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id
  from public.workspaces
  where clerk_user_id = coalesce(auth.jwt() ->> 'sub', '')
  limit 1;
$$;

-- ─── Leads (EnrichedLead) ──────────────────────────────────────────────────

create table public.leads (
  id text not null,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  category text,
  phone text,
  normalized_phone text,
  whatsapp_quality text not null default 'ausente',
  address text,
  city text,
  rating numeric(3, 2),
  reviews_count integer,
  website text,
  instagram_url text,
  maps_url text,
  source text not null default 'manual',
  collection_status text not null default 'completed',
  collection_message text,
  instagram jsonb not null default '{}'::jsonb,
  website_audit jsonb not null default '{}'::jsonb,
  analysis jsonb not null default '{}'::jsonb,
  commercial_status text not null default 'novo',
  next_action text not null default 'sem_acao',
  tags text[] not null default '{}',
  confidence_score numeric(5, 2) not null default 0,
  temperature text,
  enrichment_state text,
  last_contact_at timestamptz,
  next_follow_up_at timestamptz,
  proposal_value numeric(12, 2),
  is_duplicate boolean not null default false,
  duplicate_reason text,
  evidence jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  primary key (id, workspace_id)
);

create index leads_workspace_id_idx on public.leads (workspace_id);
create index leads_commercial_status_idx on public.leads (workspace_id, commercial_status);
create index leads_city_idx on public.leads (workspace_id, city);

-- ─── Histórico de buscas ───────────────────────────────────────────────────

create table public.search_history (
  id text not null,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  niche text not null,
  city text not null,
  total integer not null default 0,
  without_site integer not null default 0,
  valid_whatsapp integer not null default 0,
  high_opportunity integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (id, workspace_id)
);

create index search_history_workspace_id_idx on public.search_history (workspace_id);

-- ─── Campanhas ─────────────────────────────────────────────────────────────

create table public.campaigns (
  id text not null,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  objective text not null default '',
  offer text not null default '',
  lead_ids text[] not null default '{}',
  status text not null default 'rascunho',
  created_at timestamptz not null default now(),
  primary key (id, workspace_id)
);

create index campaigns_workspace_id_idx on public.campaigns (workspace_id);

-- ─── Configurações comerciais (OfferSettings) ────────────────────────────

create table public.offer_settings (
  workspace_id uuid primary key references public.workspaces (id) on delete cascade,
  services text[] not null default '{}',
  base_prices jsonb not null default '{"website":0,"landingPage":0,"monthly":0}'::jsonb,
  default_tone text not null default 'consultiva',
  updated_at timestamptz not null default now()
);

-- ─── Vendas ────────────────────────────────────────────────────────────────

create table public.sales_entries (
  id text not null,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  date date not null,
  website_sales integer not null default 0,
  net_revenue numeric(12, 2) not null default 0,
  note text,
  primary key (id, workspace_id)
);

create index sales_entries_workspace_id_idx on public.sales_entries (workspace_id);

-- ─── Projetos de site (SiteProject) ────────────────────────────────────────

create table public.site_projects (
  id text not null,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  category text not null default '',
  status text not null default 'ideia',
  stack text not null default '',
  project_kind text,
  client text,
  project_value numeric(12, 2),
  deadline date,
  started_at date,
  delivery_date date,
  financial_status text,
  local_url text,
  production_url text,
  folder_path text,
  github_url text,
  vercel_url text,
  chatgpt_url text,
  claude_url text,
  gemini_url text,
  prompt text,
  notes text,
  favorite boolean not null default false,
  checklist jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (id, workspace_id)
);

create index site_projects_workspace_id_idx on public.site_projects (workspace_id);

-- ─── Interações com leads ──────────────────────────────────────────────────

create table public.lead_interactions (
  id text not null,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  lead_id text not null,
  type text not null,
  title text not null,
  note text not null default '',
  created_at timestamptz not null default now(),
  primary key (id, workspace_id)
);

create index lead_interactions_workspace_lead_idx on public.lead_interactions (workspace_id, lead_id);

-- ─── Follow-ups ────────────────────────────────────────────────────────────

create table public.follow_up_tasks (
  id text not null,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  lead_id text not null,
  title text not null,
  due_date date not null,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (id, workspace_id)
);

create index follow_up_tasks_workspace_lead_idx on public.follow_up_tasks (workspace_id, lead_id);

-- ─── Buscas salvas ─────────────────────────────────────────────────────────

create table public.saved_searches (
  id text not null,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  niche text not null,
  state text not null default '',
  city text not null,
  search_limit integer not null default 10,
  depth text not null default 'equilibrado',
  created_at timestamptz not null default now(),
  primary key (id, workspace_id)
);

create index saved_searches_workspace_id_idx on public.saved_searches (workspace_id);

-- ─── Propostas (ProposalDraft) ─────────────────────────────────────────────

create table public.proposal_drafts (
  id text not null,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  lead_id text not null,
  title text not null,
  offer text not null default '',
  price numeric(12, 2) not null default 0,
  deadline date not null,
  message_short text not null default '',
  message_long text not null default '',
  status text not null default 'rascunho',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (id, workspace_id)
);

create index proposal_drafts_workspace_lead_idx on public.proposal_drafts (workspace_id, lead_id);

-- ─── Anotações do workspace ────────────────────────────────────────────────

create table public.workspace_notes (
  id text not null,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  kind text not null default 'general',
  name text not null,
  note text not null default '',
  niche text not null default '',
  status text not null default 'pendente',
  date date,
  client_name text,
  project_name text,
  contact text,
  client_request text,
  references text,
  deadline date,
  value numeric(12, 2),
  lead_name text,
  city text,
  phone text,
  opportunity text,
  next_step text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (id, workspace_id)
);

create index workspace_notes_workspace_id_idx on public.workspace_notes (workspace_id);

-- ─── Ferramentas do workspace ──────────────────────────────────────────────

create table public.workspace_tools (
  id text not null,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  kind text not null default 'web',
  name text not null,
  url text not null,
  description text not null default '',
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (id, workspace_id)
);

create index workspace_tools_workspace_id_idx on public.workspace_tools (workspace_id);

-- ─── Row Level Security ────────────────────────────────────────────────────

alter table public.workspaces enable row level security;
alter table public.leads enable row level security;
alter table public.search_history enable row level security;
alter table public.campaigns enable row level security;
alter table public.offer_settings enable row level security;
alter table public.sales_entries enable row level security;
alter table public.site_projects enable row level security;
alter table public.lead_interactions enable row level security;
alter table public.follow_up_tasks enable row level security;
alter table public.saved_searches enable row level security;
alter table public.proposal_drafts enable row level security;
alter table public.workspace_notes enable row level security;
alter table public.workspace_tools enable row level security;

-- Workspaces: usuário só enxerga o próprio tenant.
create policy "workspaces_select_own"
  on public.workspaces for select
  using (clerk_user_id = auth.jwt() ->> 'sub');

create policy "workspaces_insert_own"
  on public.workspaces for insert
  with check (clerk_user_id = auth.jwt() ->> 'sub');

create policy "workspaces_update_own"
  on public.workspaces for update
  using (clerk_user_id = auth.jwt() ->> 'sub')
  with check (clerk_user_id = auth.jwt() ->> 'sub');

-- Política genérica para tabelas com workspace_id.
create policy "tenant_select" on public.leads for select using (workspace_id = public.current_workspace_id());
create policy "tenant_insert" on public.leads for insert with check (workspace_id = public.current_workspace_id());
create policy "tenant_update" on public.leads for update using (workspace_id = public.current_workspace_id()) with check (workspace_id = public.current_workspace_id());
create policy "tenant_delete" on public.leads for delete using (workspace_id = public.current_workspace_id());

create policy "tenant_select" on public.search_history for select using (workspace_id = public.current_workspace_id());
create policy "tenant_insert" on public.search_history for insert with check (workspace_id = public.current_workspace_id());
create policy "tenant_update" on public.search_history for update using (workspace_id = public.current_workspace_id()) with check (workspace_id = public.current_workspace_id());
create policy "tenant_delete" on public.search_history for delete using (workspace_id = public.current_workspace_id());

create policy "tenant_select" on public.campaigns for select using (workspace_id = public.current_workspace_id());
create policy "tenant_insert" on public.campaigns for insert with check (workspace_id = public.current_workspace_id());
create policy "tenant_update" on public.campaigns for update using (workspace_id = public.current_workspace_id()) with check (workspace_id = public.current_workspace_id());
create policy "tenant_delete" on public.campaigns for delete using (workspace_id = public.current_workspace_id());

create policy "tenant_select" on public.offer_settings for select using (workspace_id = public.current_workspace_id());
create policy "tenant_insert" on public.offer_settings for insert with check (workspace_id = public.current_workspace_id());
create policy "tenant_update" on public.offer_settings for update using (workspace_id = public.current_workspace_id()) with check (workspace_id = public.current_workspace_id());
create policy "tenant_delete" on public.offer_settings for delete using (workspace_id = public.current_workspace_id());

create policy "tenant_select" on public.sales_entries for select using (workspace_id = public.current_workspace_id());
create policy "tenant_insert" on public.sales_entries for insert with check (workspace_id = public.current_workspace_id());
create policy "tenant_update" on public.sales_entries for update using (workspace_id = public.current_workspace_id()) with check (workspace_id = public.current_workspace_id());
create policy "tenant_delete" on public.sales_entries for delete using (workspace_id = public.current_workspace_id());

create policy "tenant_select" on public.site_projects for select using (workspace_id = public.current_workspace_id());
create policy "tenant_insert" on public.site_projects for insert with check (workspace_id = public.current_workspace_id());
create policy "tenant_update" on public.site_projects for update using (workspace_id = public.current_workspace_id()) with check (workspace_id = public.current_workspace_id());
create policy "tenant_delete" on public.site_projects for delete using (workspace_id = public.current_workspace_id());

create policy "tenant_select" on public.lead_interactions for select using (workspace_id = public.current_workspace_id());
create policy "tenant_insert" on public.lead_interactions for insert with check (workspace_id = public.current_workspace_id());
create policy "tenant_update" on public.lead_interactions for update using (workspace_id = public.current_workspace_id()) with check (workspace_id = public.current_workspace_id());
create policy "tenant_delete" on public.lead_interactions for delete using (workspace_id = public.current_workspace_id());

create policy "tenant_select" on public.follow_up_tasks for select using (workspace_id = public.current_workspace_id());
create policy "tenant_insert" on public.follow_up_tasks for insert with check (workspace_id = public.current_workspace_id());
create policy "tenant_update" on public.follow_up_tasks for update using (workspace_id = public.current_workspace_id()) with check (workspace_id = public.current_workspace_id());
create policy "tenant_delete" on public.follow_up_tasks for delete using (workspace_id = public.current_workspace_id());

create policy "tenant_select" on public.saved_searches for select using (workspace_id = public.current_workspace_id());
create policy "tenant_insert" on public.saved_searches for insert with check (workspace_id = public.current_workspace_id());
create policy "tenant_update" on public.saved_searches for update using (workspace_id = public.current_workspace_id()) with check (workspace_id = public.current_workspace_id());
create policy "tenant_delete" on public.saved_searches for delete using (workspace_id = public.current_workspace_id());

create policy "tenant_select" on public.proposal_drafts for select using (workspace_id = public.current_workspace_id());
create policy "tenant_insert" on public.proposal_drafts for insert with check (workspace_id = public.current_workspace_id());
create policy "tenant_update" on public.proposal_drafts for update using (workspace_id = public.current_workspace_id()) with check (workspace_id = public.current_workspace_id());
create policy "tenant_delete" on public.proposal_drafts for delete using (workspace_id = public.current_workspace_id());

create policy "tenant_select" on public.workspace_notes for select using (workspace_id = public.current_workspace_id());
create policy "tenant_insert" on public.workspace_notes for insert with check (workspace_id = public.current_workspace_id());
create policy "tenant_update" on public.workspace_notes for update using (workspace_id = public.current_workspace_id()) with check (workspace_id = public.current_workspace_id());
create policy "tenant_delete" on public.workspace_notes for delete using (workspace_id = public.current_workspace_id());

create policy "tenant_select" on public.workspace_tools for select using (workspace_id = public.current_workspace_id());
create policy "tenant_insert" on public.workspace_tools for insert with check (workspace_id = public.current_workspace_id());
create policy "tenant_update" on public.workspace_tools for update using (workspace_id = public.current_workspace_id()) with check (workspace_id = public.current_workspace_id());
create policy "tenant_delete" on public.workspace_tools for delete using (workspace_id = public.current_workspace_id());
