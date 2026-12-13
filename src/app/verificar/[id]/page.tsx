export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const BELT_COLORS: Record<string, string> = {
  "Faixa Branca":  "#E8E8E8",
  "Faixa Cinza":   "#808080",
  "Faixa Amarela": "#F5C518",
  "Faixa Laranja": "#E87820",
  "Faixa Verde":   "#1E7B1E",
  "Faixa Azul":    "#1A5BB5",
  "Faixa Roxa":    "#6B1DB5",
  "Faixa Marrom":  "#6B3010",
  "Faixa Preta":   "#1A1A1A",
};

function grauLabel(grau: number | null, faixa: string) {
  if (!grau) return "";
  return faixa === "Faixa Preta" ? ` ${grau}º Dan` : ` ${grau}º Grau`;
}

export default async function VerificarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const grad = await prisma.graduacao.findUnique({
    where: { id: parseInt(id) },
    select: {
      id: true,
      nomeAluno: true,
      faixa: true,
      grau: true,
      dataGraduacao: true,
      professor: { select: { nome: true, faixa: true, parceiro: { select: { nome: true } } } },
    },
  });

  if (!grad) notFound();

  const dataObj = grad.dataGraduacao
    ? new Date(grad.dataGraduacao.toISOString().substring(0, 10) + "T12:00:00")
    : null;
  const dataFmt = dataObj
    ? `${dataObj.getDate()} de ${MESES[dataObj.getMonth()]} de ${dataObj.getFullYear()}`
    : "—";

  const beltColor = BELT_COLORS[grad.faixa] ?? "#1A1A1A";

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center px-4 py-16">
      {/* Logo */}
      <Link href="/" className="mb-10 opacity-80 hover:opacity-100 transition-opacity">
        <Image src="/logo_tmc.png" alt="TMC" width={72} height={44} className="object-contain [filter:invert(1)]" />
      </Link>

      {/* Card */}
      <div className="w-full max-w-md bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
        {/* Badge topo */}
        <div className="bg-green-600 px-6 py-4 flex items-center gap-3">
          <span className="text-2xl">✓</span>
          <div>
            <p className="text-white font-bold text-sm uppercase tracking-widest">Certificado Verificado</p>
            <p className="text-green-200 text-xs">The Match Champ — Jiu-Jitsu Brasileiro</p>
          </div>
        </div>

        {/* Faixa visual */}
        <div className="flex h-3">
          <div style={{ flex: 1, background: beltColor }} />
          <div style={{ width: "20%", background: grad.faixa === "Faixa Preta" ? "#CC0000" : "#1A1A1A" }} />
        </div>

        {/* Info */}
        <div className="px-6 py-8 space-y-5">
          <div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-1">Atleta</p>
            <p className="text-white text-2xl font-bold">{grad.nomeAluno}</p>
          </div>
          <div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-1">Graduação</p>
            <p className="text-white text-lg font-semibold">
              {grad.faixa}{grauLabel(grad.grau, grad.faixa)}
            </p>
          </div>
          <div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-1">Professor</p>
            <p className="text-white">
              {grad.professor.nome}{grad.professor.parceiro ? ` / ${grad.professor.parceiro.nome}` : ""}
            </p>
          </div>
          <div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-1">Data de Graduação</p>
            <p className="text-white">{dataFmt}</p>
          </div>
        </div>

        {/* Rodapé */}
        <div className="border-t border-white/10 px-6 py-4 flex items-center justify-between">
          <span className="text-white/30 text-xs">ID #{grad.id}</span>
          <Link href="/graduados" className="text-white/50 text-xs hover:text-white/80 transition-colors">
            Ver todos os graduados →
          </Link>
        </div>
      </div>
    </div>
  );
}
