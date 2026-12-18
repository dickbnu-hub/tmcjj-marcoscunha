function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Falha ao carregar imagem: ${src}`));
    img.src = src;
  });
}

function drawSpaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number, align: CanvasTextAlign) {
  const widths = Array.from(text).map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * text.length;
  let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
  ctx.textAlign = "left";
  Array.from(text).forEach((ch, i) => {
    ctx.fillText(ch, cx, y);
    cx += widths[i] + spacing;
  });
}

// Desenha o certificado (elemento .cert-inner) em canvas, sem depender de
// foreignObject/SVG: fundo via <img data-pdf-bg>, QR via <svg> dentro de
// [data-pdf-qr] e textos via [data-pdf-text]. As posições vêm do DOM.
export async function renderCertCanvas(root: HTMLElement, scale: number): Promise<HTMLCanvasElement> {
  const rootRect = root.getBoundingClientRect();
  const W = rootRect.width;
  const H = rootRect.height;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponível");
  ctx.scale(scale, scale);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, W, H);

  const bg = root.querySelector<HTMLImageElement>("img[data-pdf-bg]");
  if (!bg) throw new Error("Template do certificado não encontrado");
  ctx.drawImage(await loadImage(bg.src), 0, 0, W, H);

  const qrSvg = root.querySelector<SVGSVGElement>("[data-pdf-qr] svg");
  if (qrSvg) {
    const r = qrSvg.getBoundingClientRect();
    const vb = qrSvg.viewBox.baseVal;
    qrSvg.querySelectorAll("path").forEach((p) => {
      const fill = p.getAttribute("fill") ?? "";
      if (!fill || fill === "transparent" || fill === "none") return;
      ctx.save();
      ctx.translate(r.left - rootRect.left, r.top - rootRect.top);
      ctx.scale(r.width / vb.width, r.height / vb.height);
      ctx.fillStyle = fill;
      ctx.fill(new Path2D(p.getAttribute("d") ?? ""));
      ctx.restore();
    });
  }

  const textEls = Array.from(root.querySelectorAll<HTMLElement>("[data-pdf-text]"));
  for (const el of textEls) {
    const cs = getComputedStyle(el);
    let text = (el.textContent ?? "").trim();
    if (!text) continue;
    if (cs.textTransform === "uppercase") text = text.toUpperCase();

    const fontSize = parseFloat(cs.fontSize);
    const font = (size: number) => `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    await document.fonts.load(font(fontSize), text);

    const r = el.getBoundingClientRect();
    const spacing = cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing) || 0;
    const align = (cs.textAlign === "center" ? "center" : cs.textAlign === "right" || cs.textAlign === "end" ? "right" : "left") as CanvasTextAlign;
    const boxLeft = r.left - rootRect.left;
    const boxTop = r.top - rootRect.top;
    const anchorX = align === "center" ? boxLeft + r.width / 2 : align === "right" ? boxLeft + r.width : boxLeft;

    // reduz a fonte se o texto não couber na largura do bloco (nomes longos)
    let size = fontSize;
    ctx.font = font(size);
    const measure = () => ctx.measureText(text).width + spacing * text.length;
    const maxW = cs.whiteSpace === "nowrap" ? Infinity : r.width;
    while (measure() > maxW && size > 12) {
      size -= 1;
      ctx.font = font(size);
    }

    const m = ctx.measureText(text);
    const ascent = m.fontBoundingBoxAscent ?? size * 0.8;
    const descent = m.fontBoundingBoxDescent ?? size * 0.2;
    const baseline = boxTop + (r.height - (ascent + descent)) / 2 + ascent;

    ctx.fillStyle = cs.color;
    ctx.textBaseline = "alphabetic";
    if (spacing) {
      drawSpaced(ctx, text, anchorX, baseline, spacing, align);
    } else {
      ctx.textAlign = align;
      ctx.fillText(text, anchorX, baseline);
    }
  }

  return canvas;
}
