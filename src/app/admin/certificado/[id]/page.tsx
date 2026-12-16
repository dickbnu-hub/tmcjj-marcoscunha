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
  // Luiz André / default — ano já impresso no template
  // dayLeft 40%: dia começa após "Data de expedição" (termina ~37.8%)
  // monthLeft 52%: mês começa após "de" conector (termina ~49.8%)
  return { img: "/cert-luiz-andre.png", dateTop: "68%", dayLeft: "40%", monthLeft: "52%", yearLeft: "65%", showYear: false };
}

interface GradCert {
  nomeAluno: string;
  faixa: string;
  grau: number | null;
  dataGraduacao: string | null;
  professor: { nome: string; parceiro?: { nome: string } | null };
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
  const dia  = dataObj.getDate();
  const mes  = MESES[dataObj.getMonth()];
  const ano  = dataObj.getFullYear();

  const tmpl = getTemplate(grad.professor.nome, grad.professor.parceiro?.nome);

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
          backgroundImage: `url('${tmpl.img}')`,
          backgroundSize: "100% 100%",
          backgroundRepeat: "no-repeat",
          overflow: "hidden",
        }}>

          {/* QR Code — canto superior direito, dentro da moldura */}
          <div style={{ position: "absolute", top: "13%", right: "11%", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            <QRCodeSVG
              value={typeof window !== "undefined" ? `${window.location.origin}/verificar/${id}` : `/verificar/${id}`}
              size={62}
              bgColor="transparent"
              fgColor="#1A1A1A"
              level="M"
            />
            <span style={{ fontSize: 7, color: "#5A4010", letterSpacing: 0.5, textAlign: "center", fontFamily: "serif", textTransform: "uppercase" }}>
              Autenticidade Verificável
            </span>
          </div>

          {/* Nome do aluno — entre "Certificamos a" e "a graduação de" */}
          <div className="cert-name" style={{
            position: "absolute",
            top: "41%",
            left: "5%",
            right: "5%",
            textAlign: "center",
            fontSize: 42,
            letterSpacing: 1,
            color: "#1A1A1A",
            lineHeight: 1,
            transform: "translateY(-50%)",
          }}>
            {grad.nomeAluno}
          </div>

          {/* Graduação — centralizada no espaço vazio */}
          <div className="cert-grad" style={{
            position: "absolute",
            top: "51%",
            left: 0,
            right: 0,
            textAlign: "center",
            fontSize: 48,
            color: "#1A1A1A",
          }}>
            {grad.faixa}{grauLabel(grad.grau, grad.faixa)}
          </div>

          {/* Data — posições específicas por template */}
          <span className="cert-gothic" style={{ position: "absolute", top: tmpl.dateTop, left: tmpl.dayLeft, fontSize: 16, color: "#1A1A1A", whiteSpace: "nowrap" }}>
            {dia}
          </span>
          <span className="cert-gothic" style={{ position: "absolute", top: tmpl.dateTop, left: tmpl.monthLeft, fontSize: 16, color: "#1A1A1A", whiteSpace: "nowrap" }}>
            {mes}
          </span>
          {tmpl.showYear && (
            <span className="cert-gothic" style={{ position: "absolute", top: tmpl.dateTop, left: tmpl.yearLeft, fontSize: 16, color: "#1A1A1A", whiteSpace: "nowrap" }}>
              {ano}
            </span>
          )}

        </div>
      </div>
    </div>
  );
}
