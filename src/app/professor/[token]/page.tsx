"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";

const FAIXAS_PROFESSOR = ["Faixa Azul", "Faixa Roxa", "Faixa Marrom", "Faixa Preta"];
const FAIXAS_ALUNO = [
  "Faixa Branca", "Faixa Cinza", "Faixa Amarela", "Faixa Laranja",
  "Faixa Verde", "Faixa Azul", "Faixa Roxa", "Faixa Marrom", "Faixa Preta",
];

function getGrauLabel(faixa: string) {
  return faixa === "Faixa Preta" ? "Dan" : "Grau";
}
function getGrauOpcoes(faixa: string) {
  if (faixa === "Faixa Preta") return ["1º Dan", "2º Dan", "3º Dan", "4º Dan", "5º Dan", "6º Dan"];
  return ["Sem grau", "1º Grau", "2º Grau", "3º Grau", "4º Grau"];
}
function grauParaTexto(grau: number | null, faixa: string): string {
  if (grau === null) return "Sem grau";
  return faixa === "Faixa Preta" ? `${grau}º Dan` : `${grau}º Grau`;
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
            {getGrauLabel(faixaSel)}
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

interface Aluno { id?: number; nome: string; faixa: string; grau: string; dataGraduacao: string; status?: string; }
interface Parceiro { id: number; nome: string; faixa: string; grau: number | null; }
interface ProfData {
  id: number; nome: string; parceiroNome: string | null; parceiroId: number | null;
  parceiro: Parceiro | null;
  faixa: string; grau: number | null;
  graduacoes: { id: number; nomeAluno: string; faixa: string; grau: number | null; dataGraduacao: string | null; status: string }[];
}

export default function ProfessorPage() {
  const { token } = useParams<{ token: string }>();
  const [prof, setProf] = useState<ProfData | null>(null);
  const [notFound, setNotFound] = useState(false);

  // Dados editáveis do professor
  const [faixaProf, setFaixaProf] = useState("");
  const [grauProf, setGrauProf] = useState("");
  // Dados editáveis do parceiro (se houver)
  const [faixaParceiro, setFaixaParceiro] = useState("");
  const [grauParceiro, setGrauParceiro] = useState("");

  // Lista de alunos editável
  const [alunos, setAlunos] = useState<Aluno[]>([]);

  // Form novo aluno
  const [nomeAluno, setNomeAluno] = useState("");
  const [faixaAluno, setFaixaAluno] = useState("");
  const [grauAluno, setGrauAluno] = useState("");
  const [dataGraduacao, setDataGraduacao] = useState("");

  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    fetch(`/api/professor/${token}`)
      .then((r) => { if (!r.ok) { setNotFound(true); return null; } return r.json(); })
      .then((data: ProfData | null) => {
        if (!data) return;
        setProf(data);
        setFaixaProf(data.faixa || "");
        setGrauProf(grauParaTexto(data.grau, data.faixa));
        if (data.parceiro) {
          setFaixaParceiro(data.parceiro.faixa || "");
          setGrauParceiro(grauParaTexto(data.parceiro.grau, data.parceiro.faixa));
        }
        setAlunos(data.graduacoes.map((g) => ({
          id: g.id,
          nome: g.nomeAluno,
          faixa: g.faixa,
          grau: grauParaTexto(g.grau, g.faixa),
          dataGraduacao: g.dataGraduacao ? g.dataGraduacao.substring(0, 10) : "",
          status: g.status,
        })));
      })
      .catch(() => setNotFound(true));
  }, [token]);

  function adicionarAluno() {
    if (!nomeAluno.trim() || !faixaAluno || !grauAluno || !dataGraduacao) {
      setErro("Preencha todos os campos do aluno, incluindo a data."); return;
    }
    setErro("");
    setAlunos((prev) => [...prev, { nome: nomeAluno.trim(), faixa: faixaAluno, grau: grauAluno, dataGraduacao, status: "pendente" }]);
    setNomeAluno(""); setFaixaAluno(""); setGrauAluno("");
    // mantém a data para o próximo aluno da mesma cerimônia
  }

  function removerAluno(i: number) {
    setAlunos((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function salvar() {
    if (!faixaProf || !grauProf) { setErro("Selecione sua graduação."); return; }
    if (prof?.parceiro && (!faixaParceiro || !grauParceiro)) {
      setErro(`Selecione a graduação de ${prof.parceiro.nome}.`); return;
    }
    setErro(""); setSalvando(true);
    try {
      const res = await fetch(`/api/professor/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          faixa: faixaProf, grau: grauProf,
          faixaParceiro: faixaParceiro || undefined,
          grauParceiro: grauParceiro || undefined,
          alunos,
        }),
      });
      if (!res.ok) throw new Error();
      setSalvo(true);
      setTimeout(() => setSalvo(false), 3000);
    } catch {
      setErro("Erro ao salvar. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  }

  if (notFound) return (
    <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-[#4A4A4A] text-sm">Link inválido ou expirado.</p>
        <p className="text-[#4A4A4A] text-xs mt-2">Entre em contato com o administrador.</p>
      </div>
    </main>
  );

  if (!prof) return (
    <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
    </main>
  );

  return (
    <main className="min-h-screen bg-[#0A0A0A] px-4 py-16">
      <div className="w-full max-w-md mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10">
          <Image src="/logo_tmc.png" alt="TMC" width={48} height={30} className="object-contain [filter:invert(1)]" />
          <span className="w-px h-6 bg-white/20" />
          <Image src="/marcos-cunha-fight-team.png" alt="MC Fight Team" width={36} height={36} className="object-contain" />
        </div>

        {/* Nome do professor */}
        <span className="text-xs font-semibold tracking-[0.3em] uppercase text-[#4A4A4A]">
          {prof.parceiroNome ? "Área das professoras" : "Área do professor"}
        </span>
        <h1 className="mt-2 text-3xl font-black text-white tracking-tight">
          {prof.parceiroNome ? `${prof.nome} e ${prof.parceiroNome}` : prof.nome}
        </h1>

        {/* Graduação — professor */}
        <div className="mt-8">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A] mb-3">
            {prof.parceiro ? `Graduação de ${prof.nome}` : "Sua graduação"}
          </p>
          <FaixaSelector
            faixas={FAIXAS_PROFESSOR}
            faixaSel={faixaProf}
            grauSel={grauProf}
            onFaixa={setFaixaProf}
            onGrau={setGrauProf}
          />
        </div>

        {/* Graduação — parceiro */}
        {prof.parceiro && (
          <div className="mt-8">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A] mb-3">
              Graduação de {prof.parceiro.nome}
            </p>
            <FaixaSelector
              faixas={FAIXAS_PROFESSOR}
              faixaSel={faixaParceiro}
              grauSel={grauParceiro}
              onFaixa={setFaixaParceiro}
              onGrau={setGrauParceiro}
            />
          </div>
        )}

        {/* Lista de alunos */}
        <div className="mt-10 border-t border-[#1a1a1a] pt-8">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A]">
              Alunos graduados
            </p>
            <span className="text-xs text-[#4A4A4A]">{alunos.length} aluno{alunos.length !== 1 ? "s" : ""}</span>
          </div>

          {alunos.length > 0 && (
            <div className="space-y-2 mb-6">
              {alunos.map((a, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-[#111111] border border-[#1a1a1a]">
                  <div>
                    <p className="text-white text-sm font-semibold">{a.nome}</p>
                    <p className="text-[#8A8A8A] text-xs">{a.faixa} · {a.grau}</p>
                    {a.dataGraduacao && (
                      <p className="text-[#4A4A4A] text-[10px] mt-0.5">
                        {new Date(a.dataGraduacao + "T12:00:00").toLocaleDateString("pt-BR")}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {a.status === "aprovado" && (
                      <span className="text-[10px] text-green-400 font-semibold tracking-widest uppercase">Aprovado</span>
                    )}
                    {a.status !== "aprovado" && (
                      <button onClick={() => removerAluno(i)} className="text-[#4A4A4A] hover:text-red-400 text-xs transition-colors">
                        Remover
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Form novo aluno */}
          <div className="space-y-4 bg-[#0D0D0D] border border-[#1a1a1a] p-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#4A4A4A]">+ Novo aluno</p>
            <input
              type="text"
              value={nomeAluno}
              onChange={(e) => setNomeAluno(e.target.value)}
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
            <button
              type="button"
              onClick={adicionarAluno}
              disabled={!nomeAluno || !faixaAluno || !grauAluno || !dataGraduacao}
              className="w-full py-3 border border-white/30 text-white text-xs font-bold tracking-widest uppercase disabled:opacity-30 hover:border-white transition-colors"
            >
              + Adicionar à lista
            </button>
          </div>
        </div>

        {erro && <p className="mt-4 text-red-400 text-xs">{erro}</p>}

        {/* Salvar */}
        <button
          type="button"
          onClick={salvar}
          disabled={salvando}
          className="mt-6 w-full py-4 bg-white text-[#0A0A0A] text-sm font-bold tracking-widest uppercase disabled:opacity-50 hover:bg-[#E5E5E5] transition-colors"
        >
          {salvando ? "Salvando..." : salvo ? "✓ Salvo!" : "Salvar alterações"}
        </button>
        <p className="mt-3 text-[10px] text-[#4A4A4A] text-center">
          Alunos aprovados pelo admin não podem ser removidos.
        </p>
      </div>
    </main>
  );
}
