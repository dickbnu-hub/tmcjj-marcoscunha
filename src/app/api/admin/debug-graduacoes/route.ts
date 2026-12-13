import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const todas = await prisma.graduacao.findMany({
    select: { id: true, nomeAluno: true, status: true, publicada: true },
    orderBy: { id: "asc" },
  });

  return NextResponse.json(todas);
}
