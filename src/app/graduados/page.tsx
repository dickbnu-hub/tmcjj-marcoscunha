export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";

const MESES = [
  "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez",
];

const BELT_COLORS: Record<string, { bg: string; tip: string; label: string }> = {
  "Faixa Branca":          { bg: "#E8E8E8", tip: "#1A1A1A", label: "Branca" },
  "Faixa Cinza e Branca":  { bg: "#808080", tip: "#E8E8E8", label: "Cinza e Branca" },
  "Faixa Cinza":           { bg: "#808080", tip: "#1A1A1A", label: "Cinza" },
  "Faixa Cinza e Preta":   { bg: "#808080", tip: "#1A1A1A", label: "Cinza e Preta" },
  "Faixa Amarela e Branca":{ bg: "#F5C518", tip: "#E8E8E8", label: "Amarela e Branca" },
  "Faixa Amarela":         { bg: "#F5C518", tip: "#1A1A1A", label: "Amarela" },
  "Faixa Amarela e Preta": { bg: "#F5C518", tip: "#1A1A1A", label: "Amarela e Preta" },
  "Faixa Laranja e Branca":{ bg: "#E87820", tip: "#E8E8E8", label: "Laranja e Branca" },
  "Faixa Laranja":         { bg: "#E87820", tip: "#1A1A1A", label: "Laranja" },
  "Faixa Laranja e Preta": { bg: "#E87820", tip: "#1A1A1A", label: "Laranja e Preta" },
  "Faixa Verde e Branca":  { bg: "#1E7B1E", tip: "#E8E8E8", label: "Verde e Branca" },
  "Faixa Verde":           { bg: "#1E7B1E", tip: "#1A1A1A", label: "Verde" },
  "Faixa Verde e Preta":   { bg: "#1E7B1E", tip: "#1A1A1A", label: "Verde e Preta" },
  "Faixa Azul":            { bg: "#1A5BB5", tip: "#1A1A1A", label: "Azul" },
  "Faixa Roxa":            { bg: "#6B1DB5", tip: "#1A1A1A", label: "Roxa" },
  "Faixa Marrom":          { bg: "#6B3010", tip: "#1A1A1A", label: "Marrom" },
  "Faixa Preta":           { bg: "#1A1A1A", tip: "#CC0000", label: "Preta" },
};

function grauLabel(grau: number | null, faixa: string) {
  if (!grau) return "";
  return faixa === "Faixa Preta" ? ` ${grau}º Dan` : ` ${grau}º Grau`;
}

export default async function GraduadosPage() {
  const graduacoes = await prisma.graduacao.findMany({
    where: { publicada: true },
    orderBy: { dataGraduacao: "desc" },
    select: {
      id: true,
      nomeAluno: true,
      faixa: true,
      grau: true,
      dataGraduacao: true,
      professor: { select: { nome: true, parceiro: { select: { nome: true } } } },
    },
  });

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      {/* Header */}
      <div className="border-b border-white/10 px-4 py-5 flex items-center gap-4">
        <Link href="/" className="opacity-60 hover:opacity-100 transition-opacity">
          <Image src="/logo_tmc.png" alt="TMC" width={48} height={30} className="object-contain [filter:invert(1)]" />
        </Link>
        <span className="w-px h-6 bg-white/20" />
        <h1 className="text-white font-semibold text-sm uppercase tracking-widest">Graduados</h1>
        <span className="ml-auto text-white/30 text-xs">{graduacoes.length} registros</span>
      </div>

      {/* Tabela */}
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-white/40 uppercase text-xs tracking-widest">
                <th className="text-left px-5 py-4 font-medium">Atleta</th>
                <th className="text-left px-5 py-4 font-medium">Graduação</th>
                <th className="text-left px-5 py-4 font-medium hidden sm:table-cell">Professor</th>
                <th className="text-left px-5 py-4 font-medium hidden md:table-cell">Data</th>
                <th className="px-5 py-4" />
              </tr>
            </thead>
            <tbody>
              {graduacoes.map((g, i) => {
                const belt = BELT_COLORS[g.faixa];
                const dataObj = g.dataGraduacao
                  ? new Date(g.dataGraduacao.toISOString().substring(0, 10) + "T12:00:00")
                  : null;
                const dataFmt = dataObj
                  ? `${dataObj.getDate()} ${MESES[dataObj.getMonth()]} ${dataObj.getFullYear()}`
                  : "—";

                return (
                  <tr
                    key={g.id}
                    className={`border-b border-white/5 hover:bg-white/5 transition-colors ${i % 2 === 0 ? "" : "bg-white/[0.02]"}`}
                  >
                    <td className="px-5 py-4 text-white font-medium">{g.nomeAluno}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {belt && (
                          <div className="flex h-3 w-10 rounded-sm overflow-hidden flex-shrink-0">
                            <div style={{ flex: 1, background: belt.bg }} />
                            <div style={{ width: "22%", background: belt.tip }} />
                          </div>
                        )}
                        <span className="text-white/80">
                          {g.faixa.replace("Faixa ", "")}{grauLabel(g.grau, g.faixa)}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-white/50 hidden sm:table-cell">
                      {g.professor.nome}{g.professor.parceiro ? ` / ${g.professor.parceiro.nome}` : ""}
                    </td>
                    <td className="px-5 py-4 text-white/40 hidden md:table-cell">{dataFmt}</td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/verificar/${g.id}`}
                        className="text-white/30 hover:text-white/80 text-xs uppercase tracking-wider transition-colors"
                      >
                        Verificar
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
