import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string; gradId: string }> }
) {
  const { token, gradId } = await params;

  const prof = await prisma.professor.findUnique({
    where: { token },
    select: { id: true },
  });
  if (!prof) return NextResponse.json({ error: "Professor não encontrado." }, { status: 404 });

  const grad = await prisma.graduacao.findFirst({
    where: { id: parseInt(gradId), professorId: prof.id, status: "aprovado" },
    select: {
      id: true,
      nomeAluno: true,
      faixa: true,
      grau: true,
      dataGraduacao: true,
      professor: {
        select: { nome: true, parceiro: { select: { nome: true } } },
      },
    },
  });

  if (!grad) return NextResponse.json({ error: "Certificado não encontrado." }, { status: 404 });

  return NextResponse.json(grad);
}
