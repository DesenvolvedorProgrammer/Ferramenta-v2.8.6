import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import type { EnrichedLead } from "@/types/lead";
import { deleteAllLeads, listLeads, upsertLead, upsertLeads } from "@/lib/db/leads";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Não autenticado." }, { status: 401 });
    }

    const leads = await listLeads();
    return NextResponse.json({ success: true, leads });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro ao listar leads.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json()) as { leads?: EnrichedLead[] };
    const leads = await upsertLeads(body.leads ?? []);
    return NextResponse.json({ success: true, leads });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro ao salvar leads.",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json()) as { lead?: EnrichedLead };
    if (!body.lead) {
      return NextResponse.json({ success: false, message: "Lead inválido." }, { status: 400 });
    }

    const lead = await upsertLead(body.lead);
    return NextResponse.json({ success: true, lead });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro ao atualizar lead.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Não autenticado." }, { status: 401 });
    }

    await deleteAllLeads();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro ao limpar leads.",
      },
      { status: 500 },
    );
  }
}
