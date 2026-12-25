/**
 * Minimal one-page PDF writer for the calling card — no dependencies.
 *
 * Produces a single A4 page with the card front and back stacked at
 * their true print size (3.5 x 2 in = 252 x 144 pt), dashed cut
 * guides, and small labels. The card artwork is embedded as JPEG
 * image XObjects (DCTDecode), rasterized in the browser from the
 * same SVGs the page previews/downloads, so the PDF can never drift
 * from the card design.
 *
 * This module is pure (bytes in, bytes out) so it can be unit-checked
 * outside the browser; DOM rasterization lives in ContactDownloads.
 */

export interface CardImage {
  /** Raw JPEG bytes. */
  jpeg: Uint8Array;
  width: number;
  height: number;
}

// A4 in PostScript points.
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
// Calling card at true size: 3.5 x 2 in.
const CARD_WIDTH = 252;
const CARD_HEIGHT = 144;
const CARD_X = (PAGE_WIDTH - CARD_WIDTH) / 2;
// Card bottom edges (PDF origin is bottom-left).
const FRONT_Y = 596;
const BACK_Y = 412;

const encoder = new TextEncoder();

function escapePdfText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function textLine(
  text: string,
  x: number,
  y: number,
  size: number,
  gray: number,
  letterSpacing = 0,
): string {
  return (
    `BT /F1 ${size} Tf ${gray} g ${letterSpacing} Tc ` +
    `${x.toFixed(2)} ${y.toFixed(2)} Td (${escapePdfText(text)}) Tj ET`
  );
}

function cutGuide(y: number): string {
  const pad = 4;
  return (
    `q 0.6 w [4 4] 0 d 0.62 G ` +
    `${(CARD_X - pad).toFixed(2)} ${(y - pad).toFixed(2)} ` +
    `${CARD_WIDTH + pad * 2} ${CARD_HEIGHT + pad * 2} re S Q`
  );
}

function placeImage(name: string, y: number): string {
  return (
    `q ${CARD_WIDTH} 0 0 ${CARD_HEIGHT} ${CARD_X.toFixed(2)} ${y} cm ` +
    `/${name} Do Q`
  );
}

function contentStream(): string {
  return [
    textLine("Aidrain Alcantara - calling card", CARD_X, 788, 16, 0.1),
    textLine("aidra.in/contactme", CARD_X, 768, 10, 0.45),
    textLine("FRONT", CARD_X, FRONT_Y + CARD_HEIGHT + 10, 9, 0.45, 2),
    placeImage("Im1", FRONT_Y),
    cutGuide(FRONT_Y),
    textLine("BACK (QR)", CARD_X, BACK_Y + CARD_HEIGHT + 10, 9, 0.45, 2),
    placeImage("Im2", BACK_Y),
    cutGuide(BACK_Y),
    textLine(
      "Print at 100% scale (no fit-to-page), then cut along the dashed guides.",
      CARD_X,
      BACK_Y - 28,
      9,
      0.45,
    ),
    textLine(
      "Each card is 3.5 x 2 in. Glue or print double-sided, flipping on the long edge.",
      CARD_X,
      BACK_Y - 42,
      9,
      0.45,
    ),
  ].join("\n");
}

function imageObject(image: CardImage): Uint8Array[] {
  const dict =
    `<< /Type /XObject /Subtype /Image /Width ${image.width} ` +
    `/Height ${image.height} /ColorSpace /DeviceRGB ` +
    `/BitsPerComponent 8 /Filter /DCTDecode /Length ${image.jpeg.length} >>\n` +
    `stream\n`;
  return [encoder.encode(dict), image.jpeg, encoder.encode("\nendstream")];
}

/** Build the one-page calling-card PDF from front/back JPEG artwork. */
export function buildCallingCardPdf(front: CardImage, back: CardImage): Uint8Array {
  const content = encoder.encode(contentStream());

  const objects: Uint8Array[][] = [
    [encoder.encode("<< /Type /Catalog /Pages 2 0 R >>")],
    [encoder.encode("<< /Type /Pages /Kids [3 0 R] /Count 1 >>")],
    [
      encoder.encode(
        `<< /Type /Page /Parent 2 0 R ` +
          `/MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] ` +
          `/Resources << /Font << /F1 5 0 R >> ` +
          `/XObject << /Im1 6 0 R /Im2 7 0 R >> >> /Contents 4 0 R >>`,
      ),
    ],
    [
      encoder.encode(`<< /Length ${content.length} >>\nstream\n`),
      content,
      encoder.encode("\nendstream"),
    ],
    [encoder.encode("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")],
    imageObject(front),
    imageObject(back),
  ];

  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (part: Uint8Array) => {
    parts.push(part);
    length += part.length;
  };

  // Header plus a binary comment so tools treat the file as binary.
  push(encoder.encode("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"));

  objects.forEach((body, index) => {
    offsets.push(length);
    push(encoder.encode(`${index + 1} 0 obj\n`));
    body.forEach(push);
    push(encoder.encode("\nendobj\n"));
  });

  const xrefStart = length;
  const xrefLines = [
    `xref\n0 ${objects.length + 1}\n`,
    "0000000000 65535 f \n",
    ...offsets.map(
      (offset) => `${String(offset).padStart(10, "0")} 00000 n \n`,
    ),
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n` +
      `startxref\n${xrefStart}\n%%EOF\n`,
  ];
  push(encoder.encode(xrefLines.join("")));

  const pdf = new Uint8Array(length);
  let position = 0;
  for (const part of parts) {
    pdf.set(part, position);
    position += part.length;
  }
  return pdf;
}
