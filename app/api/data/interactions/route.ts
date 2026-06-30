import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import type { LeadInteraction } from "@/types/lead";
import {
  createInteraction,
  listInteractions,
  upsertInteractions,
  deleteAllInteractions,
} from "@/lib/db/interactions";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Não autenticado." }, { status: 401 });
    }

    const interactions = await listInteractions();
    return NextResponse.json({ success: true, interactions });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro ao listar interações.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json()) as { interaction?: LeadInteraction };
    if (!body.interaction) {
      return NextResponse.json(
        { success: false, message: "Interação inválida." },
        { status: 400 },
      );
    }

    const interaction = await createInteraction(body.interaction);
    return NextResponse.json({ success: true, interaction });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro ao criar interação.",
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

    const body = (await request.json()) as { interactions?: LeadInteraction[] };
    const interactions = await upsertInteractions(body.interactions ?? []);
    return NextResponse.json({ success: true, interactions });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro ao salvar interações.",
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

    await deleteAllInteractions();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro ao limpar interações.",
      },
      { status: 500 },
    );
  }
}
