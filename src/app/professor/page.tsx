"use client";
import { useState } from "react";
import Image from "next/image";

// ── Faixas e graus ────────────────────────────────────────────────────────────
const FAIXAS_PROFESSOR = ["Faixa Azul", "Faixa Roxa", "Faixa Marrom", "Faixa Preta"];

const FAIXAS_ALUNO = [
  // Adulto
  "Faixa Branca", "Faixa Azul", "Faixa Roxa", "Faixa Marrom", "Faixa Preta",
  // Kids / Teens
  "Faixa Cinza e Branca", "Faixa Cinza", "Faixa Cinza e Preta",
  "Faixa Amarela e Branca", "Faixa Amarela", "Faixa Amarela e Preta",
  "Faixa Laranja e Branca", "Faixa Laranja", "Faixa Laranja e Preta",
  "Faixa Verde e Branca", "Faixa Verde", "Faixa Verde e Preta",
];

function getGrausLabel(faixa: string) {
  return faixa === "Faixa Preta" ? "Dan" : "Grau";
}

function getGrausOpcoes(faixa: string) {
  if (faixa === "Faixa Preta") return ["1º Dan", "2º Dan", "3º Dan", "4º Dan", "5º Dan", "6º Dan"];
  return ["Sem grau", "1º Grau", "2º Grau", "3º Grau", "4º Grau"];
}

// ── Tipos ─────────────────────────────────────────────────────────────────────
interface Aluno {
  nome: string;
  faixa: string;
  grau: string;
}

// ── Componente de seleção de faixa + grau ─────────────────────────────────────
function FaixaSelector({
  faixas,
  faixaSelecionada,
  grauSelecionado,
  onFaixa,
  onGrau,
}: {
  faixas: string[];
  faixaSelecionada: string;
  grauSelecionado: string;
  onFaixa: (f: string) => void;
  onGrau: (g: string) => void;
}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {faixas.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => { onFaixa(f); onGrau(""); }}
            className={`py-3 px-3 text-xs font-semibold tracking-wide border transition-colors text-left ${
              faixaSelecionada === f
                ? "bg-white text-[#0A0A0A] border-white"
                : "bg-transparent text-[#8A8A8A] border-[#1a1a1a] hover:border-[#4A4A4A]"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {faixaSelecionada && (
        <div className="mt-4">
          <label className="block text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A] mb-2">
            {getGrausLabel(faixaSelecionada)}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {getGrausOpcoes(faixaSelecionada).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onGrau(g)}
                className={`py-3 text-xs font-semibold border transition-colors ${
                  grauSelecionado === g
                    ? "bg-white text-[#0A0A0A] border-white"
                    : "bg-transparent text-[#8A8A8A] border-[#1a1a1a] hover:border-[#4A4A4A]"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

// ── Página principal ──────────────────────────────────────────────────────────
export default function ProfessorCadastro() {
  // Etapa 1 — dados do professor
  const [nomeProfessor, setNomeProfessor] = useState("");
  const [faixaProf, setFaixaProf] = useState("");
  const [grauProf, setGrauProf] = useState("");

  // Etapa 2 — alunos
  const [etapa, setEtapa] = useState<1 | 2 | 3>(1);
  const [alunos, setAlunos] = useState<Aluno[]>([]);

  // Form do aluno atual
  const [nomeAluno, setNomeAluno] = useState("");
  const [faixaAluno, setFaixaAluno] = useState("");
  const [grauAluno, setGrauAluno] = useState("");

  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  // ── Etapa 1: confirmar professor ──────────────────────────────────────────
  function confirmarProfessor() {
    if (!nomeProfessor.trim() || !faixaProf || !grauProf) {
      setErro("Preencha todos os campos.");
      return;
    }
    setErro("");
    setEtapa(2);
  }

  // ── Etapa 2: adicionar aluno à lista ─────────────────────────────────────
  function adicionarAluno() {
    if (!nomeAluno.trim() || !faixaAluno || !grauAluno) {
      setErro("Preencha todos os campos do aluno.");
      return;
    }
    setErro("");
    setAlunos((prev) => [...prev, { nome: nomeAluno.trim(), faixa: faixaAluno, grau: grauAluno }]);
    setNomeAluno("");
    setFaixaAluno("");
    setGrauAluno("");
  }

  function removerAluno(i: number) {
    setAlunos((prev) => prev.filter((_, idx) => idx !== i));
  }

  // ── Envio final ───────────────────────────────────────────────────────────
  async function enviarTudo() {
    if (alunos.length === 0) {
      setErro("Adicione pelo menos um aluno.");
      return;
    }
    setErro("");
    setLoading(true);
    try {
      const res = await fetch("/api/professor/cadastro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          professor: { nome: nomeProfessor.trim(), faixa: faixaProf, grau: grauProf },
          alunos,
        }),
      });
      if (!res.ok) throw new Error();
      setEtapa(3);
    } catch {
      setErro("Erro ao enviar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  // ── Tela de sucesso ───────────────────────────────────────────────────────
  if (etapa === 3) {
    return (
      <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-black text-white mb-2">Enviado com sucesso!</h2>
          <p className="text-[#8A8A8A] text-sm">
            {alunos.length} aluno{alunos.length > 1 ? "s" : ""} registrado{alunos.length > 1 ? "s" : ""}.<br />
            O administrador irá revisar e aprovar em breve.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10">
          <Image src="/logo_tmc.png" alt="TMC" width={48} height={30} className="object-contain [filter:invert(1)]" />
          <span className="w-px h-6 bg-white/20" />
          <Image src="/marcos-cunha-fight-team.png" alt="MC Fight Team" width={36} height={36} className="object-contain" />
        </div>

        {/* ── ETAPA 1: Professor ─────────────────────────────────────── */}
        {etapa === 1 && (
          <>
            <span className="text-xs font-semibold tracking-[0.3em] uppercase text-[#4A4A4A]">Etapa 1 de 2</span>
            <h1 className="mt-2 text-3xl font-black text-white tracking-tight">Seus dados</h1>
            <p className="mt-2 text-sm text-[#8A8A8A]">Preencha suas informações como professor.</p>

            <div className="mt-8 space-y-6">
              <div>
                <label className="block text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A] mb-2">
                  Nome completo
                </label>
                <input
                  type="text"
                  value={nomeProfessor}
                  onChange={(e) => setNomeProfessor(e.target.value)}
                  placeholder="Seu nome como professor"
                  className="w-full bg-[#111111] border border-[#1a1a1a] text-white placeholder-[#4A4A4A] px-4 py-3 text-sm focus:outline-none focus:border-[#4A4A4A] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A] mb-2">
                  Sua graduação
                </label>
                <FaixaSelector
                  faixas={FAIXAS_PROFESSOR}
                  faixaSelecionada={faixaProf}
                  grauSelecionado={grauProf}
                  onFaixa={setFaixaProf}
                  onGrau={setGrauProf}
                />
              </div>

              {erro && <p className="text-red-400 text-xs">{erro}</p>}

              <button
                type="button"
                onClick={confirmarProfessor}
                disabled={!nomeProfessor || !faixaProf || !grauProf}
                className="w-full py-4 bg-white text-[#0A0A0A] text-sm font-bold tracking-widest uppercase disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#E5E5E5] transition-colors"
              >
                Continuar — Adicionar Alunos →
              </button>
            </div>
          </>
        )}

        {/* ── ETAPA 2: Alunos ───────────────────────────────────────── */}
        {etapa === 2 && (
          <>
            {/* Professor confirmado */}
            <div className="mb-8 p-4 bg-[#111111] border border-[#1a1a1a] flex items-center justify-between">
              <div>
                <p className="text-xs text-[#4A4A4A] tracking-widest uppercase mb-0.5">Professor</p>
                <p className="text-white font-bold text-sm">{nomeProfessor}</p>
                <p className="text-[#8A8A8A] text-xs">{faixaProf} · {grauProf}</p>
              </div>
              <button onClick={() => setEtapa(1)} className="text-[#4A4A4A] text-xs underline hover:text-white">
                Editar
              </button>
            </div>

            <span className="text-xs font-semibold tracking-[0.3em] uppercase text-[#4A4A4A]">Etapa 2 de 2</span>
            <h1 className="mt-2 text-3xl font-black text-white tracking-tight">Adicionar alunos</h1>
            <p className="mt-2 text-sm text-[#8A8A8A]">
              Preencha os dados de cada aluno graduado e clique em <strong className="text-white">Adicionar</strong>.
            </p>

            {/* Lista de alunos já adicionados */}
            {alunos.length > 0 && (
              <div className="mt-6 space-y-2">
                {alunos.map((a, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-[#111111] border border-[#1a1a1a]">
                    <div>
                      <p className="text-white text-sm font-semibold">{a.nome}</p>
                      <p className="text-[#8A8A8A] text-xs">{a.faixa} · {a.grau}</p>
                    </div>
                    <button onClick={() => removerAluno(i)} className="text-[#4A4A4A] hover:text-red-400 text-xs">
                      Remover
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Form novo aluno */}
            <div className="mt-6 space-y-5 border-t border-[#1a1a1a] pt-6">
              <div>
                <label className="block text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A] mb-2">
                  Nome completo do aluno
                </label>
                <input
                  type="text"
                  value={nomeAluno}
                  onChange={(e) => setNomeAluno(e.target.value)}
                  placeholder="Nome do aluno"
                  className="w-full bg-[#111111] border border-[#1a1a1a] text-white placeholder-[#4A4A4A] px-4 py-3 text-sm focus:outline-none focus:border-[#4A4A4A] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A] mb-2">
                  Nova graduação
                </label>
                <FaixaSelector
                  faixas={FAIXAS_ALUNO}
                  faixaSelecionada={faixaAluno}
                  grauSelecionado={grauAluno}
                  onFaixa={setFaixaAluno}
                  onGrau={setGrauAluno}
                />
              </div>

              {erro && <p className="text-red-400 text-xs">{erro}</p>}

              <button
                type="button"
                onClick={adicionarAluno}
                disabled={!nomeAluno || !faixaAluno || !grauAluno}
                className="w-full py-3 border border-white text-white text-sm font-bold tracking-widest uppercase disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white hover:text-[#0A0A0A] transition-colors"
              >
                + Adicionar aluno
              </button>
            </div>

            {/* Enviar tudo */}
            {alunos.length > 0 && (
              <button
                type="button"
                onClick={enviarTudo}
                disabled={loading}
                className="mt-4 w-full py-4 bg-white text-[#0A0A0A] text-sm font-bold tracking-widest uppercase disabled:opacity-50 hover:bg-[#E5E5E5] transition-colors"
              >
                {loading ? "Enviando..." : `Enviar ${alunos.length} aluno${alunos.length > 1 ? "s" : ""} para aprovação`}
              </button>
            )}
          </>
        )}
      </div>
    </main>
  );
}
