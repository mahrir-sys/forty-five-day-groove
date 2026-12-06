/**
 * Diplom: ritar en A4-sida på en canvas och sparar den som PDF. Allt sker i webbläsaren,
 * så det fungerar utan nät och ingen data lämnar telefonen.
 */

export type DiplomaData = {
  brand: string;
  title: string;
  subtitle: string;
  awarded: string;
  name: string | null;
  period: string;
  stats: { label: string; value: string }[];
  challengesTitle: string;
  challenges: { name: string; detail: string }[];
  /** Word used in "+3 more" when the list does not fit. */
  more: string;
  issued: string;
};

const encoder = new TextEncoder();

/** Wraps one JPEG image as a single-page PDF (A4 by default). Pure: bytes in, bytes out. */
export function jpegPdf(jpeg: Uint8Array, pixelWidth: number, pixelHeight: number, pageWidth = 595.28, pageHeight = 841.89): Uint8Array<ArrayBuffer> {
  const content = `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q`;
  const objects: (string | Uint8Array)[][] = [
    ["<< /Type /Catalog /Pages 2 0 R >>"],
    ["<< /Type /Pages /Kids [3 0 R] /Count 1 >>"],
    [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`],
    [`<< /Type /XObject /Subtype /Image /Width ${pixelWidth} /Height ${pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, "\nendstream"],
    [`<< /Length ${content.length} >>\nstream\n${content}\nendstream`],
  ];
  const chunks: Uint8Array[] = [encoder.encode("%PDF-1.4\n"), new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a])];
  let size = chunks.reduce((n, c) => n + c.length, 0);
  const push = (part: string | Uint8Array) => { const bytes = typeof part === "string" ? encoder.encode(part) : part; chunks.push(bytes); size += bytes.length; };
  const offsets: number[] = [];
  objects.forEach((parts, i) => {
    offsets.push(size);
    push(`${i + 1} 0 obj\n`);
    parts.forEach(push);
    push("\nendobj\n");
  });
  const xref = size;
  push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) { out.set(chunk, at); at += chunk.length; }
  return out;
}

const W = 1654; // A4 at 200 dpi
const H = 2339;
const INK = "#1f1a14";
const SOFT = "#6f6557";
const ACCENT = "#e8731a";
const GOLD = "#f2a93b";
const PAPER = "#fbf5ea";
const DISPLAY = '"Bricolage Grotesque", "Figtree", system-ui, sans-serif';
const BODY = '"Figtree", system-ui, sans-serif';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth || !line) line = next;
    else { lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = `${lines[maxLines - 1] ?? ""}…`; }
  return lines.map((l) => {
    let s = l;
    while (s.length > 1 && ctx.measureText(s).width > maxWidth) s = `${s.slice(0, -2)}…`;
    return s;
  });
}

function seal(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; const rr = i % 2 ? r : r * 0.9; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = ACCENT;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2; const rr = i % 2 ? r * 0.2 : r * 0.48; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Draws the diploma page. Text is drawn with the browser's fonts, so any language and emoji work. */
export function drawDiploma(canvas: HTMLCanvasElement, data: DiplomaData): void {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const cx = W / 2;
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = ACCENT; ctx.lineWidth = 10; ctx.strokeRect(70, 70, W - 140, H - 140);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.strokeRect(96, 96, W - 192, H - 192);

  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  seal(ctx, cx, 290, 110);
  ctx.fillStyle = ACCENT; ctx.font = `700 34px ${BODY}`;
  ctx.fillText(data.brand.toUpperCase().split("").join(" "), cx, 480);
  ctx.fillStyle = INK; ctx.font = `800 170px ${DISPLAY}`;
  ctx.fillText(data.title, cx, 650);
  ctx.fillStyle = SOFT; ctx.font = `500 44px ${BODY}`;
  ctx.fillText(data.subtitle, cx, 730);

  let y = 850;
  if (data.name) {
    ctx.fillStyle = SOFT; ctx.font = `500 36px ${BODY}`; ctx.fillText(data.awarded, cx, y);
    ctx.fillStyle = INK; ctx.font = `700 104px ${DISPLAY}`;
    const name = wrap(ctx, data.name, W - 400, 1)[0] ?? data.name;
    ctx.fillText(name, cx, y + 120);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - 330, y + 158); ctx.lineTo(cx + 330, y + 158); ctx.stroke();
    y += 250;
  }
  ctx.fillStyle = INK; ctx.font = `600 42px ${BODY}`; ctx.fillText(data.period, cx, y);
  y += 70;

  // Result boxes
  const left = 190, right = W - 190, gap = 24;
  const boxW = (right - left - gap * (data.stats.length - 1)) / Math.max(1, data.stats.length);
  data.stats.forEach((stat, i) => {
    const x = left + i * (boxW + gap);
    ctx.fillStyle = "#fff"; ctx.strokeStyle = "#eadbc3"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x, y, boxW, 190, 28); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ACCENT; ctx.font = `800 76px ${DISPLAY}`; ctx.fillText(stat.value, x + boxW / 2, y + 98);
    ctx.fillStyle = SOFT; ctx.font = `600 27px ${BODY}`;
    ctx.fillText(wrap(ctx, stat.label.toUpperCase(), boxW - 30, 1)[0] ?? "", x + boxW / 2, y + 150);
  });
  y += 190 + 90;

  ctx.fillStyle = ACCENT; ctx.font = `700 32px ${BODY}`;
  ctx.fillText(data.challengesTitle.toUpperCase().split("").join(" "), cx, y);
  y += 50;

  // Challenge list: shrink the text until every row fits above the footer.
  const bottom = H - 300;
  const sizes = [44, 40, 36, 32, 28, 25, 22];
  let rows: { lines: string[]; detail: string }[] = [];
  let size = 22;
  let hidden = 0;
  for (const candidate of sizes) {
    size = candidate;
    ctx.font = `600 ${size}px ${BODY}`;
    const detailWidth = Math.max(0, ...data.challenges.map((c) => ctx.measureText(c.detail).width));
    const nameWidth = right - left - detailWidth - 60 - size * 2;
    rows = data.challenges.map((c) => ({ lines: wrap(ctx, c.name, nameWidth, 2), detail: c.detail }));
    const height = rows.reduce((n, r) => n + r.lines.length * size * 1.25 + size * 0.75, 0);
    if (y + height <= bottom) break;
  }
  ctx.font = `600 ${size}px ${BODY}`;
  for (const [i, row] of rows.entries()) {
    const rowHeight = row.lines.length * size * 1.25 + size * 0.75;
    if (y + rowHeight > bottom) { hidden = rows.length - i; break; }
    ctx.textAlign = "left"; ctx.fillStyle = ACCENT; ctx.fillText(`${i + 1}.`, left, y + size);
    ctx.fillStyle = INK;
    row.lines.forEach((line, n) => ctx.fillText(line, left + size * 2, y + size + n * size * 1.25));
    ctx.textAlign = "right"; ctx.fillStyle = SOFT; ctx.fillText(row.detail, right, y + size);
    ctx.strokeStyle = "#eadbc3"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(left, y + rowHeight - size * 0.3); ctx.lineTo(right, y + rowHeight - size * 0.3); ctx.stroke();
    y += rowHeight;
  }
  ctx.textAlign = "center";
  if (hidden > 0) { ctx.fillStyle = SOFT; ctx.fillText(`+${hidden} ${data.more}`, cx, y + size); }

  ctx.fillStyle = SOFT; ctx.font = `500 34px ${BODY}`;
  ctx.fillText(data.issued, cx, H - 190);
  ctx.fillStyle = ACCENT; ctx.font = `700 30px ${BODY}`;
  ctx.fillText(data.brand, cx, H - 140);
}

/** Builds the diploma PDF without waiting, so it can be saved straight from a button press. */
export function buildDiplomaPdf(data: DiplomaData): Blob {
  const canvas = document.createElement("canvas");
  drawDiploma(canvas, data);
  const base64 = canvas.toDataURL("image/jpeg", 0.93).split(",")[1] ?? "";
  const binary = atob(base64);
  const jpeg = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) jpeg[i] = binary.charCodeAt(i);
  return new Blob([jpegPdf(jpeg, W, H)], { type: "application/pdf" });
}

/** Saves a file: the share sheet on iPhone/iPad (where plain downloads are unreliable), a normal download elsewhere. */
export async function saveFile(blob: Blob, filename: string): Promise<void> {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios && typeof navigator.share === "function") {
    const file = new File([blob], filename, { type: blob.type });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: filename }); return; }
      catch (cause) { if (cause instanceof DOMException && cause.name === "AbortError") return; }
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = filename;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
