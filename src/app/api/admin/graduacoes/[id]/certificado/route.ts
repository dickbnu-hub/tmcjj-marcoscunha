import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const { id } = await params;

  const grad = await prisma.graduacao.findUnique({
    where: { id: parseInt(id) },
    include: {
      professor: {
        include: {
          parceiro: {
            select: { id: true, nome: true, faixa: true, grau: true, assinatura: true },
          },
        },
      },
    },
  });

  if (!grad) return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  return NextResponse.json(grad);
}
