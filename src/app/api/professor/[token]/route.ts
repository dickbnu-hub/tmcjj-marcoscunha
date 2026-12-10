import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function parseGrau(grau: string | null | undefined): number | null {
  if (!grau || grau === "Sem grau" || grau === "Nenhum") return null;
  const n = parseInt(grau);
  return isNaN(n) ? null : n;
}

// GET — carrega dados do professor e suas graduações
export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const prof = await prisma.professor.findUnique({
    where: { token },
    include: {
      graduacoes: { orderBy: { nomeAluno: "asc" } },
      parceiro: { select: { id: true, nome: true, faixa: true, grau: true } },
    },
  });
  if (!prof) return NextResponse.json({ error: "Link inválido." }, { status: 404 });
  return NextResponse.json(prof);
}

// POST — salva/atualiza dados do professor e lista de graduações
export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const prof = await prisma.professor.findUnique({ where: { token } });
  if (!prof) return NextResponse.json({ error: "Link inválido." }, { status: 404 });

  const { faixa, grau, faixaParceiro, grauParceiro, alunos } = await req.json() as {
    faixa: string;
    grau: string;
    faixaParceiro?: string;
    grauParceiro?: string;
    alunos: { nome: string; faixa: string; grau: string; dataGraduacao?: string }[];
  };

  // Atualiza dados do professor
  await prisma.professor.update({
    where: { id: prof.id },
    data: { faixa, grau: parseGrau(grau) },
  });

  // Atualiza parceiro se houver
  if (prof.parceiroId && faixaParceiro) {
    await prisma.professor.update({
      where: { id: prof.parceiroId },
      data: { faixa: faixaParceiro, grau: parseGrau(grauParceiro) },
    });
  }

  // Substitui todas as graduações pendentes deste professor
  await prisma.graduacao.deleteMany({
    where: { professorId: prof.id, status: "pendente" },
  });

  if (Array.isArray(alunos) && alunos.length > 0) {
    await prisma.graduacao.createMany({
      data: alunos.map((a) => ({
        nomeAluno: a.nome,
        faixa: a.faixa,
        grau: parseGrau(a.grau),
        dataGraduacao: a.dataGraduacao ? new Date(a.dataGraduacao) : null,
        professorId: prof.id,
        status: "pendente",
      })),
    });
  }

  return NextResponse.json({ ok: true });
}
