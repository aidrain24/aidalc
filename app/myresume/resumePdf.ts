/**
 * Hand-rolled one-page A4 PDF of the resume — no dependencies.
 *
 * Draws real text (selectable, print-crisp) with the standard PDF
 * Type1 fonts (Times for the name, Helvetica for body), mirroring the
 * /myresume sheet: ivory paper, double-rule border, teal/sand
 * accents, left sidebar + right column. Pure bytes-in/bytes-out so
 * it can be validated outside the browser.
 */

import { RESUME } from "./resumeData";

const PAGE_W = 595.28;
const PAGE_H = 841.89;

type RGB = readonly [number, number, number];
const INK: RGB = [0.13, 0.11, 0.14];
const MUTED: RGB = [0.38, 0.36, 0.38];
const TEAL: RGB = [0.16, 0.42, 0.45];
const SAND: RGB = [0.66, 0.53, 0.34];
const RULE: RGB = [0.82, 0.78, 0.70];
const PAPER: RGB = [1, 0.992, 0.965];
const SIDEBAR: RGB = [0.965, 0.955, 0.925];

const encoder = new TextEncoder();
const ops: string[] = [];

function esc(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7e]/g, (ch) => {
      // WinAnsi octal escapes for the few non-ASCII glyphs we use.
      const map: Record<string, string> = { "—": "\\227", "–": "\\226", "·": "\\267", "’": "\\222" };
      return map[ch] ?? "?";
    });
}

/** Approximate rendered width of text in a Type1 font, in points. */
function textWidth(text: string, size: number, font: string): number {
  const serif = font.startsWith("F3") || font.startsWith("F4");
  let units = 0;
  for (const ch of text) {
    if ("ilj.,:;'|! ".includes(ch)) units += 0.28;
    else if ("mwMW".includes(ch)) units += 0.88;
    else if (ch >= "A" && ch <= "Z") units += 0.68;
    else if (ch >= "0" && ch <= "9") units += 0.556;
    else if ("ftr-()/@".includes(ch)) units += 0.36;
    else units += serif ? 0.48 : 0.52;
  }
  return units * size;
}

function wrap(text: string, size: number, font: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && textWidth(candidate, size, font) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function setFill([r, g, b]: RGB) {
  ops.push(`${r} ${g} ${b} rg`);
}
function setStroke([r, g, b]: RGB, width: number) {
  ops.push(`${r} ${g} ${b} RG ${width} w`);
}
function rect(x: number, y: number, w: number, h: number, fill?: RGB, stroke?: RGB, lineWidth = 0.7) {
  if (fill) setFill(fill);
  if (stroke) setStroke(stroke, lineWidth);
  ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${fill && stroke ? "B" : fill ? "f" : "S"}`);
}
function line(x1: number, y1: number, x2: number, y2: number, color: RGB, width = 0.7) {
  setStroke(color, width);
  ops.push(`${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
}
function dottedLine(x1: number, x2: number, y: number, color: RGB) {
  setStroke(color, 0.7);
  ops.push(`[0.1 2.2] 0 d 1 J ${x1.toFixed(2)} ${y.toFixed(2)} m ${x2.toFixed(2)} ${y.toFixed(2)} l S [] 0 d 0 J`);
}
function diamond(cx: number, cy: number, r: number, fill: RGB) {
  setFill(fill);
  ops.push(`${cx} ${cy + r} m ${cx + r} ${cy} l ${cx} ${cy - r} l ${cx - r} ${cy} l f`);
}
function circle(cx: number, cy: number, r: number, fill: RGB) {
  const k = 0.5523 * r;
  setFill(fill);
  ops.push(
    `${(cx + r).toFixed(2)} ${cy.toFixed(2)} m ` +
      `${(cx + r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx + k).toFixed(2)} ${(cy + r).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} c ` +
      `${(cx - k).toFixed(2)} ${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)} c ` +
      `${(cx - r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx - k).toFixed(2)} ${(cy - r).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} c ` +
      `${(cx + k).toFixed(2)} ${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} c f`,
  );
}

interface TextOpts {
  font?: string;
  size?: number;
  color?: RGB;
  align?: "left" | "center" | "right";
  /** Right edge for align=right, center x for align=center. */
  anchor?: number;
  letterSpacing?: number;
}

/** Draw one line; returns nothing. y is the baseline. */
function text(str: string, x: number, y: number, opts: TextOpts = {}) {
  const { font = "F1", size = 9, color = INK, align = "left", anchor, letterSpacing = 0 } = opts;
  const width = textWidth(str, size, font) + letterSpacing * Math.max(0, str.length - 1);
  let startX = x;
  if (align === "center") startX = (anchor ?? x) - width / 2;
  if (align === "right") startX = (anchor ?? x) - width;
  setFill(color);
  ops.push(
    `BT /${font} ${size} Tf ${letterSpacing} Tc ${startX.toFixed(2)} ${y.toFixed(2)} Td (${esc(str)}) Tj ET`,
  );
}

/** Draw wrapped paragraph; returns y below the block. */
function paragraph(
  str: string,
  x: number,
  y: number,
  maxWidth: number,
  opts: TextOpts & { leading?: number } = {},
): number {
  const { size = 8.7, leading = size * 1.32 } = opts;
  const lines = wrap(str, size, opts.font ?? "F1", maxWidth);
  lines.forEach((ln, i) => text(ln, x, y - i * leading, opts));
  return y - lines.length * leading;
}

let sectionIndex = 0;
function sectionHeading(label: string, x: number, y: number, width: number): number {
  sectionIndex += 1;
  const num = String(sectionIndex).padStart(2, "0");
  text(num, x, y, { font: "F4", size: 10.5, color: SAND });
  text(label.toUpperCase(), x + 20, y, { font: "F2", size: 9.6, color: TEAL, letterSpacing: 1.5 });
  line(x, y - 5, x + width, y - 5, SAND, 0.8);
  return y - 19;
}

function buildContent(): string {
  ops.length = 0;
  sectionIndex = 0;

  // Paper + double-rule border with corner accents.
  rect(0, 0, PAGE_W, PAGE_H, PAPER);
  rect(22, 22, PAGE_W - 44, PAGE_H - 44, undefined, SAND, 1.3);
  rect(28.5, 28.5, PAGE_W - 57, PAGE_H - 57, undefined, TEAL, 0.6);
  for (const [cx, cy, dx, dy] of [
    [22, PAGE_H - 22, 1, -1],
    [PAGE_W - 22, PAGE_H - 22, -1, -1],
    [22, 22, 1, 1],
    [PAGE_W - 22, 22, -1, 1],
  ] as const) {
    line(cx, cy, cx + dx * 26, cy, TEAL, 2.2);
    line(cx, cy, cx, cy + dy * 26, TEAL, 2.2);
  }

  // Header.
  text("CURRICULUM VITAE", 0, PAGE_H - 52, {
    font: "F2", size: 7.5, color: SAND, align: "center", anchor: PAGE_W / 2, letterSpacing: 3.2,
  });
  text(RESUME.name, 0, PAGE_H - 80, {
    font: "F4",
    size: 29,
    align: "center",
    anchor: PAGE_W / 2,
  });
  text(RESUME.titleLine.toUpperCase(), 0, PAGE_H - 98, {
    font: "F2",
    size: 9,
    color: TEAL,
    align: "center",
    anchor: PAGE_W / 2,
    letterSpacing: 2.4,
  });
  const ruleY = PAGE_H - 112;
  line(70, ruleY, PAGE_W / 2 - 6, ruleY, TEAL, 1.4);
  line(PAGE_W / 2 + 6, ruleY, PAGE_W - 70, ruleY, SAND, 1.4);
  diamond(PAGE_W / 2, ruleY, 3.4, SAND);

  const top = PAGE_H - 136;
  const leftX = 48;
  const leftW = 164;
  const rightX = 238;
  const rightW = PAGE_W - 48 - rightX;

  // Sidebar tint + column divider.
  rect(38, 40, 188, top - 28, SIDEBAR);
  // Faint geometric motif in sidebar corner (stroke-only circles).
  ops.push("q 38 40 188 " + (top - 28) + " re W n");
  for (const r of [52, 36]) {
    setStroke(RULE, 0.7);
    const cx = 226, cy = top + 8, k = 0.5523 * r;
    ops.push(`${cx + r} ${cy} m ${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r} c ${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy} c ${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r} c ${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy} c S`);
  }
  ops.push("Q");
  line(226, 48, 226, top + 4, RULE, 0.8);

  // ---- Left column ----
  let y = sectionHeading("Contact", leftX, top, leftW);
  const contactLabels = ["PHONE", "EMAIL", "LOCATION", "WEBSITE"];
  RESUME.contact.forEach((entry, i) => {
    text(contactLabels[i] ?? "CONTACT", leftX, y, { font: "F2", size: 6.8, color: SAND, letterSpacing: 1.4 });
    y = paragraph(entry, leftX, y - 10.5, leftW, { size: 8.6, leading: 11.2 }) - 4;
  });

  y = sectionHeading("Objectives", leftX, y - 10, leftW);
  y = paragraph(RESUME.objectives, leftX, y, leftW, { size: 8.6, leading: 11.6 });

  y = sectionHeading("Personal Info", leftX, y - 12, leftW);
  for (const [label, value] of RESUME.personalInformation) {
    text(label, leftX, y, { font: "F2", size: 7.9, color: MUTED });
    text(value, leftX + 72, y, { size: 8.4 });
    y -= 13.2;
  }

  y = sectionHeading("Skills", leftX, y - 10, leftW);
  for (const skill of RESUME.skills) {
    diamond(leftX + 2.4, y + 2.8, 2.1, TEAL);
    y = paragraph(skill, leftX + 10, y, leftW - 10, { size: 8.6, leading: 11.2 }) - 3.4;
  }

  // ---- Right column ----
  const entry = (
    title: string,
    organization: string,
    location: string,
    dates: string,
    startY: number,
    last = false,
  ): number => {
    let ey = startY;
    // Timeline connecting line + node (ring).
    if (!last) line(rightX + 2.6, ey - 26, rightX + 2.6, ey - 1, RULE, 0.8);
    circle(rightX + 2.6, ey + 3, 2.9, SAND);
    circle(rightX + 2.6, ey + 3, 1.7, PAPER);
    const tx = rightX + 13;
    const dateW = dates ? textWidth(dates, 8.1, "F2") + 12 : 0;
    const tw = rightW - 13;
    if (dates) {
      text(dates, 0, ey, { font: "F2", size: 8.1, color: TEAL, align: "right", anchor: rightX + rightW });
    }
    ey = paragraph(title, tx, ey, tw - dateW, { font: "F2", size: 9.5, leading: 11.8 });
    if (organization) {
      ey = paragraph(organization, tx, ey - 0.5, tw, { size: 8.7, leading: 11, color: INK });
    }
    if (location) {
      ey = paragraph(location, tx, ey - 0.5, tw, { size: 8.2, leading: 10.6, color: MUTED });
    }
    return ey - 6;
  };

  let ry = sectionHeading("Education", rightX, top, rightW);
  RESUME.education.forEach((item, i) => {
    ry = entry(item.title, item.organization, item.location, item.dates, ry, i === RESUME.education.length - 1);
  });

  ry = sectionHeading("Work Experience", rightX, ry - 4, rightW);
  RESUME.workExperience.forEach((item, i) => {
    ry = entry(item.title, item.organization, item.location, item.dates, ry, i === RESUME.workExperience.length - 1);
  });

  ry = sectionHeading("Seminars Attended", rightX, ry - 4, rightW);
  for (const [title, date] of RESUME.seminars) {
    const dateW = textWidth(date, 8.3, "F2") + 10;
    const lines = wrap(title, 8.7, "F1", rightW - dateW);
    lines.forEach((ln, i) => text(ln, rightX, ry - i * 11, { size: 8.7 }));
    const lastLine = lines[lines.length - 1] ?? "";
    const leaderStart = rightX + textWidth(lastLine, 8.7, "F1") + 6;
    const leaderEnd = rightX + rightW - dateW + 4;
    if (leaderEnd > leaderStart + 8) {
      dottedLine(leaderStart, leaderEnd, ry - (lines.length - 1) * 11 - 1.5, SAND);
    }
    text(date, 0, ry, { font: "F2", size: 8.3, color: TEAL, align: "right", anchor: rightX + rightW });
    ry -= lines.length * 10.6 + 3.6;
  }

  text("aidra.in/myresume", 0, 42, {
    size: 8,
    color: MUTED,
    align: "center",
    anchor: PAGE_W / 2,
    letterSpacing: 1.4,
  });

  return ops.join("\n");
}

/** Build the one-page A4 resume PDF. */
export function buildResumePdf(): Uint8Array {
  const content = encoder.encode(buildContent());
  const objects: Uint8Array[][] = [
    [encoder.encode("<< /Type /Catalog /Pages 2 0 R >>")],
    [encoder.encode("<< /Type /Pages /Kids [3 0 R] /Count 1 >>")],
    [
      encoder.encode(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
          `/Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R /F4 8 0 R >> >> ` +
          `/Contents 4 0 R >>`,
      ),
    ],
    [
      encoder.encode(`<< /Length ${content.length} >>\nstream\n`),
      content,
      encoder.encode("\nendstream"),
    ],
    [encoder.encode("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>")],
    [encoder.encode("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>")],
    [encoder.encode("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>")],
    [encoder.encode("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>")],
  ];

  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (part: Uint8Array) => {
    parts.push(part);
    length += part.length;
  };

  push(encoder.encode("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"));
  objects.forEach((body, index) => {
    offsets.push(length);
    push(encoder.encode(`${index + 1} 0 obj\n`));
    body.forEach(push);
    push(encoder.encode("\nendobj\n"));
  });
  const xrefStart = length;
  push(
    encoder.encode(
      [
        `xref\n0 ${objects.length + 1}\n`,
        "0000000000 65535 f \n",
        ...offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`),
        `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`,
      ].join(""),
    ),
  );

  const pdf = new Uint8Array(length);
  let position = 0;
  for (const part of parts) {
    pdf.set(part, position);
    position += part.length;
  }
  return pdf;
}
