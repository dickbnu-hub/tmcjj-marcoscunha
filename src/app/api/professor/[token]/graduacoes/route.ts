import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function parseGrau(grau: string | null | undefined): number | null {
  if (!grau || grau === "Sem grau") return null;
  const n = parseInt(grau);
  return isNaN(n) ? null : n;
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const prof = await prisma.professor.findUnique({ where: { token }, select: { id: true } });
  if (!prof) return NextResponse.json({ error: "Link inválido." }, { status: 404 });

  const { nomeAluno, faixa, grau, dataGraduacao } = await req.json() as {
    nomeAluno: string; faixa: string; grau: string; dataGraduacao?: string;
  };

  if (!nomeAluno?.trim() || !faixa) {
    return NextResponse.json({ error: "Dados incompletos." }, { status: 400 });
  }

  const nova = await prisma.graduacao.create({
    data: {
      nomeAluno: nomeAluno.trim(),
      faixa,
      grau: parseGrau(grau),
      dataGraduacao: dataGraduacao ? new Date(dataGraduacao + "T12:00:00") : null,
      professorId: prof.id,
      status: "pendente",
    },
  });

  return NextResponse.json(nova, { status: 201 });
}
