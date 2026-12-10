"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const BELT_COLORS: Record<string, { main: string; tip: string; border: string }> = {
  "Faixa Branca":  { main: "#F0F0F0", tip: "#1A1A1A", border: "#AAAAAA" },
  "Faixa Cinza":   { main: "#808080", tip: "#1A1A1A", border: "#555555" },
  "Faixa Amarela": { main: "#F5C518", tip: "#1A1A1A", border: "#C9A010" },
  "Faixa Laranja": { main: "#E87820", tip: "#1A1A1A", border: "#B85A10" },
  "Faixa Verde":   { main: "#1E7B1E", tip: "#1A1A1A", border: "#155A15" },
  "Faixa Azul":    { main: "#1A5BB5", tip: "#1A1A1A", border: "#1240A0" },
  "Faixa Roxa":    { main: "#6B1DB5", tip: "#1A1A1A", border: "#520F9A" },
  "Faixa Marrom":  { main: "#6B3010", tip: "#1A1A1A", border: "#4A1E08" },
  "Faixa Preta":   { main: "#1A1A1A", tip: "#CC0000", border: "#000000" },
};

function BeltStrip({ faixa, width = 200, height = 18 }: { faixa: string; width?: number; height?: number }) {
  const c = BELT_COLORS[faixa] ?? BELT_COLORS["Faixa Preta"];
  return (
    <div style={{ display: "flex", width, height, border: `1px solid ${c.border}`, borderRadius: 2, overflow: "hidden", boxShadow: "0 2px 4px rgba(0,0,0,0.35)" }}>
      <div style={{ flex: 1, background: c.main }} />
      <div style={{ width: "20%", background: c.tip }} />
    </div>
  );
}

function grauLabel(grau: number | null, faixa: string) {
  if (!grau) return "";
  return faixa === "Faixa Preta" ? ` ${grau}º Dan` : ` ${grau}º Grau`;
}

interface ParceiroCert {
  id: number; nome: string; faixa: string; grau: number | null; assinatura: string | null;
}
interface ProfCert {
  id: number; nome: string; faixa: string; grau: number | null;
  assinatura: string | null; parceiroNome: string | null;
  parceiro: ParceiroCert | null;
}
interface GradCert {
  nomeAluno: string; faixa: string; grau: number | null;
  dataGraduacao: string | null; professor: ProfCert;
}

export default function CertificadoPage() {
  const { id } = useParams<{ id: string }>();
  const [grad, setGrad] = useState<GradCert | null>(null);

  useEffect(() => {
    fetch(`/api/admin/graduacoes/${id}/certificado`)
      .then((r) => r.json())
      .then(setGrad);
  }, [id]);

  if (!grad) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#555" }}>
        <span style={{ color: "#FFF", fontSize: 16 }}>Carregando certificado…</span>
      </div>
    );
  }

  const dataObj = grad.dataGraduacao
    ? new Date(grad.dataGraduacao.substring(0, 10) + "T12:00:00")
    : new Date();
  const dia = dataObj.getDate();
  const mes = MESES[dataObj.getMonth()];
  const ano = dataObj.getFullYear();

  const prof = grad.professor;
  const isDuo = !!prof.parceiro;

  return (
    <div style={{ background: "#555", minHeight: "100vh", padding: "24px 0", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&display=swap');
        .cert-gothic { font-family: 'UnifrakturMaguntia', 'Cloister Black', serif; }
        .cert-serif  { font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif; }
        @media print {
          @page { size: A4 landscape; margin: 0; }
          html, body { margin: 0; padding: 0; background: white; }
          .no-print { display: none !important; }
          #cert-wrap { background: none !important; padding: 0 !important; }
          #cert {
            width: 297mm !important;
            height: 210mm !important;
            position: fixed !important;
            top: 0; left: 0;
            overflow: hidden;
          }
        }
      `}</style>

      {/* Controls */}
      <div className="no-print" style={{ marginBottom: 16, display: "flex", gap: 12, alignItems: "center" }}>
        <button
          onClick={() => window.print()}
          style={{ padding: "10px 28px", background: "#1A1A1A", color: "#FFF", border: "none", cursor: "pointer", fontWeight: "bold", fontSize: 14, letterSpacing: 1 }}
        >
          Imprimir / Salvar PDF
        </button>
        <button
          onClick={() => window.history.back()}
          style={{ padding: "10px 20px", background: "#777", color: "#FFF", border: "none", cursor: "pointer", fontSize: 14 }}
        >
          ← Voltar
        </button>
        <span style={{ color: "#CCC", fontSize: 12 }}>
          Configure: Paisagem · Sem margens · Plano de fundo ativado
        </span>
      </div>

      {/* Certificate */}
      <div id="cert-wrap">
        <div id="cert" style={{
          width: 1240,
          height: 877,
          position: "relative",
          backgroundImage: "url('/certificado-template.webp')",
          backgroundSize: "100% 100%",
          backgroundRepeat: "no-repeat",
          overflow: "hidden",
        }}>

          {/* ── Student name ── */}
          <div className="cert-gothic" style={{
            position: "absolute",
            top: "41%",
            left: "5%",
            right: "5%",
            textAlign: "center",
            fontSize: 46,
            letterSpacing: 1,
            color: "#1A1A1A",
            lineHeight: 1,
            transform: "translateY(-50%)",
          }}>
            {grad.nomeAluno}
          </div>

          {/* ── Student belt ── */}
          <div className="cert-gothic" style={{
            position: "absolute",
            top: "57%",
            left: 0,
            right: 0,
            textAlign: "center",
            fontSize: 36,
            color: "#1A1A1A",
          }}>
            {grad.faixa}{grauLabel(grad.grau, grad.faixa)}
          </div>

          {/* ── Date — cada valor na sua lacuna, sem "de" extra ── */}
          <span className="cert-gothic" style={{ position: "absolute", top: "73.3%", left: "47%", fontSize: 13, color: "#1A1A1A", whiteSpace: "nowrap" }}>
            {dia}
          </span>
          <span className="cert-gothic" style={{ position: "absolute", top: "73.3%", left: "54%", fontSize: 13, color: "#1A1A1A", whiteSpace: "nowrap" }}>
            {mes}
          </span>
          <span className="cert-gothic" style={{ position: "absolute", top: "73.3%", left: "65%", fontSize: 13, color: "#1A1A1A", whiteSpace: "nowrap" }}>
            {ano}
          </span>

          {/* ── Luiz André signature overlay ── */}
          <div style={{
            position: "absolute",
            top: "72%",
            left: "3%",
            width: "43%",
            height: 90,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <img
              src="/assinaturas/luiz-andre.png"
              alt="Assinatura Luiz André"
              style={{ maxHeight: 85, maxWidth: "100%", objectFit: "contain", filter: "grayscale(1) contrast(8) brightness(0.2)" }}
            />
          </div>

          {/* ── Right: professor section ── */}
          <div style={{
            position: "absolute",
            top: "65%",
            left: "52%",
            right: "3%",
            bottom: "9%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            gap: isDuo ? 2 : 6,
          }}>
            {isDuo ? (
              <div style={{ display: "flex", flexDirection: "row", width: "100%", gap: 6, alignItems: "flex-start" }}>
                {/* Professor 1 (Bruna) */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  {prof.assinatura && (
                    <img src={prof.assinatura} alt="Assinatura"
                      style={{ height: 65, maxWidth: 150, objectFit: "contain", filter: "grayscale(1) contrast(8) brightness(0.2)" }} />
                  )}
                  <BeltStrip faixa={prof.faixa} width={150} height={14} />
                  <div className="cert-gothic" style={{ fontSize: 22, textAlign: "center", lineHeight: 1.1, marginTop: 2 }}>
                    {prof.nome}
                  </div>
                  <div className="cert-serif" style={{ fontSize: 12, textAlign: "center", color: "#333", fontWeight: "bold" }}>
                    {prof.faixa}{grauLabel(prof.grau, prof.faixa)}
                  </div>
                </div>

                <div style={{ width: 1, background: "rgba(0,0,0,0.2)", alignSelf: "stretch" }} />

                {/* Professor 2 (Amanda) */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  {prof.parceiro!.assinatura && (
                    <img src={prof.parceiro!.assinatura} alt="Assinatura"
                      style={{ height: 65, maxWidth: 150, objectFit: "contain", filter: "grayscale(1) contrast(8) brightness(0.2)" }} />
                  )}
                  <BeltStrip faixa={prof.parceiro!.faixa} width={150} height={14} />
                  <div className="cert-gothic" style={{ fontSize: 22, textAlign: "center", lineHeight: 1.1, marginTop: 2 }}>
                    {prof.parceiro!.nome}
                  </div>
                  <div className="cert-serif" style={{ fontSize: 12, textAlign: "center", color: "#333", fontWeight: "bold" }}>
                    {prof.parceiro!.faixa}{grauLabel(prof.parceiro!.grau, prof.parceiro!.faixa)}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {prof.assinatura && (
                  <img src={prof.assinatura} alt="Assinatura"
                    style={{ height: 80, maxWidth: 200, objectFit: "contain", filter: "grayscale(1) contrast(8) brightness(0.2)" }} />
                )}
                <BeltStrip faixa={prof.faixa} width={200} height={18} />
                <div className="cert-gothic" style={{ fontSize: 20, textAlign: "center", letterSpacing: 1, marginTop: 4 }}>
                  {prof.nome}
                </div>
                <div className="cert-serif" style={{ fontSize: 12, textAlign: "center", color: "#333", fontWeight: "bold" }}>
                  {prof.faixa}{grauLabel(prof.grau, prof.faixa)}
                </div>
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
