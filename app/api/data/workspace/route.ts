import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import {
  listInteractions,
  listLeads,
  listProposals,
} from "@/lib/db";
import { getClerkTenantKey, getOrCreateWorkspaceId } from "@/lib/workspace";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Não autenticado." }, { status: 401 });
    }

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
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro ao carregar workspace.",
      },
      { status: 500 },
    );
  }
}
