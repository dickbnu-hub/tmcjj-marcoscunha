import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST() {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const pablo = await prisma.professor.findFirst({ where: { nome: { contains: "Pablo" } } });
  const luiz = await prisma.professor.findFirst({ where: { nome: { contains: "Luiz" } } });

  if (!pablo) return NextResponse.json({ error: "Professor Pablo não encontrado." }, { status: 404 });
  if (!luiz) return NextResponse.json({ error: "Professor Luiz André não encontrado." }, { status: 404 });

  const turmasAtualizadas = await prisma.turma.updateMany({
    where: { professorId: pablo.id },
    data: { professorId: luiz.id },
  });

  const agendamentosAtualizados = await prisma.agendamento.updateMany({
    where: { professorId: pablo.id },
    data: { professorId: luiz.id },
  });

  return NextResponse.json({
    ok: true,
    turmas: turmasAtualizadas.count,
    agendamentos: agendamentosAtualizados.count,
    de: pablo.nome,
    para: luiz.nome,
  });
}
