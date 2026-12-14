"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";

const FAIXAS_ALUNO = [
  // Adulto
  "Faixa Branca", "Faixa Azul", "Faixa Roxa", "Faixa Marrom", "Faixa Preta",
  // Kids / Teens
  "Faixa Cinza e Branca", "Faixa Cinza", "Faixa Cinza e Preta",
  "Faixa Amarela e Branca", "Faixa Amarela", "Faixa Amarela e Preta",
  "Faixa Laranja e Branca", "Faixa Laranja", "Faixa Laranja e Preta",
  "Faixa Verde e Branca", "Faixa Verde", "Faixa Verde e Preta",
];

function getGrauOpcoes(faixa: string) {
  if (faixa === "Faixa Preta") return ["Sem grau", "1º Dan", "2º Dan", "3º Dan", "4º Dan"];
  return ["Sem grau", "1º Grau", "2º Grau", "3º Grau", "4º Grau"];
}

function grauParaTexto(grau: number | null, faixa: string): string {
  if (grau === null) return "Sem grau";
  return faixa === "Faixa Preta" ? `${grau}º Dan` : `${grau}º Grau`;
}

function capitalizarNome(v: string) {
  return v.replace(/(^\w|\s\w)/g, (c) => c.toUpperCase());
}

function formatCPF(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d.replace(/(\d{3})(\d{3})(\d{3})(\d{0,2})/, (_, a, b, c, e) =>
    e ? `${a}.${b}.${c}-${e}` : c ? `${a}.${b}.${c}` : b ? `${a}.${b}` : a
  );
}

interface Graduacao {
  id: number;
  nomeAluno: string;
  faixa: string;
  grau: number | null;
  dataGraduacao: string | null;
  status: string;
}

interface Parceiro { id: number; nome: string; faixa: string; grau: number | null; }

interface ProfData {
  id: number;
  nome: string;
  parceiroNome: string | null;
  faixa: string;
  grau: number | null;
  parceiro: Parceiro | null;
  graduacoes: Graduacao[];
}

function FaixaSelector({ faixas, faixaSel, grauSel, onFaixa, onGrau }: {
  faixas: string[]; faixaSel: string; grauSel: string;
  onFaixa: (f: string) => void; onGrau: (g: string) => void;
}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {faixas.map((f) => (
          <button key={f} type="button" onClick={() => { onFaixa(f); onGrau(""); }}
            className={`py-3 px-3 text-xs font-semibold tracking-wide border transition-colors text-left ${
              faixaSel === f ? "bg-white text-[#0A0A0A] border-white"
                : "bg-transparent text-[#8A8A8A] border-[#1a1a1a] hover:border-[#4A4A4A]"
            }`}>{f}</button>
        ))}
      </div>
      {faixaSel && (
        <div className="mt-3">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A] mb-2">
            {faixaSel === "Faixa Preta" ? "Dan" : "Grau"}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {getGrauOpcoes(faixaSel).map((g) => (
              <button key={g} type="button" onClick={() => onGrau(g)}
                className={`py-2.5 text-xs font-semibold border transition-colors ${
                  grauSel === g ? "bg-white text-[#0A0A0A] border-white"
                    : "bg-transparent text-[#8A8A8A] border-[#1a1a1a] hover:border-[#4A4A4A]"
                }`}>{g}</button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

// ─── Tela de CPF ──────────────────────────────────────────────────────────────
function TelaCPF({ token, onAuth }: { token: string; onAuth: () => void }) {
  const [cpf, setCpf] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  async function entrar() {
    setErro(""); setLoading(true);
    try {
      const res = await fetch(`/api/professor/${token}/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cpf }),
      });
      if (res.ok) {
        localStorage.setItem(`prof_authed_${token}`, Date.now().toString());
        onAuth();
      } else {
        const { error } = await res.json();
        setErro(error || "CPF inválido.");
      }
    } catch {
      setErro("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-10">
          <Image src="/logo_tmc.png" alt="TMC" width={48} height={30} className="object-contain [filter:invert(1)]" />
          <span className="w-px h-6 bg-white/20" />
          <Image src="/marcos-cunha-fight-team.png" alt="MC Fight Team" width={36} height={36} className="object-contain" />
        </div>

        <h1 className="text-2xl font-black text-white mb-1">Área do Professor</h1>
        <p className="text-sm text-[#8A8A8A] mb-8">Digite seu CPF para acessar seu painel.</p>

        <div className="space-y-4">
          <input
            type="text"
            inputMode="numeric"
            value={cpf}
            onChange={(e) => setCpf(formatCPF(e.target.value))}
            onKeyDown={(e) => e.key === "Enter" && entrar()}
            placeholder="000.000.000-00"
            className="w-full bg-[#111111] border border-[#1a1a1a] text-white placeholder-[#4A4A4A] px-4 py-4 text-lg tracking-widest focus:outline-none focus:border-[#4A4A4A] transition-colors"
          />
          {erro && <p className="text-red-400 text-xs">{erro}</p>}
          <button
            onClick={entrar}
            disabled={loading || cpf.replace(/\D/g, "").length < 11}
            className="w-full py-4 bg-white text-[#0A0A0A] text-sm font-bold tracking-widest uppercase disabled:opacity-30 hover:bg-[#E5E5E5] transition-colors"
          >
            {loading ? "Verificando..." : "Entrar"}
          </button>
        </div>
      </div>
    </main>
  );
}

// ─── Dashboard do professor ───────────────────────────────────────────────────
function Dashboard({ token, prof, onReload }: { token: string; prof: ProfData; onReload: () => void }) {
  // Form novo aluno
  const [nomeAluno, setNomeAluno] = useState("");
  const [faixaAluno, setFaixaAluno] = useState("");
  const [grauAluno, setGrauAluno] = useState("");
  const [dataGraduacao, setDataGraduacao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erroForm, setErroForm] = useState("");

  // Edição inline
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [editNome, setEditNome] = useState("");
  const [editFaixa, setEditFaixa] = useState("");
  const [editGrau, setEditGrau] = useState("");
  const [editData, setEditData] = useState("");
  const [salvandoEdit, setSalvandoEdit] = useState(false);

  async function enviarAluno() {
    if (!nomeAluno.trim() || !faixaAluno || !grauAluno || !dataGraduacao) {
      setErroForm("Preencha todos os campos."); return;
    }
    setErroForm(""); setEnviando(true);
    try {
      const res = await fetch(`/api/professor/${token}/graduacoes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomeAluno, faixa: faixaAluno, grau: grauAluno, dataGraduacao }),
      });
      if (!res.ok) throw new Error();
      setNomeAluno(""); setFaixaAluno(""); setGrauAluno("");
      onReload();
    } catch {
      setErroForm("Erro ao enviar. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  function abrirEdit(g: Graduacao) {
    setEditandoId(g.id);
    setEditNome(g.nomeAluno);
    setEditFaixa(g.faixa);
    setEditGrau(grauParaTexto(g.grau, g.faixa));
    setEditData(g.dataGraduacao ? g.dataGraduacao.substring(0, 10) : "");
  }

  async function salvarEdit(id: number) {
    setSalvandoEdit(true);
    try {
      const res = await fetch(`/api/professor/${token}/graduacoes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomeAluno: editNome, faixa: editFaixa, grau: editGrau, dataGraduacao: editData }),
      });
      if (!res.ok) throw new Error();
      setEditandoId(null);
      onReload();
    } catch {
      alert("Erro ao salvar.");
    } finally {
      setSalvandoEdit(false);
    }
  }

  async function remover(id: number) {
    if (!confirm("Remover este aluno?")) return;
    await fetch(`/api/professor/${token}/graduacoes/${id}`, { method: "DELETE" });
    onReload();
  }

  return (
    <main className="min-h-screen bg-[#0A0A0A] px-4 py-16">
      <div className="w-full max-w-md mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10">
          <Image src="/logo_tmc.png" alt="TMC" width={48} height={30} className="object-contain [filter:invert(1)]" />
          <span className="w-px h-6 bg-white/20" />
          <Image src="/marcos-cunha-fight-team.png" alt="MC Fight Team" width={36} height={36} className="object-contain" />
        </div>

        {/* Header professor */}
        <span className="text-xs font-semibold tracking-[0.3em] uppercase text-[#4A4A4A]">
          {prof.parceiroNome ? "Área das professoras" : "Área do professor"}
        </span>
        <h1 className="mt-1 text-3xl font-black text-white tracking-tight">
          {prof.parceiroNome ? `${prof.nome} e ${prof.parceiroNome}` : prof.nome}
        </h1>
        <p className="mt-1 text-sm text-[#4A4A4A]">
          {prof.faixa}{prof.grau ? ` · ${prof.grau}° Grau` : ""}
        </p>

        {/* Lista de alunos */}
        <div className="mt-10 border-t border-[#1a1a1a] pt-8">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A]">Alunos graduados</p>
            <span className="text-xs text-[#4A4A4A]">{prof.graduacoes.length} aluno{prof.graduacoes.length !== 1 ? "s" : ""}</span>
          </div>

          {prof.graduacoes.length === 0 && (
            <p className="text-[#4A4A4A] text-sm text-center py-8">Nenhum aluno adicionado ainda.</p>
          )}

          <div className="space-y-2 mb-8">
            {prof.graduacoes.map((g) => (
              <div key={g.id}>
                {editandoId === g.id ? (
                  /* ── Modo edição inline ── */
                  <div className="p-4 bg-[#111111] border border-[#2a2a2a] space-y-3">
                    <input
                      value={editNome}
                      onChange={(e) => setEditNome(capitalizarNome(e.target.value))}
                      className="w-full bg-[#0D0D0D] border border-[#1a1a1a] text-white px-3 py-2 text-sm focus:outline-none focus:border-[#4A4A4A]"
                    />
                    <input
                      type="date"
                      value={editData}
                      onChange={(e) => setEditData(e.target.value)}
                      className="w-full bg-[#0D0D0D] border border-[#1a1a1a] text-white px-3 py-2 text-sm focus:outline-none focus:border-[#4A4A4A] [color-scheme:dark]"
                    />
                    <FaixaSelector
                      faixas={FAIXAS_ALUNO}
                      faixaSel={editFaixa}
                      grauSel={editGrau}
                      onFaixa={setEditFaixa}
                      onGrau={setEditGrau}
                    />
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => salvarEdit(g.id)}
                        disabled={salvandoEdit}
                        className="flex-1 py-2 bg-white text-[#0A0A0A] text-xs font-bold uppercase tracking-widest disabled:opacity-50"
                      >
                        {salvandoEdit ? "Salvando..." : "Salvar"}
                      </button>
                      <button
                        onClick={() => setEditandoId(null)}
                        className="px-4 py-2 border border-[#2a2a2a] text-[#8A8A8A] text-xs uppercase tracking-widest hover:border-[#4A4A4A]"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  /* ── Modo visualização ── */
                  <div className="flex items-center justify-between p-3 bg-[#111111] border border-[#1a1a1a]">
                    <div>
                      <p className="text-white text-sm font-semibold">{g.nomeAluno}</p>
                      <p className="text-[#8A8A8A] text-xs">{g.faixa} · {grauParaTexto(g.grau, g.faixa)}</p>
                      {g.dataGraduacao && (
                        <p className="text-[#4A4A4A] text-[10px] mt-0.5">
                          {new Date(g.dataGraduacao.substring(0, 10) + "T12:00:00").toLocaleDateString("pt-BR")}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {g.status === "aprovado" && (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-green-400 font-semibold tracking-widest uppercase">Aprovado</span>
                          <a
                            href={`/professor/${token}/certificado/${g.id}`}
                            className="text-[10px] text-[#4A4A4A] hover:text-white border border-[#2a2a2a] hover:border-[#4A4A4A] px-2 py-1 transition-colors uppercase tracking-widest"
                          >
                            Certificado
                          </a>
                        </div>
                      )}
                      {g.status !== "aprovado" && (
                        <>
                          <button onClick={() => abrirEdit(g)}
                            className="text-[#4A4A4A] hover:text-white text-xs transition-colors">
                            Editar
                          </button>
                          <button onClick={() => remover(g.id)}
                            className="text-[#4A4A4A] hover:text-red-400 text-xs transition-colors">
                            Remover
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* ── Form novo aluno ── */}
          <div className="bg-[#0D0D0D] border border-[#1a1a1a] p-5 space-y-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A]">+ Adicionar Graduando</p>

            <input
              type="text"
              value={nomeAluno}
              onChange={(e) => setNomeAluno(capitalizarNome(e.target.value))}
              placeholder="Nome completo do aluno"
              className="w-full bg-[#111111] border border-[#1a1a1a] text-white placeholder-[#4A4A4A] px-4 py-3 text-sm focus:outline-none focus:border-[#4A4A4A] transition-colors"
            />

            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A] mb-2">Data da graduação</p>
              <input
                type="date"
                value={dataGraduacao}
                onChange={(e) => setDataGraduacao(e.target.value)}
                className="w-full bg-[#111111] border border-[#1a1a1a] text-white px-4 py-3 text-sm focus:outline-none focus:border-[#4A4A4A] transition-colors [color-scheme:dark]"
              />
            </div>

            <FaixaSelector
              faixas={FAIXAS_ALUNO}
              faixaSel={faixaAluno}
              grauSel={grauAluno}
              onFaixa={setFaixaAluno}
              onGrau={setGrauAluno}
            />

            {erroForm && <p className="text-red-400 text-xs">{erroForm}</p>}

            <button
              type="button"
              onClick={enviarAluno}
              disabled={enviando || !nomeAluno || !faixaAluno || !grauAluno || !dataGraduacao}
              className="w-full py-4 bg-white text-[#0A0A0A] text-sm font-bold tracking-widest uppercase disabled:opacity-30 hover:bg-[#E5E5E5] transition-colors"
            >
              {enviando ? "Enviando..." : "Enviar"}
            </button>
          </div>
        </div>

        <p className="mt-6 text-[10px] text-[#4A4A4A] text-center">
          Alunos aprovados pelo admin não podem ser editados ou removidos.
        </p>
      </div>
    </main>
  );
}

// ─── Página principal ─────────────────────────────────────────────────────────
export default function ProfessorPage() {
  const { token } = useParams<{ token: string }>();
  const [authed, setAuthed] = useState(false);
  const [prof, setProf] = useState<ProfData | null>(null);
  const [notFound, setNotFound] = useState(false);

  // Verifica se já autenticado (localStorage com menos de 30 dias)
  useEffect(() => {
    const stored = localStorage.getItem(`prof_authed_${token}`);
    if (stored && Date.now() - parseInt(stored) < 30 * 24 * 60 * 60 * 1000) {
      setAuthed(true);
    }
  }, [token]);

  const carregarProf = () => {
    fetch(`/api/professor/${token}`)
      .then((r) => { if (!r.ok) { setNotFound(true); return null; } return r.json(); })
      .then((data: ProfData | null) => { if (data) setProf(data); })
      .catch(() => setNotFound(true));
  };

  useEffect(() => {
    if (authed) carregarProf();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed, token]);

  if (notFound) return (
    <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-[#4A4A4A] text-sm">Link inválido ou expirado.</p>
        <p className="text-[#4A4A4A] text-xs mt-2">Entre em contato com o administrador.</p>
      </div>
    </main>
  );

  if (!authed) return <TelaCPF token={token} onAuth={() => setAuthed(true)} />;

  if (!prof) return (
    <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
    </main>
  );

  return <Dashboard token={token} prof={prof} onReload={carregarProf} />;
}
