import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import type { ProposalDraft } from "@/types/lead";
import { listProposals, upsertProposal, upsertProposals, deleteAllProposals } from "@/lib/db/proposals";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Não autenticado." }, { status: 401 });
    }

    const proposals = await listProposals();
    return NextResponse.json({ success: true, proposals });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro ao listar propostas.",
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

    const body = (await request.json()) as {
      proposal?: ProposalDraft;
      proposals?: ProposalDraft[];
    };

    if (body.proposal) {
      const proposal = await upsertProposal(body.proposal);
      return NextResponse.json({ success: true, proposal });
    }

    const proposals = await upsertProposals(body.proposals ?? []);
    return NextResponse.json({ success: true, proposals });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro ao salvar proposta.",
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

    await deleteAllProposals();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro ao limpar propostas.",
      },
      { status: 500 },
    );
  }
}
