import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function parseGrau(grau: string | null | undefined): number | null {
  if (!grau || grau === "Sem grau") return null;
  const n = parseInt(grau);
  return isNaN(n) ? null : n;
}

async function checkOwner(token: string, gradId: number) {
  const prof = await prisma.professor.findUnique({ where: { token }, select: { id: true } });
  if (!prof) return null;
  const grad = await prisma.graduacao.findUnique({ where: { id: gradId }, select: { id: true, professorId: true, status: true } });
  if (!grad || grad.professorId !== prof.id) return null;
  return grad;
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ token: string; gradId: string }> }) {
  const { token, gradId } = await params;
  const grad = await checkOwner(token, parseInt(gradId));
  if (!grad) return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  if (grad.status === "aprovado") return NextResponse.json({ error: "Aluno aprovado não pode ser editado." }, { status: 403 });

  const { nomeAluno, faixa, grau, dataGraduacao } = await req.json() as {
    nomeAluno?: string; faixa?: string; grau?: string; dataGraduacao?: string;
  };

  const data: Record<string, unknown> = {};
  if (nomeAluno !== undefined) data.nomeAluno = nomeAluno.trim();
  if (faixa !== undefined) data.faixa = faixa;
  if (grau !== undefined) data.grau = parseGrau(grau);
  if (dataGraduacao !== undefined) data.dataGraduacao = dataGraduacao ? new Date(dataGraduacao + "T12:00:00") : null;

  const updated = await prisma.graduacao.update({ where: { id: parseInt(gradId) }, data });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ token: string; gradId: string }> }) {
  const { token, gradId } = await params;
  const grad = await checkOwner(token, parseInt(gradId));
  if (!grad) return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  if (grad.status === "aprovado") return NextResponse.json({ error: "Aluno aprovado não pode ser removido." }, { status: 403 });

  await prisma.graduacao.delete({ where: { id: parseInt(gradId) } });
  return NextResponse.json({ ok: true });
}
