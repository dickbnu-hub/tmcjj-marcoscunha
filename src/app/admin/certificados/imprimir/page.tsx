"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { renderCertCanvas } from "@/lib/certCanvas";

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

function CertPage({ grad, origin }: { grad: GradCert; origin: string }) {
  const dataObj = grad.dataGraduacao
    ? new Date(grad.dataGraduacao.substring(0, 10) + "T12:00:00")
    : new Date();
  const dia = dataObj.getDate();
  const mes = MESES[dataObj.getMonth()];
  const ano = dataObj.getFullYear();
  const tmpl = getTemplate(grad.professor.nome, grad.professor.parceiro?.nome);

  return (
    <div className="cert-page">
      <div className="cert-inner" style={{
        width: 1240,
        height: 877,
        position: "relative",
        overflow: "hidden",
      }}>
        <img data-pdf-bg src={tmpl.img} alt="" style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "block" }} />
        {/* QR Code */}
        <div data-pdf-qr style={{ position: "absolute", top: "13%", right: "11%", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
          <QRCodeSVG
            value={`${origin}/verificar/${grad.id}`}
            size={62}
            bgColor="transparent"
            fgColor="#1A1A1A"
            level="M"
          />
          <span data-pdf-text style={{ fontSize: 7, color: "#5A4010", letterSpacing: 0.5, textAlign: "center", fontFamily: "serif", textTransform: "uppercase" }}>
            Autenticidade Verificável
          </span>
        </div>

        {/* Nome do aluno */}
        <div data-pdf-text className="cert-name" style={{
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

        {/* Graduação */}
        <div data-pdf-text className="cert-grad" style={{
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

        {/* Data */}
        <span data-pdf-text className="cert-gothic" style={{ position: "absolute", top: tmpl.dateTop, left: tmpl.dayLeft, fontSize: 16, color: "#1A1A1A", whiteSpace: "nowrap" }}>
          {dia}
        </span>
        <span data-pdf-text className="cert-gothic" style={{ position: "absolute", top: tmpl.dateTop, left: tmpl.monthLeft, fontSize: 16, color: "#1A1A1A", whiteSpace: "nowrap" }}>
          {mes}
        </span>
        {tmpl.showYear && (
          <span data-pdf-text className="cert-gothic" style={{ position: "absolute", top: tmpl.dateTop, left: tmpl.yearLeft, fontSize: 16, color: "#1A1A1A", whiteSpace: "nowrap" }}>
            {ano}
          </span>
        )}
      </div>
    </div>
  );
}

function ImprimirContent() {
  const searchParams = useSearchParams();
  const idsParam = searchParams.get("ids") ?? "";
  const ids = idsParam.split(",").map(Number).filter(Boolean);

  const [grads, setGrads] = useState<GradCert[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [gerandoPDF, setGerandoPDF] = useState(false);
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  useEffect(() => {
    if (!ids.length) { setLoading(false); return; }
    Promise.all(ids.map((id) => fetch(`/api/admin/graduacoes/${id}/certificado`).then((r) => r.json())))
      .then((data) => {
        setGrads(data.filter((d: GradCert | null) => d && d.id));
        setLoading(false);
      })
      .catch(() => { setErro("Erro ao carregar certificados."); setLoading(false); });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsParam]);

  const gerarPDF = async () => {
    setGerandoPDF(true);
    try {
      const { jsPDF } = await import("jspdf");
      await document.fonts.ready;

      const certDivs = Array.from(document.querySelectorAll<HTMLElement>(".cert-inner"));
      if (!certDivs.length) return;

      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });

      for (let i = 0; i < certDivs.length; i++) {
        const canvas = await renderCertCanvas(certDivs[i], 2.5);
        if (i > 0) pdf.addPage("a4", "landscape");
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 297, 210);
        canvas.width = 0;
        canvas.height = 0;
      }

      pdf.save(`certificados-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (err) {
      console.error("Erro ao gerar PDF:", err);
      alert("Erro ao gerar PDF. Recarregue a página e tente novamente.");
    } finally {
      setGerandoPDF(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.cdnfonts.com/css/cloister-black');
        @import url('https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&display=swap');
        .cert-gothic { font-family: 'Cloister Black', 'UnifrakturMaguntia', serif; }
        .cert-name   { font-family: 'Cloister Black', 'UnifrakturMaguntia', serif; }
        .cert-grad   { font-family: 'Cloister Black', 'UnifrakturMaguntia', serif; }

        .cert-page {
          width: 1240px;
          height: 877px;
          overflow: hidden;
          margin: 0 auto 32px;
          box-shadow: 0 4px 24px rgba(0,0,0,0.3);
        }
        .cert-inner { width: 1240px; height: 877px; }
      `}</style>

      {/* Barra de controles */}
      <div style={{
        position: "sticky", top: 0, zIndex: 10,
        background: "#1A1A1A", color: "#FFF",
        padding: "10px 24px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
      }}>
        <span style={{ fontWeight: "bold", fontSize: 13, letterSpacing: 1, whiteSpace: "nowrap" }}>
          {loading ? "Carregando…" : `${grads.length} certificado(s)`}
        </span>
        <button
          onClick={gerarPDF}
          disabled={loading || !grads.length || gerandoPDF}
          style={{
            padding: "8px 24px", background: "#FFF", color: "#1A1A1A",
            border: "none", cursor: gerandoPDF ? "wait" : "pointer",
            fontWeight: "bold", fontSize: 13, letterSpacing: 1,
            opacity: (loading || gerandoPDF) ? 0.6 : 1, whiteSpace: "nowrap",
          }}
        >
          {gerandoPDF ? `Gerando PDF… (${grads.length} cert.)` : "⬇ Baixar PDF"}
        </button>
        <button
          onClick={() => window.close()}
          style={{ padding: "8px 16px", background: "transparent", color: "#AAA", border: "1px solid #555", cursor: "pointer", fontSize: 12, whiteSpace: "nowrap" }}
        >
          Fechar
        </button>
        <span style={{ color: "#888", fontSize: 11, marginLeft: 4 }}>
          Baixa um PDF A4 paisagem — abra no Preview e imprima (a orientação é automática)
        </span>
      </div>

      {/* Certificados */}
      <div style={{ background: "#555", minHeight: "calc(100vh - 48px)", padding: "32px 0" }}>
        {loading && (
          <div style={{ color: "#FFF", textAlign: "center", paddingTop: 80, fontSize: 15 }}>Carregando certificados…</div>
        )}
        {!loading && erro && (
          <div style={{ color: "#F88", textAlign: "center", paddingTop: 80, fontSize: 15 }}>{erro}</div>
        )}
        {!loading && !grads.length && !erro && (
          <div style={{ color: "#FFF", textAlign: "center", paddingTop: 80, fontSize: 15 }}>Nenhum certificado encontrado.</div>
        )}
        {grads.map((g) => (
          <CertPage key={g.id} grad={g} origin={origin} />
        ))}
      </div>
    </>
  );
}

export default function ImprimirCertificados() {
  return (
    <Suspense fallback={<div style={{ background: "#555", minHeight: "100vh", color: "#FFF", display: "flex", alignItems: "center", justifyContent: "center" }}>Carregando…</div>}>
      <ImprimirContent />
    </Suspense>
  );
}
