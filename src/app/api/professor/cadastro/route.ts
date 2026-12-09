import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function parseGrau(grau: string): number | null {
  if (!grau || grau === "Sem grau" || grau === "Nenhum") return null;
  const n = parseInt(grau);
  return isNaN(n) ? null : n;
}

export async function POST(req: NextRequest) {
  const { professor, alunos } = await req.json();

  if (!professor?.nome || !professor?.faixa || !professor?.grau) {
    return NextResponse.json({ error: "Dados do professor incompletos." }, { status: 400 });
  }
  if (!Array.isArray(alunos) || alunos.length === 0) {
    return NextResponse.json({ error: "Nenhum aluno informado." }, { status: 400 });
  }

  // Encontra ou cria professor
  let prof = await prisma.professor.findFirst({ where: { nome: professor.nome } });
  if (prof) {
    prof = await prisma.professor.update({
      where: { id: prof.id },
      data: { faixa: professor.faixa, grau: parseGrau(professor.grau) },
    });
  } else {
    prof = await prisma.professor.create({
      data: {
        nome: professor.nome,
        faixa: professor.faixa,
        grau: parseGrau(professor.grau),
        whatsapp: "",
        foto: "/professores/placeholder.jpg",
      },
    });
  }

  // Cria graduações (pendentes)
  await prisma.graduacao.createMany({
    data: alunos.map((a: { nome: string; faixa: string; grau: string }) => ({
      nomeAluno: a.nome,
      faixa: a.faixa,
      grau: parseGrau(a.grau),
      professorId: prof!.id,
      status: "pendente",
    })),
  });

  return NextResponse.json({ ok: true, total: alunos.length });
}
