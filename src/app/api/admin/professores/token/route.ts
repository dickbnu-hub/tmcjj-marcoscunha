import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { randomBytes } from "crypto";

export async function POST() {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const semToken = await prisma.professor.findMany({ where: { token: null } });

  for (const prof of semToken) {
    const token = randomBytes(6).toString("hex");
    await prisma.professor.update({ where: { id: prof.id }, data: { token } });
  }

  const todos = await prisma.professor.findMany({
    select: { id: true, nome: true, parceiroNome: true, faixa: true, grau: true, token: true },
    orderBy: { nome: "asc" },
  });

  return NextResponse.json(todos);
}

export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const todos = await prisma.professor.findMany({
    select: { id: true, nome: true, parceiroNome: true, faixa: true, grau: true, token: true },
    orderBy: { nome: "asc" },
  });

  return NextResponse.json(todos);
}
