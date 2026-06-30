import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import type { EnrichedLead, LeadInteraction, ProposalDraft } from "@/types/lead";
import { upsertLeads } from "@/lib/db/leads";
import { upsertInteractions } from "@/lib/db/interactions";
import { upsertProposals } from "@/lib/db/proposals";
import { getClerkTenantKey, getOrCreateWorkspaceId } from "@/lib/workspace";
import { listInteractions, listLeads, listProposals } from "@/lib/db";

/** Migração única: envia dados do localStorage para o Supabase do tenant logado. */
export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json()) as {
      leads?: EnrichedLead[];
      interactions?: LeadInteraction[];
      proposals?: ProposalDraft[];
    };

    await getOrCreateWorkspaceId();

    if (body.leads?.length) await upsertLeads(body.leads);
    if (body.interactions?.length) await upsertInteractions(body.interactions);
    if (body.proposals?.length) await upsertProposals(body.proposals);

    const workspaceId = await getOrCreateWorkspaceId();
    const tenantKey = await getClerkTenantKey();
    const [leads, interactions, proposals] = await Promise.all([
      listLeads(),
      listInteractions(),
      listProposals(),
    ]);

    return NextResponse.json({
      success: true,
      workspaceId,
      tenantKey,
      leads,
      interactions,
      proposals,
      message: "Dados locais migrados para o Supabase.",
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro na migração local.",
      },
      { status: 500 },
    );
  }
}
