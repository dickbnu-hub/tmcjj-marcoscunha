import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { cpf } = await req.json() as { cpf: string };

  if (!cpf) return NextResponse.json({ error: "CPF obrigatório." }, { status: 400 });

  const cpfClean = cpf.replace(/\D/g, "");

  const prof = await prisma.professor.findUnique({
    where: { token },
    select: { id: true, nome: true, cpf: true },
  });

  if (!prof) return NextResponse.json({ error: "Link inválido." }, { status: 404 });
  if (!prof.cpf) return NextResponse.json({ error: "CPF não cadastrado. Contate o administrador." }, { status: 403 });

  const cpfDb = prof.cpf.replace(/\D/g, "");
  if (cpfClean !== cpfDb) return NextResponse.json({ error: "CPF incorreto." }, { status: 401 });

  return NextResponse.json({ ok: true, nome: prof.nome });
}
