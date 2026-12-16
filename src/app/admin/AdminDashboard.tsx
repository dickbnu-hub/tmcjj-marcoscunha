"use client";
import { useState, useEffect, useCallback } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Agendamento {
  id: number;
  nome: string;
  whatsapp: string;
  email: string | null;
  data: string;
  horario: string;
  status: string;
  turma: { nome: string };
  professor: { nome: string };
}

interface TurmaAdmin {
  id: number;
  nome: string;
  dias: number[];
  horarios: string[];
  vagasMax: number;
  professorId: number;
  professorNome: string;
}

interface ProfessorAdmin {
  id: number;
  nome: string;
  apelido: string | null;
  faixa: string;
  grau: number | null;
  whatsapp: string;
  cpf: string | null;
  destaque: boolean;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const STATUS_LABELS: Record<string, string> = {
  pendente: "Pendente",
  confirmado: "Confirmado",
  cancelado: "Cancelado",
};

const STATUS_COLORS: Record<string, string> = {
  pendente: "bg-yellow-50 text-yellow-700 border-yellow-200",
  confirmado: "bg-green-50 text-green-700 border-green-200",
  cancelado: "bg-red-50 text-red-700 border-red-200",
};

const DIAS_LABELS: Record<number, string> = {
  1: "Seg", 2: "Ter", 3: "Qua", 4: "Qui", 5: "Sex", 6: "Sáb",
};

function dataHoje() {
  return new Date().toISOString().split("T")[0];
}

// ─── Tab: Agendamentos ────────────────────────────────────────────────────────

function TabAgendamentos({ turmas, professores }: { turmas: TurmaAdmin[]; professores: ProfessorAdmin[] }) {
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroData, setFiltroData] = useState(dataHoje());
  const [filtroTurmaId, setFiltroTurmaId] = useState("");
  const [filtroProfId, setFiltroProfId] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [novoStatus, setNovoStatus] = useState("");

  const carregar = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filtroData) params.set("data", filtroData);
    if (filtroTurmaId) params.set("turmaId", filtroTurmaId);
    if (filtroProfId) params.set("professorId", filtroProfId);
    if (filtroStatus) params.set("status", filtroStatus);
    const res = await fetch(`/api/admin/agendamentos?${params}`);
    if (res.ok) setAgendamentos(await res.json());
    setLoading(false);
  }, [filtroData, filtroTurmaId, filtroProfId, filtroStatus]);

  useEffect(() => { carregar(); }, [carregar]);

  const atualizarStatus = async (id: number, status: string) => {
    await fetch(`/api/admin/agendamentos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setEditandoId(null);
    carregar();
  };

  const excluir = async (id: number) => {
    if (!confirm("Excluir este agendamento?")) return;
    await fetch(`/api/admin/agendamentos/${id}`, { method: "DELETE" });
    carregar();
  };

  const total = agendamentos.length;
  const confirmados = agendamentos.filter((a) => a.status === "confirmado").length;
  const pendentes = agendamentos.filter((a) => a.status === "pendente").length;

  return (
    <div>
      {/* Resumo */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[{ label: "Total", value: total }, { label: "Confirmados", value: confirmados }, { label: "Pendentes", value: pendentes }].map((s) => (
          <div key={s.label} className="bg-white p-5 border border-[#E5E5E5]">
            <p className="text-xs font-bold tracking-widest uppercase text-[#8A8A8A]">{s.label}</p>
            <p className="text-3xl font-black mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="bg-white border border-[#E5E5E5] p-5 mb-6">
        <p className="text-xs font-bold tracking-widest uppercase text-[#8A8A8A] mb-4">Filtros</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-xs text-[#4A4A4A] mb-1 block">Data</label>
            <input type="date" value={filtroData} onChange={(e) => setFiltroData(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" />
          </div>
          <div>
            <label className="text-xs text-[#4A4A4A] mb-1 block">Turma</label>
            <select value={filtroTurmaId} onChange={(e) => setFiltroTurmaId(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A] appearance-none">
              <option value="">Todas</option>
              {turmas.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-[#4A4A4A] mb-1 block">Professor</label>
            <select value={filtroProfId} onChange={(e) => setFiltroProfId(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A] appearance-none">
              <option value="">Todos</option>
              {professores.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-[#4A4A4A] mb-1 block">Status</label>
            <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A] appearance-none">
              <option value="">Todos</option>
              <option value="pendente">Pendente</option>
              <option value="confirmado">Confirmado</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-white border border-[#E5E5E5] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-[#8A8A8A] text-sm">Carregando...</div>
        ) : agendamentos.length === 0 ? (
          <div className="p-12 text-center text-[#8A8A8A] text-sm">Nenhum agendamento encontrado.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-[#E5E5E5] bg-[#F2F2F2]">
                <tr>
                  {["Nome", "Contato", "Turma", "Professor", "Data", "Horário", "Status", ""].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-bold tracking-widest uppercase text-[#4A4A4A]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {agendamentos.map((ag) => (
                  <tr key={ag.id} className="border-b border-[#F2F2F2] hover:bg-[#FAFAFA] transition-colors">
                    <td className="px-4 py-3 font-medium">{ag.nome}</td>
                    <td className="px-4 py-3 text-[#4A4A4A]">
                      <a href={`https://wa.me/${ag.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {ag.whatsapp}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-[#4A4A4A]">{ag.turma.nome}</td>
                    <td className="px-4 py-3 text-[#4A4A4A]">{ag.professor.nome}</td>
                    <td className="px-4 py-3 text-[#4A4A4A]">{ag.data.split("-").reverse().join("/")}</td>
                    <td className="px-4 py-3 font-medium">{ag.horario}</td>
                    <td className="px-4 py-3">
                      {editandoId === ag.id ? (
                        <div className="flex gap-2">
                          <select defaultValue={ag.status} onChange={(e) => setNovoStatus(e.target.value)}
                            className="px-2 py-1 border border-[#E5E5E5] text-xs">
                            <option value="pendente">Pendente</option>
                            <option value="confirmado">Confirmado</option>
                            <option value="cancelado">Cancelado</option>
                          </select>
                          <button onClick={() => atualizarStatus(ag.id, novoStatus || ag.status)}
                            className="px-2 py-1 bg-[#0A0A0A] text-white text-xs">Ok</button>
                        </div>
                      ) : (
                        <button onClick={() => { setEditandoId(ag.id); setNovoStatus(ag.status); }}
                          className={`px-2 py-1 border text-xs rounded-sm ${STATUS_COLORS[ag.status] ?? ""}`}>
                          {STATUS_LABELS[ag.status] ?? ag.status}
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => excluir(ag.id)}
                        className="text-[#8A8A8A] hover:text-red-600 transition-colors text-xs uppercase tracking-widest">
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Tab: Cronograma ──────────────────────────────────────────────────────────

function TabCronograma({ professores }: { professores: ProfessorAdmin[] }) {
  const [turmas, setTurmas] = useState<TurmaAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Partial<TurmaAdmin>>({});
  const [novaForm, setNovaForm] = useState(false);
  const [novaTurma, setNovaTurma] = useState({ nome: "", dias: [] as number[], horarios: "", vagasMax: 3, professorId: 0 });
  const [salvando, setSalvando] = useState(false);
  const [msg, setMsg] = useState("");

  const carregar = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/turmas");
    if (res.ok) setTurmas(await res.json());
    setLoading(false);
  };

  useEffect(() => { carregar(); }, []);

  const iniciarEdicao = (t: TurmaAdmin) => {
    setEditandoId(t.id);
    setDraft({ nome: t.nome, dias: [...t.dias], horarios: [...t.horarios], vagasMax: t.vagasMax, professorId: t.professorId });
  };

  const salvar = async (id: number) => {
    setSalvando(true);
    const body = {
      nome: draft.nome,
      dias: draft.dias,
      horarios: typeof draft.horarios === "string"
        ? (draft.horarios as string).split(",").map((h) => h.trim()).filter(Boolean)
        : draft.horarios,
      vagasMax: draft.vagasMax,
      professorId: draft.professorId,
    };
    const res = await fetch(`/api/admin/turmas/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSalvando(false);
    if (res.ok) { setEditandoId(null); setMsg("Salvo!"); setTimeout(() => setMsg(""), 2000); carregar(); }
  };

  const excluir = async (id: number) => {
    if (!confirm("Excluir turma e todos os agendamentos dela?")) return;
    await fetch(`/api/admin/turmas/${id}`, { method: "DELETE" });
    carregar();
  };

  const criarTurma = async () => {
    if (!novaTurma.nome || !novaTurma.professorId) return;
    setSalvando(true);
    const body = {
      nome: novaTurma.nome,
      dias: novaTurma.dias,
      horarios: novaTurma.horarios.split(",").map((h) => h.trim()).filter(Boolean),
      vagasMax: novaTurma.vagasMax,
      professorId: novaTurma.professorId,
    };
    const res = await fetch("/api/admin/turmas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSalvando(false);
    if (res.ok) { setNovaForm(false); setNovaTurma({ nome: "", dias: [], horarios: "", vagasMax: 3, professorId: 0 }); setMsg("Turma criada!"); setTimeout(() => setMsg(""), 2000); carregar(); }
  };

  const toggleDia = (dias: number[], dia: number, set: (d: number[]) => void) => {
    set(dias.includes(dia) ? dias.filter((d) => d !== dia) : [...dias, dia].sort());
  };

  if (loading) return <div className="p-12 text-center text-[#8A8A8A] text-sm">Carregando...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-xs text-[#8A8A8A]">{turmas.length} turmas cadastradas</p>
        <div className="flex items-center gap-4">
          {msg && <span className="text-xs text-green-600 font-medium">{msg}</span>}
          <button onClick={() => setNovaForm(!novaForm)}
            className="px-4 py-2 bg-[#0A0A0A] text-white text-xs font-bold tracking-widest uppercase hover:bg-[#333]">
            + Nova turma
          </button>
        </div>
      </div>

      {/* Form nova turma */}
      {novaForm && (
        <div className="bg-white border border-[#0A0A0A] p-5 mb-6">
          <p className="text-xs font-bold tracking-widest uppercase text-[#8A8A8A] mb-4">Nova turma</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="text-xs text-[#4A4A4A] mb-1 block">Nome</label>
              <input value={novaTurma.nome} onChange={(e) => setNovaTurma({ ...novaTurma, nome: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" placeholder="ex: Iniciante" />
            </div>
            <div>
              <label className="text-xs text-[#4A4A4A] mb-1 block">Horários (vírgula)</label>
              <input value={novaTurma.horarios} onChange={(e) => setNovaTurma({ ...novaTurma, horarios: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" placeholder="06:00, 20:00" />
            </div>
            <div>
              <label className="text-xs text-[#4A4A4A] mb-1 block">Professor</label>
              <select value={novaTurma.professorId} onChange={(e) => setNovaTurma({ ...novaTurma, professorId: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A] appearance-none">
                <option value={0}>Selecionar...</option>
                {professores.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-[#4A4A4A] mb-1 block">Vagas máx.</label>
              <input type="number" value={novaTurma.vagasMax} onChange={(e) => setNovaTurma({ ...novaTurma, vagasMax: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" min={1} />
            </div>
            <div className="sm:col-span-2 lg:col-span-2">
              <label className="text-xs text-[#4A4A4A] mb-2 block">Dias da semana</label>
              <div className="flex flex-wrap gap-2">
                {[1,2,3,4,5,6].map((d) => (
                  <button key={d} type="button"
                    onClick={() => toggleDia(novaTurma.dias, d, (dias) => setNovaTurma({ ...novaTurma, dias }))}
                    className={`px-3 py-1 text-xs font-bold border transition-colors ${novaTurma.dias.includes(d) ? "bg-[#0A0A0A] text-white border-[#0A0A0A]" : "bg-white text-[#4A4A4A] border-[#E5E5E5]"}`}>
                    {DIAS_LABELS[d]}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={criarTurma} disabled={salvando}
              className="px-4 py-2 bg-[#0A0A0A] text-white text-xs font-bold tracking-widest uppercase disabled:opacity-50">
              {salvando ? "Salvando..." : "Criar"}
            </button>
            <button onClick={() => setNovaForm(false)}
              className="px-4 py-2 border border-[#E5E5E5] text-xs text-[#4A4A4A] tracking-widest uppercase hover:border-[#0A0A0A]">
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Lista de turmas */}
      <div className="space-y-3">
        {turmas.map((t) => (
          <div key={t.id} className="bg-white border border-[#E5E5E5]">
            {editandoId === t.id ? (
              <div className="p-5">
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="text-xs text-[#4A4A4A] mb-1 block">Nome</label>
                    <input value={draft.nome ?? ""} onChange={(e) => setDraft({ ...draft, nome: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" />
                  </div>
                  <div>
                    <label className="text-xs text-[#4A4A4A] mb-1 block">Horários (vírgula)</label>
                    <input
                      value={Array.isArray(draft.horarios) ? (draft.horarios as string[]).join(", ") : draft.horarios ?? ""}
                      onChange={(e) => setDraft({ ...draft, horarios: e.target.value as unknown as string[] })}
                      className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" />
                  </div>
                  <div>
                    <label className="text-xs text-[#4A4A4A] mb-1 block">Professor</label>
                    <select value={draft.professorId ?? ""} onChange={(e) => setDraft({ ...draft, professorId: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A] appearance-none">
                      {professores.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-[#4A4A4A] mb-1 block">Vagas máx.</label>
                    <input type="number" value={draft.vagasMax ?? 3} onChange={(e) => setDraft({ ...draft, vagasMax: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" min={1} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs text-[#4A4A4A] mb-2 block">Dias da semana</label>
                    <div className="flex flex-wrap gap-2">
                      {[1,2,3,4,5,6].map((d) => (
                        <button key={d} type="button"
                          onClick={() => toggleDia(draft.dias ?? [], d, (dias) => setDraft({ ...draft, dias }))}
                          className={`px-3 py-1 text-xs font-bold border transition-colors ${(draft.dias ?? []).includes(d) ? "bg-[#0A0A0A] text-white border-[#0A0A0A]" : "bg-white text-[#4A4A4A] border-[#E5E5E5]"}`}>
                          {DIAS_LABELS[d]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => salvar(t.id)} disabled={salvando}
                    className="px-4 py-2 bg-[#0A0A0A] text-white text-xs font-bold tracking-widest uppercase disabled:opacity-50">
                    {salvando ? "Salvando..." : "Salvar"}
                  </button>
                  <button onClick={() => setEditandoId(null)}
                    className="px-4 py-2 border border-[#E5E5E5] text-xs text-[#4A4A4A] tracking-widest uppercase hover:border-[#0A0A0A]">
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-6 min-w-0">
                  <div className="min-w-0">
                    <p className="font-bold text-sm">{t.nome}</p>
                    <p className="text-xs text-[#8A8A8A] mt-0.5">{t.professorNome}</p>
                  </div>
                  <div className="hidden sm:flex flex-wrap gap-1">
                    {t.dias.map((d) => (
                      <span key={d} className="px-2 py-0.5 bg-[#F2F2F2] text-xs font-bold">{DIAS_LABELS[d]}</span>
                    ))}
                  </div>
                  <div className="hidden lg:flex flex-wrap gap-1">
                    {t.horarios.map((h) => (
                      <span key={h} className="px-2 py-0.5 border border-[#E5E5E5] text-xs">{h}</span>
                    ))}
                  </div>
                  <span className="text-xs text-[#8A8A8A] shrink-0">{t.vagasMax} vagas</span>
                </div>
                <div className="flex gap-3 shrink-0">
                  <button onClick={() => iniciarEdicao(t)}
                    className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A] hover:text-[#555]">
                    Editar
                  </button>
                  <button onClick={() => excluir(t.id)}
                    className="text-xs uppercase tracking-widest text-[#8A8A8A] hover:text-red-600">
                    Excluir
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Professores ─────────────────────────────────────────────────────────

function TabProfessores({ onRefresh }: { onRefresh: () => void }) {
  const [professores, setProfessores] = useState<ProfessorAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Partial<ProfessorAdmin>>({});
  const [novaForm, setNovaForm] = useState(false);
  const [novoProf, setNovoProf] = useState({ nome: "", apelido: "", faixa: "Branca", grau: "", whatsapp: "", cpf: "" });
  const [salvando, setSalvando] = useState(false);
  const [msg, setMsg] = useState("");

  const carregar = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/professores");
    if (res.ok) setProfessores(await res.json());
    setLoading(false);
  };

  useEffect(() => { carregar(); }, []);

  const salvar = async (id: number) => {
    setSalvando(true);
    const res = await fetch(`/api/admin/professores/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    setSalvando(false);
    if (res.ok) { setEditandoId(null); setMsg("Salvo!"); setTimeout(() => setMsg(""), 2000); carregar(); onRefresh(); }
  };

  const excluir = async (id: number) => {
    if (!confirm("Excluir professor? Turmas vinculadas perderão a referência.")) return;
    await fetch(`/api/admin/professores/${id}`, { method: "DELETE" });
    carregar();
    onRefresh();
  };

  const criar = async () => {
    if (!novoProf.nome) return;
    setSalvando(true);
    const res = await fetch("/api/admin/professores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novoProf),
    });
    setSalvando(false);
    if (res.ok) { setNovaForm(false); setNovoProf({ nome: "", apelido: "", faixa: "Branca", grau: "", whatsapp: "", cpf: "" }); setMsg("Professor criado!"); setTimeout(() => setMsg(""), 2000); carregar(); onRefresh(); }
  };

  if (loading) return <div className="p-12 text-center text-[#8A8A8A] text-sm">Carregando...</div>;

  const faixas = ["Branca", "Cinza", "Amarela", "Laranja", "Verde", "Azul", "Roxa", "Marrom", "Preta", "Coral", "Vermelha"];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-xs text-[#8A8A8A]">{professores.length} professores</p>
        <div className="flex items-center gap-4">
          {msg && <span className="text-xs text-green-600 font-medium">{msg}</span>}
          <button onClick={() => setNovaForm(!novaForm)}
            className="px-4 py-2 bg-[#0A0A0A] text-white text-xs font-bold tracking-widest uppercase hover:bg-[#333]">
            + Novo professor
          </button>
        </div>
      </div>

      {/* Form novo professor */}
      {novaForm && (
        <div className="bg-white border border-[#0A0A0A] p-5 mb-6">
          <p className="text-xs font-bold tracking-widest uppercase text-[#8A8A8A] mb-4">Novo professor</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="text-xs text-[#4A4A4A] mb-1 block">Nome *</label>
              <input value={novoProf.nome} onChange={(e) => setNovoProf({ ...novoProf, nome: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" placeholder="Nome completo" />
            </div>
            <div>
              <label className="text-xs text-[#4A4A4A] mb-1 block">Apelido</label>
              <input value={novoProf.apelido} onChange={(e) => setNovoProf({ ...novoProf, apelido: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" placeholder='ex: "Kibe"' />
            </div>
            <div>
              <label className="text-xs text-[#4A4A4A] mb-1 block">WhatsApp</label>
              <input value={novoProf.whatsapp} onChange={(e) => setNovoProf({ ...novoProf, whatsapp: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" placeholder="5547999999999" />
            </div>
            <div>
              <label className="text-xs text-[#4A4A4A] mb-1 block">Faixa</label>
              <select value={novoProf.faixa} onChange={(e) => setNovoProf({ ...novoProf, faixa: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A] appearance-none">
                {faixas.map((f) => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-[#4A4A4A] mb-1 block">Grau (1–4)</label>
              <input type="number" min={1} max={4} value={novoProf.grau} onChange={(e) => setNovoProf({ ...novoProf, grau: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" />
            </div>
            <div>
              <label className="text-xs text-[#4A4A4A] mb-1 block">CPF (senha do professor)</label>
              <input value={novoProf.cpf} onChange={(e) => setNovoProf({ ...novoProf, cpf: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" placeholder="000.000.000-00" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={criar} disabled={salvando}
              className="px-4 py-2 bg-[#0A0A0A] text-white text-xs font-bold tracking-widest uppercase disabled:opacity-50">
              {salvando ? "Salvando..." : "Criar"}
            </button>
            <button onClick={() => setNovaForm(false)}
              className="px-4 py-2 border border-[#E5E5E5] text-xs text-[#4A4A4A] tracking-widest uppercase hover:border-[#0A0A0A]">
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Lista */}
      <div className="space-y-3">
        {professores.map((p) => (
          <div key={p.id} className="bg-white border border-[#E5E5E5]">
            {editandoId === p.id ? (
              <div className="p-5">
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="text-xs text-[#4A4A4A] mb-1 block">Nome</label>
                    <input value={draft.nome ?? ""} onChange={(e) => setDraft({ ...draft, nome: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" />
                  </div>
                  <div>
                    <label className="text-xs text-[#4A4A4A] mb-1 block">Apelido</label>
                    <input value={draft.apelido ?? ""} onChange={(e) => setDraft({ ...draft, apelido: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" />
                  </div>
                  <div>
                    <label className="text-xs text-[#4A4A4A] mb-1 block">WhatsApp</label>
                    <input value={draft.whatsapp ?? ""} onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" />
                  </div>
                  <div>
                    <label className="text-xs text-[#4A4A4A] mb-1 block">Faixa</label>
                    <select value={draft.faixa ?? ""} onChange={(e) => setDraft({ ...draft, faixa: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A] appearance-none">
                      {faixas.map((f) => <option key={f}>{f}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-[#4A4A4A] mb-1 block">Grau (1–4)</label>
                    <input type="number" min={1} max={4} value={draft.grau ?? ""} onChange={(e) => setDraft({ ...draft, grau: parseInt(e.target.value) || undefined })}
                      className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" />
                  </div>
                  <div>
                    <label className="text-xs text-[#4A4A4A] mb-1 block">CPF (senha do professor)</label>
                    <input value={(draft as ProfessorAdmin).cpf ?? ""} onChange={(e) => setDraft({ ...draft, cpf: e.target.value } as Partial<ProfessorAdmin>)}
                      className="w-full px-3 py-2 border border-[#E5E5E5] text-sm focus:outline-none focus:border-[#0A0A0A]" placeholder="000.000.000-00" />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => salvar(p.id)} disabled={salvando}
                    className="px-4 py-2 bg-[#0A0A0A] text-white text-xs font-bold tracking-widest uppercase disabled:opacity-50">
                    {salvando ? "Salvando..." : "Salvar"}
                  </button>
                  <button onClick={() => setEditandoId(null)}
                    className="px-4 py-2 border border-[#E5E5E5] text-xs text-[#4A4A4A] tracking-widest uppercase hover:border-[#0A0A0A]">
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-6 min-w-0">
                  <div className="min-w-0">
                    <p className="font-bold text-sm">{p.nome}{p.apelido ? <span className="text-[#8A8A8A] font-normal"> &quot;{p.apelido}&quot;</span> : null}</p>
                    <p className="text-xs text-[#8A8A8A] mt-0.5">
                      Faixa {p.faixa}{p.grau ? ` ${p.grau}° grau` : ""} {p.destaque ? "· Fundador" : ""}
                    </p>
                  </div>
                  <p className="hidden sm:block text-xs text-[#4A4A4A]">{p.whatsapp || <span className="text-[#E5E5E5]">Sem WhatsApp</span>}</p>
                  <p className="hidden md:block text-xs text-[#4A4A4A]">CPF: {p.cpf || <span className="text-[#E5E5E5]">não cadastrado</span>}</p>
                </div>
                <div className="flex gap-3 shrink-0">
                  <button onClick={() => { setEditandoId(p.id); setDraft({ nome: p.nome, apelido: p.apelido ?? "", faixa: p.faixa, grau: p.grau ?? undefined, whatsapp: p.whatsapp, cpf: p.cpf ?? "" } as Partial<ProfessorAdmin>); }}
                    className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A] hover:text-[#555]">
                    Editar
                  </button>
                  <button onClick={() => excluir(p.id)}
                    className="text-xs uppercase tracking-widest text-[#8A8A8A] hover:text-red-600">
                    Excluir
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Graduações ──────────────────────────────────────────────────────────

interface GraduacaoAdmin {
  id: number;
  nomeAluno: string;
  faixa: string;
  grau: number | null;
  dataGraduacao: string | null;
  status: string;
  publicada: boolean;
  professor: { id: number; nome: string };
  criadoEm: string;
}

interface ProfToken {
  id: number;
  nome: string;
  parceiroNome: string | null;
  faixa: string;
  grau: number | null;
  token: string | null;
}

const STATUS_GRAD: Record<string, string> = {
  pendente: "Pendente",
  aprovado: "Aprovado",
  rejeitado: "Rejeitado",
};
const STATUS_GRAD_COR: Record<string, string> = {
  pendente: "bg-yellow-50 text-yellow-700 border-yellow-200",
  aprovado: "bg-green-50 text-green-700 border-green-200",
  rejeitado: "bg-red-50 text-red-700 border-red-200",
};

const FAIXAS_GRAD = [
  "Faixa Branca", "Faixa Azul", "Faixa Roxa", "Faixa Marrom", "Faixa Preta",
  "Faixa Cinza e Branca", "Faixa Cinza", "Faixa Cinza e Preta",
  "Faixa Amarela e Branca", "Faixa Amarela", "Faixa Amarela e Preta",
  "Faixa Laranja e Branca", "Faixa Laranja", "Faixa Laranja e Preta",
  "Faixa Verde e Branca", "Faixa Verde", "Faixa Verde e Preta",
];

function TabGraduacoes() {
  const [graduacoes, setGraduacoes] = useState<GraduacaoAdmin[]>([]);
  const [links, setLinks] = useState<ProfToken[]>([]);
  const [loading, setLoading] = useState(true);
  const [gerandoLinks, setGerandoLinks] = useState(false);
  const [copiado, setCopiado] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<{ nomeAluno: string; faixa: string; grau: string; dataGraduacao: string }>({ nomeAluno: "", faixa: "", grau: "", dataGraduacao: "" });
  const [selecionados, setSelecionados] = useState<Set<number>>(new Set());
  const [aprovandoTodos, setAprovandoTodos] = useState(false);

  const BASE_URL = typeof window !== "undefined" ? window.location.origin : "";

  const carregar = async () => {
    setLoading(true);
    const [rg, rl] = await Promise.all([
      fetch("/api/admin/graduacoes"),
      fetch("/api/admin/professores/token"),
    ]);
    if (rg.ok) setGraduacoes(await rg.json());
    if (rl.ok) setLinks(await rl.json());
    setLoading(false);
  };

  useEffect(() => { carregar(); }, []);

  const gerarLinks = async () => {
    setGerandoLinks(true);
    const res = await fetch("/api/admin/professores/token", { method: "POST" });
    if (res.ok) {
      setLinks(await res.json());
    } else {
      const err = await res.text();
      setMsg(`Erro ${res.status}: ${err}`);
      setTimeout(() => setMsg(""), 5000);
    }
    setGerandoLinks(false);
  };

  const copiar = (token: string, id: number) => {
    navigator.clipboard.writeText(`${BASE_URL}/professor/${token}`);
    setCopiado(id);
    setTimeout(() => setCopiado(null), 2000);
  };

  // Atualiza estado local sem recarregar tudo (evita piscar)
  const mudarStatus = async (id: number, status: string) => {
    setGraduacoes((prev) => prev.map((g) => g.id === id ? { ...g, status } : g));
    await fetch(`/api/admin/graduacoes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setMsg(status === "aprovado" ? "Aprovado!" : "Rejeitado.");
    setTimeout(() => setMsg(""), 2000);
  };

  const togglePublicada = async (id: number, publicada: boolean) => {
    setGraduacoes((prev) => prev.map((g) => g.id === id ? { ...g, publicada } : g));
    await fetch(`/api/admin/graduacoes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publicada }),
    });
    setMsg(publicada ? "Publicado no site!" : "Removido do site.");
    setTimeout(() => setMsg(""), 2000);
  };

  const excluir = async (id: number) => {
    if (!confirm("Excluir esta graduação?")) return;
    setGraduacoes((prev) => prev.filter((g) => g.id !== id));
    setSelecionados((prev) => { const s = new Set(prev); s.delete(id); return s; });
    await fetch(`/api/admin/graduacoes/${id}`, { method: "DELETE" });
  };

  const abrirEdicao = (g: GraduacaoAdmin) => {
    setEditandoId(g.id);
    setEditDraft({
      nomeAluno: g.nomeAluno,
      faixa: g.faixa,
      grau: g.grau !== null ? String(g.grau) : "",
      dataGraduacao: g.dataGraduacao ? g.dataGraduacao.substring(0, 10) : "",
    });
  };

  const salvarEdicao = async (id: number) => {
    const grauNum = editDraft.grau === "" ? null : parseInt(editDraft.grau);
    setGraduacoes((prev) => prev.map((g) => g.id === id
      ? { ...g, nomeAluno: editDraft.nomeAluno, faixa: editDraft.faixa, grau: grauNum, dataGraduacao: editDraft.dataGraduacao || null }
      : g));
    await fetch(`/api/admin/graduacoes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nomeAluno: editDraft.nomeAluno,
        faixa: editDraft.faixa,
        grau: editDraft.grau === "" ? null : editDraft.grau,
        dataGraduacao: editDraft.dataGraduacao || null,
      }),
    });
    setEditandoId(null);
    setMsg("Atualizado!");
    setTimeout(() => setMsg(""), 2000);
  };

  const aprovarTodos = async () => {
    const pend = graduacoes.filter((g) => g.status === "pendente");
    if (!pend.length) return;
    if (!confirm(`Aprovar ${pend.length} graduação(ões) pendente(s)?`)) return;
    setAprovandoTodos(true);
    setGraduacoes((prev) => prev.map((g) => g.status === "pendente" ? { ...g, status: "aprovado" } : g));
    await Promise.all(pend.map((g) =>
      fetch(`/api/admin/graduacoes/${g.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "aprovado" }),
      })
    ));
    setAprovandoTodos(false);
    setMsg(`${pend.length} aprovado(s)!`);
    setTimeout(() => setMsg(""), 3000);
  };

  const toggleSelecionado = (id: number) => {
    setSelecionados((prev) => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  };

  const selecionarAprovados = () => {
    setSelecionados(new Set(graduacoes.filter((g) => g.status === "aprovado").map((g) => g.id)));
  };

  const imprimirSelecionados = () => {
    if (!selecionados.size) return;
    window.open(`/admin/certificados/imprimir?ids=${[...selecionados].join(",")}`, "_blank");
  };

  const pendentes = graduacoes.filter((g) => g.status === "pendente").length;
  const aprovados = graduacoes.filter((g) => g.status === "aprovado").length;

  if (loading) return <div className="p-12 text-center text-[#8A8A8A] text-sm">Carregando...</div>;

  return (
    <div className="space-y-10">
      {/* Resumo */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total", value: graduacoes.length },
          { label: "Pendentes", value: pendentes },
          { label: "Aprovados", value: aprovados },
        ].map((s) => (
          <div key={s.label} className="bg-white p-5 border border-[#E5E5E5]">
            <p className="text-xs font-bold tracking-widest uppercase text-[#8A8A8A]">{s.label}</p>
            <p className="text-3xl font-black mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Links dos professores */}
      <div className="bg-white border border-[#E5E5E5]">
        <div className="px-5 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
          <p className="text-xs font-bold tracking-widest uppercase text-[#4A4A4A]">Links dos Professores</p>
          <div className="flex items-center gap-4">
            {msg && <span className="text-xs text-green-600 font-medium">{msg}</span>}
            <button
              onClick={gerarLinks}
              disabled={gerandoLinks}
              className="px-4 py-2 bg-[#0A0A0A] text-white text-xs font-bold tracking-widest uppercase hover:bg-[#333] disabled:opacity-50"
            >
              {gerandoLinks ? "Gerando..." : "Gerar links"}
            </button>
          </div>
        </div>
        <div className="divide-y divide-[#F2F2F2]">
          {links.filter((p) => p.token).map((p) => (
            <div key={p.id} className="px-5 py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">
                  {p.parceiroNome ? `${p.nome} e ${p.parceiroNome}` : p.nome}
                </p>
                <p className="text-xs text-[#8A8A8A]">{p.faixa}{p.grau ? ` · ${p.grau}° grau` : ""}</p>
              </div>
              <div className="flex items-center gap-3">
                <code className="text-[10px] text-[#8A8A8A] hidden lg:block truncate max-w-[200px]">
                  /professor/{p.token}
                </code>
                <button
                  onClick={() => copiar(p.token!, p.id)}
                  className="px-3 py-1.5 border border-[#E5E5E5] text-xs font-bold tracking-widest uppercase hover:border-[#0A0A0A] transition-colors"
                >
                  {copiado === p.id ? "✓ Copiado" : "Copiar link"}
                </button>
              </div>
            </div>
          ))}
          {links.filter((p) => p.token).length === 0 && (
            <p className="px-5 py-6 text-sm text-[#8A8A8A]">
              Clique em &quot;Gerar links&quot; para criar os links individuais de cada professor.
            </p>
          )}
        </div>
      </div>

      {/* Imprimir por Professor */}
      {aprovados > 0 && (() => {
        const porProf = graduacoes
          .filter((g) => g.status === "aprovado")
          .reduce((acc, g) => {
            const k = g.professor.id;
            if (!acc[k]) acc[k] = { nome: g.professor.nome, ids: [] };
            acc[k].ids.push(g.id);
            return acc;
          }, {} as Record<number, { nome: string; ids: number[] }>);
        const grupos = Object.values(porProf).sort((a, b) => a.nome.localeCompare(b.nome));
        const todosIds = graduacoes.filter((g) => g.status === "aprovado").map((g) => g.id);
        return (
          <div className="bg-white border border-[#E5E5E5]">
            <div className="px-5 py-4 border-b border-[#E5E5E5] flex items-center justify-between gap-3">
              <p className="text-xs font-bold tracking-widest uppercase text-[#4A4A4A]">Imprimir Certificados por Professor</p>
              <button
                onClick={() => window.open(`/admin/certificados/imprimir?ids=${todosIds.join(",")}`, "_blank")}
                className="px-3 py-1.5 border border-[#E5E5E5] text-xs text-[#4A4A4A] tracking-widest uppercase hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
              >
                Imprimir todos ({todosIds.length})
              </button>
            </div>
            <div className="divide-y divide-[#F2F2F2]">
              {grupos.map((g) => (
                <div key={g.nome} className="px-5 py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold">{g.nome}</p>
                    <p className="text-xs text-[#8A8A8A]">{g.ids.length} certificado{g.ids.length !== 1 ? "s" : ""} aprovado{g.ids.length !== 1 ? "s" : ""}</p>
                  </div>
                  <button
                    onClick={() => window.open(`/admin/certificados/imprimir?ids=${g.ids.join(",")}`, "_blank")}
                    className="px-4 py-2 bg-[#0A0A0A] text-white text-xs font-bold tracking-widest uppercase hover:bg-[#333]"
                  >
                    Imprimir ({g.ids.length})
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Lista de graduações */}
      <div className="bg-white border border-[#E5E5E5]">
        <div className="px-5 py-4 border-b border-[#E5E5E5] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-bold tracking-widest uppercase text-[#4A4A4A]">Graduações submetidas</p>
          <div className="flex flex-wrap items-center gap-2">
            {msg && <span className="text-xs text-green-600 font-medium">{msg}</span>}
            {pendentes > 0 && (
              <button onClick={aprovarTodos} disabled={aprovandoTodos}
                className="px-3 py-1.5 bg-green-700 text-white text-xs font-bold tracking-widest uppercase hover:bg-green-800 disabled:opacity-50">
                {aprovandoTodos ? "Aprovando..." : `Aprovar todos (${pendentes})`}
              </button>
            )}
            {aprovados > 0 && (
              <button onClick={selecionarAprovados}
                className="px-3 py-1.5 border border-[#E5E5E5] text-xs text-[#4A4A4A] tracking-widest uppercase hover:border-[#0A0A0A]">
                Selecionar aprovados
              </button>
            )}
            {selecionados.size > 0 && (
              <button onClick={imprimirSelecionados}
                className="px-3 py-1.5 bg-[#0A0A0A] text-white text-xs font-bold tracking-widest uppercase hover:bg-[#333]">
                Imprimir ({selecionados.size})
              </button>
            )}
            {selecionados.size > 0 && (
              <button onClick={() => setSelecionados(new Set())}
                className="text-xs text-[#8A8A8A] hover:text-[#0A0A0A] uppercase tracking-widest">
                Limpar seleção
              </button>
            )}
          </div>
        </div>
        {graduacoes.length === 0 ? (
          <p className="px-5 py-10 text-sm text-[#8A8A8A]">Nenhuma graduação submetida ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-[#E5E5E5] bg-[#F2F2F2]">
                <tr>
                  <th className="px-4 py-3 w-8">
                    <input type="checkbox"
                      checked={selecionados.size > 0 && graduacoes.filter((g) => g.status === "aprovado").every((g) => selecionados.has(g.id))}
                      onChange={(e) => e.target.checked ? selecionarAprovados() : setSelecionados(new Set())}
                      className="cursor-pointer" title="Selecionar todos aprovados" />
                  </th>
                  {["Aluno", "Nova Faixa", "Data", "Professor", "Status", ""].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-bold tracking-widest uppercase text-[#4A4A4A]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {graduacoes.map((g) => editandoId === g.id ? (
                  <tr key={g.id} className="border-b border-[#F2F2F2] bg-[#FFFDE7]">
                    <td className="px-4 py-2" />
                    <td className="px-4 py-2">
                      <input
                        value={editDraft.nomeAluno}
                        onChange={(e) => setEditDraft({ ...editDraft, nomeAluno: e.target.value })}
                        className="w-full border border-[#E5E5E5] px-2 py-1 text-sm focus:outline-none focus:border-[#0A0A0A]"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <select
                        value={editDraft.faixa}
                        onChange={(e) => setEditDraft({ ...editDraft, faixa: e.target.value, grau: "" })}
                        className="w-full border border-[#E5E5E5] px-2 py-1 text-sm focus:outline-none focus:border-[#0A0A0A]"
                      >
                        {FAIXAS_GRAD.map((f) => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="date"
                        value={editDraft.dataGraduacao}
                        onChange={(e) => setEditDraft({ ...editDraft, dataGraduacao: e.target.value })}
                        className="w-full border border-[#E5E5E5] px-2 py-1 text-sm focus:outline-none focus:border-[#0A0A0A]"
                      />
                    </td>
                    <td className="px-4 py-2 text-xs text-[#8A8A8A]">{g.professor.nome}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-1 border text-xs rounded-sm ${STATUS_GRAD_COR[g.status] ?? ""}`}>
                        {STATUS_GRAD[g.status] ?? g.status}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <button onClick={() => salvarEdicao(g.id)}
                          className="text-xs font-bold text-green-700 hover:text-green-900 uppercase tracking-widest">
                          Salvar
                        </button>
                        <button onClick={() => setEditandoId(null)}
                          className="text-xs text-[#8A8A8A] hover:text-[#0A0A0A] uppercase tracking-widest">
                          Cancelar
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={g.id} className={`border-b border-[#F2F2F2] hover:bg-[#FAFAFA] ${selecionados.has(g.id) ? "bg-blue-50" : ""}`}>
                    <td className="px-4 py-3">
                      {g.status === "aprovado" && (
                        <input type="checkbox"
                          checked={selecionados.has(g.id)}
                          onChange={() => toggleSelecionado(g.id)}
                          className="cursor-pointer" />
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium">{g.nomeAluno}</td>
                    <td className="px-4 py-3 text-[#4A4A4A]">
                      {g.faixa}{g.grau ? ` · ${g.grau}° ${g.faixa === "Faixa Preta" ? "Dan" : "Grau"}` : ""}
                    </td>
                    <td className="px-4 py-3 text-[#4A4A4A] text-xs">
                      {g.dataGraduacao
                        ? new Date(g.dataGraduacao).toLocaleDateString("pt-BR")
                        : <span className="text-[#C0C0C0]">—</span>}
                    </td>
                    <td className="px-4 py-3 text-[#4A4A4A]">{g.professor.nome}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 border text-xs rounded-sm ${STATUS_GRAD_COR[g.status] ?? ""}`}>
                        {STATUS_GRAD[g.status] ?? g.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <button onClick={() => abrirEdicao(g)}
                          className="text-xs text-[#8A8A8A] hover:text-[#0A0A0A] uppercase tracking-widest">
                          Editar
                        </button>
                        {g.status !== "aprovado" && (
                          <button onClick={() => mudarStatus(g.id, "aprovado")}
                            className="text-xs font-bold text-green-700 hover:text-green-900 uppercase tracking-widest">
                            Aprovar
                          </button>
                        )}
                        {g.status === "aprovado" && (
                          <a href={`/admin/certificado/${g.id}`} target="_blank" rel="noreferrer"
                            className="text-xs font-bold text-blue-700 hover:text-blue-900 uppercase tracking-widest">
                            Cert.
                          </a>
                        )}
                        {g.status === "aprovado" && (
                          <button
                            onClick={() => togglePublicada(g.id, !g.publicada)}
                            className={`text-xs font-bold uppercase tracking-widest ${
                              g.publicada
                                ? "text-green-700 hover:text-red-600"
                                : "text-[#8A8A8A] hover:text-green-700"
                            }`}
                            title={g.publicada ? "Remover do site" : "Publicar no site"}
                          >
                            {g.publicada ? "✓ Site" : "Publicar"}
                          </button>
                        )}
                        {g.status !== "rejeitado" && (
                          <button onClick={() => mudarStatus(g.id, "rejeitado")}
                            className="text-xs text-[#8A8A8A] hover:text-red-600 uppercase tracking-widest">
                            Rejeitar
                          </button>
                        )}
                        <button onClick={() => excluir(g.id)}
                          className="text-xs text-[#8A8A8A] hover:text-red-600 uppercase tracking-widest">
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

type Tab = "agendamentos" | "cronograma" | "professores" | "graduacoes";

export default function AdminDashboard() {
  const [aba, setAba] = useState<Tab>("agendamentos");
  const [turmas, setTurmas] = useState<TurmaAdmin[]>([]);
  const [professores, setProfessores] = useState<ProfessorAdmin[]>([]);

  const carregarBase = async () => {
    const [rt, rp] = await Promise.all([
      fetch("/api/admin/turmas"),
      fetch("/api/admin/professores"),
    ]);
    if (rt.ok) setTurmas(await rt.json());
    if (rp.ok) setProfessores(await rp.json());
  };

  useEffect(() => { carregarBase(); }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  const TABS: { id: Tab; label: string }[] = [
    { id: "agendamentos", label: "Agendamentos" },
    { id: "cronograma", label: "Cronograma" },
    { id: "professores", label: "Professores" },
    { id: "graduacoes", label: "Graduações" },
  ];

  return (
    <div className="min-h-screen bg-[#F2F2F2]">
      {/* Topbar */}
      <div className="bg-[#0A0A0A] text-white px-6 py-4 flex items-center justify-between">
        <span className="font-black tracking-widest uppercase text-sm">TMC — Painel Admin</span>
        <button onClick={logout} className="text-xs text-[#8A8A8A] hover:text-white transition-colors uppercase tracking-widest">
          Sair
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-[#E5E5E5] px-6">
        <div className="max-w-7xl mx-auto flex gap-0">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setAba(t.id)}
              className={`px-5 py-4 text-xs font-bold tracking-widest uppercase border-b-2 transition-colors ${
                aba === t.id
                  ? "border-[#0A0A0A] text-[#0A0A0A]"
                  : "border-transparent text-[#8A8A8A] hover:text-[#0A0A0A]"
              }`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {aba === "agendamentos" && <TabAgendamentos turmas={turmas} professores={professores} />}
        {aba === "cronograma" && <TabCronograma professores={professores} />}
        {aba === "professores" && <TabProfessores onRefresh={carregarBase} />}
        {aba === "graduacoes" && <TabGraduacoes />}
      </div>
    </div>
  );
}
