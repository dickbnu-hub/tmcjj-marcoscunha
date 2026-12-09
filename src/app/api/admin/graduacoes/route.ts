import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const graduacoes = await prisma.graduacao.findMany({
    include: { professor: { select: { id: true, nome: true } } },
    orderBy: [{ status: "asc" }, { nomeAluno: "asc" }],
  });

  return NextResponse.json(graduacoes);
}
