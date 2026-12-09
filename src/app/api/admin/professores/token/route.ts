import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { randomBytes } from "crypto";

// POST — gera token para todos os professores sem token
export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session.isAdmin) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const semToken = await prisma.professor.findMany({ where: { token: null } });

  for (const prof of semToken) {
    const token = randomBytes(6).toString("hex"); // ex: "a3f9c2b1"
    await prisma.professor.update({ where: { id: prof.id }, data: { token } });
  }

  const todos = await prisma.professor.findMany({
    select: { id: true, nome: true, faixa: true, grau: true, token: true },
    orderBy: { nome: "asc" },
  });

  return NextResponse.json(todos);
}

// GET — lista professores com seus tokens
export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session.isAdmin) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const todos = await prisma.professor.findMany({
    select: { id: true, nome: true, faixa: true, grau: true, token: true },
    orderBy: { nome: "asc" },
  });

  return NextResponse.json(todos);
}
