"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function grauLabel(grau: number | null, faixa: string) {
  if (!grau) return "";
  return faixa === "Faixa Preta" ? ` ${grau}º Dan` : ` ${grau}º Grau`;
}

interface TemplateConfig {
  img: string;
  dateTop: string;
  dayLeft: string;
  monthLeft: string;
  yearLeft: string;
  showYear: boolean;
}

function getTemplate(profNome: string, parceiroNome?: string | null): TemplateConfig {
  const p = (profNome || "").toLowerCase();
  const par = (parceiroNome || "").toLowerCase();
  if (p.includes("bruna") || p.includes("amanda") || par.includes("bruna") || par.includes("amanda"))
    return { img: "/cert-bruna-amanda.png", dateTop: "73%", dayLeft: "47%", monthLeft: "54%", yearLeft: "65%", showYear: true };
  if (p.includes("wolgher"))
    return { img: "/cert-marcus.png", dateTop: "73%", dayLeft: "47%", monthLeft: "54%", yearLeft: "65%", showYear: true };
  if (p.includes("layla"))
    return { img: "/cert-layla.png", dateTop: "73%", dayLeft: "47%", monthLeft: "54%", yearLeft: "65%", showYear: true };
  return { img: "/cert-luiz-andre.png", dateTop: "68%", dayLeft: "40%", monthLeft: "52%", yearLeft: "65%", showYear: false };
}

interface GradCert {
  id: number;
  nomeAluno: string;
  faixa: string;
  grau: number | null;
  dataGraduacao: string | null;
  professor: { nome: string; parceiro?: { nome: string } | null };
}

export default function CertificadoProfessorPage() {
  const { token, gradId } = useParams<{ token: string; gradId: string }>();
  const [grad, setGrad] = useState<GradCert | null>(null);
  const [erro, setErro] = useState("");
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
    fetch(`/api/professor/${token}/graduacoes/${gradId}/certificado`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setGrad)
      .catch(() => setErro("Certificado não encontrado ou não autorizado."));
  }, [token, gradId]);

  if (erro) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0A0A0A" }}>
      <p style={{ color: "#8A8A8A", fontSize: 14 }}>{erro}</p>
    </div>
  );

  if (!grad) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#555" }}>
      <span style={{ color: "#FFF", fontSize: 16 }}>Carregando certificado…</span>
    </div>
  );

  const dataObj = grad.dataGraduacao
    ? new Date(grad.dataGraduacao.substring(0, 10) + "T12:00:00")
    : new Date();
  const dia  = dataObj.getDate();
  const mes  = MESES[dataObj.getMonth()];
  const ano  = dataObj.getFullYear();

  const tmpl = getTemplate(grad.professor.nome, grad.professor.parceiro?.nome);
  const verificarUrl = `${origin}/verificar/${grad.id}`;
  const msgWhatsApp = encodeURIComponent(`🥋 Olá! Seu certificado de graduação está pronto.\n\nAcesse aqui: ${verificarUrl}`);
  const msgEmail = `mailto:?subject=${encodeURIComponent("Certificado de Graduação — The Match Champ")}&body=${encodeURIComponent(`Olá!\n\nSeu certificado de graduação está disponível.\nAcesse: ${verificarUrl}\n\nThe Match Champ — Jiu-Jitsu Brasileiro`)}`;

  return (
    <div style={{ background: "#555", minHeight: "100vh", padding: "24px 0", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <style>{`
        @import url('https://fonts.cdnfonts.com/css/cloister-black');
        @import url('https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&display=swap');
        .cert-gothic { font-family: 'Cloister Black', 'UnifrakturMaguntia', serif; }
        .cert-name  { font-family: 'Cloister Black', 'UnifrakturMaguntia', serif; }
        .cert-grad  { font-family: 'Cloister Black', 'UnifrakturMaguntia', serif; }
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

      {/* Botões */}
      <div className="no-print" style={{ marginBottom: 16, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
        <button
          onClick={() => window.print()}
          style={{ padding: "10px 24px", background: "#1A1A1A", color: "#FFF", border: "none", cursor: "pointer", fontWeight: "bold", fontSize: 13, letterSpacing: 1 }}
        >
          🖨 Imprimir / Salvar PDF
        </button>
        <a
          href={`https://wa.me/?text=${msgWhatsApp}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ padding: "10px 24px", background: "#25D366", color: "#FFF", textDecoration: "none", fontWeight: "bold", fontSize: 13, letterSpacing: 1 }}
        >
          📲 Enviar por WhatsApp
        </a>
        <a
          href={msgEmail}
          style={{ padding: "10px 24px", background: "#4A90D9", color: "#FFF", textDecoration: "none", fontWeight: "bold", fontSize: 13, letterSpacing: 1 }}
        >
          ✉ Enviar por E-mail
        </a>
        <button
          onClick={() => window.history.back()}
          style={{ padding: "10px 18px", background: "#777", color: "#FFF", border: "none", cursor: "pointer", fontSize: 13 }}
        >
          ← Voltar
        </button>
      </div>
      <div className="no-print" style={{ marginBottom: 12, color: "#CCC", fontSize: 11 }}>
        Para imprimir: Paisagem · Sem margens · Plano de fundo ativado
      </div>

      {/* Certificado */}
      <div id="cert-wrap">
        <div id="cert" style={{
          width: 1240,
          height: 877,
          position: "relative",
          backgroundImage: `url('${tmpl.img}')`,
          backgroundSize: "100% 100%",
          backgroundRepeat: "no-repeat",
          overflow: "hidden",
        }}>
          {/* QR Code */}
          <div style={{ position: "absolute", top: "13%", right: "11%", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            <QRCodeSVG
              value={verificarUrl}
              size={62}
              bgColor="transparent"
              fgColor="#1A1A1A"
              level="M"
            />
            <span style={{ fontSize: 7, color: "#5A4010", letterSpacing: 0.5, textAlign: "center", fontFamily: "serif", textTransform: "uppercase" }}>
              Autenticidade Verificável
            </span>
          </div>

          {/* Nome do aluno */}
          <div className="cert-name" style={{
            position: "absolute", top: "41%", left: "5%", right: "5%",
            textAlign: "center", fontSize: 42, letterSpacing: 1,
            color: "#1A1A1A", lineHeight: 1, transform: "translateY(-50%)",
          }}>
            {grad.nomeAluno}
          </div>

          {/* Graduação */}
          <div className="cert-grad" style={{
            position: "absolute", top: "51%", left: 0, right: 0,
            textAlign: "center", fontSize: 48, color: "#1A1A1A",
          }}>
            {grad.faixa}{grauLabel(grad.grau, grad.faixa)}
          </div>

          {/* Data — posições específicas por template */}
          <span className="cert-gothic" style={{ position: "absolute", top: tmpl.dateTop, left: tmpl.dayLeft, fontSize: 16, color: "#1A1A1A", whiteSpace: "nowrap" }}>{dia}</span>
          <span className="cert-gothic" style={{ position: "absolute", top: tmpl.dateTop, left: tmpl.monthLeft, fontSize: 16, color: "#1A1A1A", whiteSpace: "nowrap" }}>{mes}</span>
          {tmpl.showYear && (
            <span className="cert-gothic" style={{ position: "absolute", top: tmpl.dateTop, left: tmpl.yearLeft, fontSize: 16, color: "#1A1A1A", whiteSpace: "nowrap" }}>{ano}</span>
          )}
        </div>
      </div>
    </div>
  );
}
