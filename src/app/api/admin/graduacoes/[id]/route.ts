import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: Record<string, any> = {};

  if ("status" in body) {
    if (!["aprovado", "rejeitado", "pendente"].includes(body.status)) {
      return NextResponse.json({ error: "Status inválido." }, { status: 400 });
    }
    data.status = body.status;
  }

  if ("publicada" in body) {
    data.publicada = Boolean(body.publicada);
  }
  if ("nomeAluno" in body && body.nomeAluno?.trim()) {
    data.nomeAluno = String(body.nomeAluno).trim();
  }
  if ("faixa" in body && body.faixa?.trim()) {
    data.faixa = String(body.faixa).trim();
  }
  if ("grau" in body) {
    data.grau = body.grau === null || body.grau === "" ? null : parseInt(body.grau);
  }
  if ("dataGraduacao" in body) {
    data.dataGraduacao = body.dataGraduacao ? new Date(body.dataGraduacao) : null;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nenhum campo para atualizar." }, { status: 400 });
  }

  const updated = await prisma.graduacao.update({
    where: { id: parseInt(id) },
    data,
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const { id } = await params;
  await prisma.graduacao.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ ok: true });
}
