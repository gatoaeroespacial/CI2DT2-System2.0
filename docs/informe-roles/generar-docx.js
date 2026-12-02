// Genera informe-roles.docx a partir de informe.md y las capturas de img/.
// Uso (requiere el paquete npm "docx"): node generar-docx.js
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel, AlignmentType, LevelFormat,
  Footer, Header, PageNumber, TableOfContents, BorderStyle, ShadingType, PageBreak,
  Table, TableRow, TableCell, WidthType,
} = require("docx");

const ANCHO_TABLA = 9640; // DXA: carta menos márgenes de 1300 a cada lado
function tabla(filas) {
  const datos = filas.filter((f) => !/^\|\s*-/.test(f))
    .map((f) => f.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
  const n = datos[0].length;
  const anchos = n === 3 ? [1900, 5340, 2400] : Array(n).fill(Math.floor(ANCHO_TABLA / n));
  const borde = { style: BorderStyle.SINGLE, size: 4, color: "D1D5DB" };
  return new Table({
    width: { size: ANCHO_TABLA, type: WidthType.DXA },
    columnWidths: anchos,
    rows: datos.map((celdas, i) => new TableRow({
      tableHeader: i === 0,
      children: celdas.map((c, j) => new TableCell({
        width: { size: anchos[j], type: WidthType.DXA },
        shading: i === 0 ? { type: ShadingType.CLEAR, fill: VERDE, color: "auto" } : undefined,
        borders: { top: borde, bottom: borde, left: borde, right: borde },
        margins: { top: 60, bottom: 60, left: 100, right: 100 },
        children: [new Paragraph({ spacing: { after: 0 }, children: runs(c, i === 0 ? { bold: true, color: "FFFFFF" } : { size: 20 }) })],
      })),
    })),
  });
}

const dir = __dirname;
const md = fs.readFileSync(path.join(dir, "informe.md"), "utf8").replace(/^﻿/, "");
const VERDE = "1F5C3A";
const ANCHO_IMG = 600; // px (~6.25")

function tamanoJpeg(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc)
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  throw new Error("JPEG sin SOF");
}

function runs(texto, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let ultimo = 0, m;
  while ((m = re.exec(texto))) {
    if (m.index > ultimo) out.push(new TextRun({ text: texto.slice(ultimo, m.index), ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), bold: true, ...base }));
    else out.push(new TextRun({ text: t.slice(1, -1), font: "Consolas", size: 19, color: "374151", ...base }));
    ultimo = re.lastIndex;
  }
  if (ultimo < texto.length) out.push(new TextRun({ text: texto.slice(ultimo), ...base }));
  return out;
}

let figura = 0;
function imagen(alt, rel, sangria) {
  const archivo = path.join(dir, rel);
  if (!fs.existsSync(archivo)) {
    return [new Paragraph({ children: [new TextRun({ text: `[Captura pendiente: ${alt}]`, italics: true, color: "B91C1C" })] })];
  }
  const buf = fs.readFileSync(archivo);
  const { w, h } = tamanoJpeg(buf);
  const ancho = Math.min(ANCHO_IMG - (sangria ? 30 : 0), w);
  const alto = Math.round((h * ancho) / w);
  figura++;
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 60 },
      children: [new ImageRun({
        type: "jpg", data: buf, transformation: { width: ancho, height: alto },
        altText: { title: alt, description: alt, name: path.basename(rel) },
      })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { after: 200 },
      children: [new TextRun({ text: `Figura ${figura}. `, bold: true, size: 18, color: "4B5563" }), new TextRun({ text: alt, italics: true, size: 18, color: "4B5563" })],
    }),
  ];
}

const cuerpo = [];
let titulo = "Informe";
let lista = 0;
let filasTabla = [];
const lineas = md.split(/\r?\n/);
for (const [indice, linea] of lineas.entries()) {
  const sangria = /^\s{2,}/.test(linea);
  const l = linea.trim();
  if (l.startsWith("|")) {
    filasTabla.push(l);
    if (!(lineas[indice + 1] ?? "").trim().startsWith("|")) {
      cuerpo.push(tabla(filasTabla), new Paragraph({ spacing: { after: 120 }, children: [] }));
      filasTabla = [];
    }
    continue;
  }
  if (!l || l === "---") continue;
  let m;
  if ((m = l.match(/^!\[([^\]]*)\]\(([^)]+)\)$/))) { cuerpo.push(...imagen(m[1], m[2], sangria)); continue; }
  if (l.startsWith("# ")) { titulo = l.slice(2); continue; }
  if (l.startsWith("## ")) { cuerpo.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: cuerpo.length > 0, children: runs(l.slice(3)) })); continue; }
  if (l.startsWith("### ")) { cuerpo.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: runs(l.slice(4)) })); continue; }
  if (l.startsWith("> ")) {
    cuerpo.push(new Paragraph({
      spacing: { before: 120, after: 120 }, indent: { left: 360 },
      border: { left: { style: BorderStyle.SINGLE, size: 18, color: VERDE, space: 8 } },
      shading: { type: ShadingType.CLEAR, fill: "F0F7F2", color: "auto" },
      children: runs(l.slice(2), { italics: true }),
    }));
    continue;
  }
  if ((m = l.match(/^- (.*)$/))) { cuerpo.push(new Paragraph({ numbering: { reference: "vinetas", level: sangria ? 1 : 0 }, children: runs(m[1]) })); continue; }
  if ((m = l.match(/^(\d+)\. (.*)$/))) {
    // Cada lista numerada reinicia en 1: se usa una instancia por lista.
    if (m[1] === "1") lista++;
    cuerpo.push(new Paragraph({ numbering: { reference: "numeros", level: 0, instance: lista }, children: runs(m[2]) }));
    continue;
  }
  cuerpo.push(new Paragraph({ indent: sangria ? { left: 720 } : undefined, children: runs(l) }));
}

const portada = [
  new Paragraph({ spacing: { before: 2400, after: 240 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Universidad de Caldas", size: 28, color: "4B5563" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 480 }, children: [new TextRun({ text: "Centro de Investigación, Innovación, Desarrollo y Transferencia de Tecnología — CI²DT²", size: 24, color: "4B5563" })] }),
  new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [new TextRun(titulo)] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 240 }, children: [new TextRun({ text: "Pruebas funcionales por rol en el ambiente de producción de pruebas", size: 26, color: VERDE })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 1200 }, children: [new TextRun({ text: "Noviembre de 2026", size: 24 })] }),
  new Paragraph({ children: [new PageBreak()] }),
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("Contenido")] }),
  new TableOfContents("Contenido", { hyperlink: true, headingStyleRange: "1-2" }),
];

const fuente = "Calibri";
const doc = new Document({
  creator: "CI²DT²",
  title: titulo,
  // El índice se llena después con docs/entregables-fuente/_datos/actualizar-indices.ps1 (Word).
  styles: {
    default: { document: { run: { font: fuente, size: 22 }, paragraph: { spacing: { after: 100, line: 276 } } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", next: "Normal", run: { font: fuente, size: 48, bold: true, color: VERDE }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: fuente, size: 32, bold: true, color: VERDE }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true, outlineLevel: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: VERDE, space: 4 } } } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: fuente, size: 26, bold: true, color: "111827" }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: {
    config: [
      { reference: "vinetas", levels: [
        { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
        { level: 1, format: LevelFormat.BULLET, text: "◦", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1440, hanging: 360 } } } },
      ] },
      { reference: "numeros", levels: [
        { level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
      ] },
    ],
  },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1300, bottom: 1300, left: 1300, right: 1300 } }, titlePage: true },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "CI²DT² · Informe de funcionamiento por rol", size: 16, color: "6B7280" })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: ["Página ", PageNumber.CURRENT, " de ", PageNumber.TOTAL_PAGES], size: 16, color: "6B7280" })] })] }) },
    children: [...portada, ...cuerpo],
  }],
});

const salida = path.join(dir, "informe-roles.docx");
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(salida, b); console.log(`OK ${salida} (${figura} figuras)`); });
