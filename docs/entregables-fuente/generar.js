// Genera los entregables .docx de "docs/Entregables proyecto" a partir de los Markdown de esta carpeta.
// Uso (requiere el paquete npm "docx"): node generar.js [ruta/relativa.md ...]
//
// Convenciones del Markdown de entrada:
//   - Encabezado YAML simple entre "---": titulo, subtitulo, version, indice (si/no).
//   - "# " título de sección (nivel 1), "## " nivel 2, "### " nivel 3.
//   - Tablas con "|", listas con "-" o "1.", citas con ">", código con ``` y figuras con ![pie](ruta).
//   - Énfasis **negrita**, *cursiva* y `código` en línea; enlaces [texto](url).
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel, AlignmentType, LevelFormat, Footer, Header,
  PageNumber, TableOfContents, BorderStyle, ShadingType, PageBreak, Table, TableRow, TableCell, WidthType,
  ExternalHyperlink, VerticalAlign, TableLayoutType,
} = require("docx");

const RAIZ = __dirname;
const SALIDA = path.join(RAIZ, "..", "Entregables proyecto");
const VERDE = "1F5C3A";
const GRIS = "4B5563";
const FUENTE = "Calibri";
const ANCHO_PAGINA = 12240 - 2 * 1200; // carta con márgenes de 1200 DXA
const ANCHO_IMG = 620;

function tamanoImagen(buf, ext) {
  if (ext === "png") return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc)
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  throw new Error("Imagen sin dimensiones");
}

function runs(texto, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)]+\))/g;
  let ultimo = 0, m;
  const plano = (t) => t.replace(/\[ \]/g, "☐").replace(/\[x\]/gi, "☑");
  while ((m = re.exec(texto))) {
    if (m.index > ultimo) out.push(new TextRun({ text: plano(texto.slice(ultimo, m.index)), ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), bold: true, ...base }));
    else if (t.startsWith("`")) out.push(new TextRun({ text: t.slice(1, -1), font: "Consolas", size: 18, color: "374151", ...base }));
    else if (t.startsWith("[")) {
      const [, txt, url] = t.match(/\[([^\]]+)\]\(([^)]+)\)/);
      if (/^https?:/.test(url))
        out.push(new ExternalHyperlink({ link: url, children: [new TextRun({ text: txt, style: "Hyperlink", ...base })] }));
      else out.push(new TextRun({ text: txt, italics: true, ...base }));
    } else out.push(new TextRun({ text: t.slice(1, -1), italics: true, ...base }));
    ultimo = re.lastIndex;
  }
  if (ultimo < texto.length) out.push(new TextRun({ text: plano(texto.slice(ultimo)), ...base }));
  return out;
}

function tabla(filas) {
  const datos = filas.filter((f) => !/^\|\s*:?-{2,}/.test(f))
    .map((f) => f.replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|")));
  const n = Math.max(...datos.map((d) => d.length));
  datos.forEach((d) => { while (d.length < n) d.push(""); });
  // Ancho proporcional al contenido promedio de cada columna (acotado), sin bajar del encabezado.
  const pesos = Array.from({ length: n }, (_, j) => {
    const cuerpo = datos.slice(1).map((d) => d[j].replace(/[`*]/g, "").length);
    const promedio = cuerpo.length ? cuerpo.reduce((a, b) => a + b, 0) / cuerpo.length : 8;
    const maximo = cuerpo.length ? Math.max(...cuerpo) : 8;
    // Ninguna palabra corta (≤ 14 caracteres) debe partirse: la columna mide al menos su palabra más larga.
    const palabra = Math.max(...datos.map((d) => Math.max(...d[j].replace(/[`*]/g, "").split(/[\s/]+/)
      .map((p) => (p.length <= 14 ? p.length : 0)))));
    return Math.max(palabra * 1.15 + 1.5, Math.min(42, 0.7 * promedio + 0.3 * Math.min(maximo, 60)), 4);
  });
  const tamano = n >= 6 ? 16 : 18;
  const total = pesos.reduce((a, b) => a + b, 0);
  const anchos = pesos.map((p) => Math.floor((ANCHO_PAGINA * p) / total));
  // Mínimo absoluto: la palabra más larga (≤ 14 caracteres) de la columna cabe sin partirse.
  const porCaracter = tamano === 16 ? 78 : 88;
  const minimos = Array.from({ length: n }, (_, j) => Math.max(...datos.map((d) => Math.max(...d[j].replace(/[`*]/g, "")
    .split(/[\s/]+/).map((p) => (p.length <= 14 ? p.length : 0))))) * porCaracter + 260);
  for (let j = 0; j < n; j++) {
    let falta = minimos[j] - anchos[j];
    while (falta > 0) {
      const k = anchos.indexOf(Math.max(...anchos.filter((_, i) => i !== j && anchos[i] > minimos[i] + 50)));
      if (k < 0) break;
      const dar = Math.min(falta, anchos[k] - minimos[k]);
      anchos[k] -= dar; anchos[j] += dar; falta -= dar;
    }
  }
  anchos[n - 1] += ANCHO_PAGINA - anchos.reduce((a, b) => a + b, 0);
  const borde = { style: BorderStyle.SINGLE, size: 4, color: "D1D5DB" };
  return new Table({
    width: { size: ANCHO_PAGINA, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: anchos,
    rows: datos.map((celdas, i) => new TableRow({
      tableHeader: i === 0,
      cantSplit: true,
      children: celdas.map((c, j) => new TableCell({
        width: { size: anchos[j], type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        shading: i === 0 ? { type: ShadingType.CLEAR, fill: VERDE, color: "auto" }
          : i % 2 === 0 ? { type: ShadingType.CLEAR, fill: "F3F7F4", color: "auto" } : undefined,
        borders: { top: borde, bottom: borde, left: borde, right: borde },
        margins: { top: 50, bottom: 50, left: 90, right: 90 },
        children: c.split(/<br\s*\/?>/).map((parte) => new Paragraph({
          spacing: { after: 0, line: 250 },
          children: runs(parte, i === 0 ? { bold: true, color: "FFFFFF", size: tamano } : { size: tamano }),
        })),
      })),
    })),
  });
}

function leerMeta(texto) {
  const meta = {};
  const m = texto.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return { meta, cuerpo: texto };
  for (const linea of m[1].split(/\r?\n/)) {
    const [k, ...v] = linea.split(":");
    if (k.trim()) meta[k.trim()] = v.join(":").trim();
  }
  return { meta, cuerpo: texto.slice(m[0].length) };
}

function construir(archivoMd) {
  const dirMd = path.dirname(archivoMd);
  const { meta, cuerpo: crudo } = leerMeta(fs.readFileSync(archivoMd, "utf8").replace(/^﻿/, ""));
  // "@incluir archivo.md" inserta el cuerpo de otro Markdown (sin su encabezado YAML).
  const md = crudo.replace(/^@incluir (.+)$/gm, (_, rel) =>
    leerMeta(fs.readFileSync(path.resolve(dirMd, rel.trim()), "utf8").replace(/^﻿/, "")).cuerpo);
  const cuerpo = [];
  let figura = 0, tablaN = 0, lista = 0, filasTabla = [], codigo = null;
  const lineas = md.split(/\r?\n/);
  for (const [i, linea] of lineas.entries()) {
    if (codigo !== null) {
      if (linea.trim().startsWith("```")) {
        cuerpo.push(...codigo.map((l, k) => new Paragraph({
          shading: { type: ShadingType.CLEAR, fill: "F3F4F6", color: "auto" },
          spacing: { before: k === 0 ? 80 : 0, after: k === codigo.length - 1 ? 120 : 0, line: 240 },
          indent: { left: 200, right: 200 },
          children: [new TextRun({ text: l || " ", font: "Consolas", size: 17, color: "111827" })],
        })));
        codigo = null;
      } else codigo.push(linea);
      continue;
    }
    const sangria = /^\s{2,}/.test(linea);
    const l = linea.trim();
    if (l.startsWith("```")) { codigo = []; continue; }
    if (l.startsWith("|")) {
      filasTabla.push(l);
      if (!(lineas[i + 1] ?? "").trim().startsWith("|")) {
        cuerpo.push(tabla(filasTabla), new Paragraph({ spacing: { after: 60 }, children: [] }));
        filasTabla = [];
      }
      continue;
    }
    if (!l) continue;
    if (l === "---") { cuerpo.push(new Paragraph({ children: [new PageBreak()] })); continue; }
    let m;
    if ((m = l.match(/^!\[([^\]]*)\]\(([^)]+)\)$/))) {
      const ruta = path.resolve(dirMd, m[2]);
      if (!fs.existsSync(ruta)) throw new Error(`Falta la imagen ${ruta} (${archivoMd})`);
      const buf = fs.readFileSync(ruta);
      const ext = path.extname(ruta).slice(1).toLowerCase() === "png" ? "png" : "jpg";
      const { w, h } = tamanoImagen(buf, ext);
      const ancho = Math.min(ANCHO_IMG, w);
      figura++;
      cuerpo.push(
        new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 40 },
          children: [new ImageRun({ type: ext, data: buf, transformation: { width: ancho, height: Math.round((h * ancho) / w) },
            altText: { title: m[1], description: m[1], name: path.basename(ruta) } })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 180 },
          children: [new TextRun({ text: `Figura ${figura}. `, bold: true, size: 18, color: GRIS }), new TextRun({ text: m[1], italics: true, size: 18, color: GRIS })] }),
      );
      continue;
    }
    if ((m = l.match(/^Tabla:\s*(.*)$/))) {
      tablaN++;
      cuerpo.push(new Paragraph({ keepNext: true, spacing: { before: 120, after: 60 },
        children: [new TextRun({ text: `Tabla ${tablaN}. `, bold: true, size: 18, color: GRIS }), new TextRun({ text: m[1], italics: true, size: 18, color: GRIS })] }));
      continue;
    }
    if (l.startsWith("### ")) { cuerpo.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: runs(l.slice(4)) })); continue; }
    if (l.startsWith("## ")) { cuerpo.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: runs(l.slice(3)) })); continue; }
    if (l.startsWith("# ")) { cuerpo.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: runs(l.slice(2)) })); continue; }
    if (l.startsWith("> ")) {
      cuerpo.push(new Paragraph({
        spacing: { before: 100, after: 120 }, indent: { left: 300 },
        border: { left: { style: BorderStyle.SINGLE, size: 18, color: VERDE, space: 8 } },
        shading: { type: ShadingType.CLEAR, fill: "F0F7F2", color: "auto" },
        children: runs(l.slice(2)),
      }));
      continue;
    }
    if ((m = l.match(/^[-*] (.*)$/))) { cuerpo.push(new Paragraph({ numbering: { reference: "vinetas", level: sangria ? 1 : 0 }, children: runs(m[1]) })); continue; }
    if ((m = l.match(/^(\d+)\. (.*)$/))) {
      if (m[1] === "1" && !sangria) lista++;
      cuerpo.push(new Paragraph({ numbering: { reference: "numeros", level: sangria ? 1 : 0, instance: lista }, children: runs(m[2]) }));
      continue;
    }
    cuerpo.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, indent: sangria ? { left: 720 } : undefined, children: runs(l) }));
  }

  const titulo = meta.titulo ?? path.basename(archivoMd, ".md");
  const portada = [
    new Paragraph({ spacing: { before: 1600, after: 120 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "UNIVERSIDAD DE CALDAS", bold: true, size: 26, color: GRIS })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: "Proyecto Integrador II · Agosto – diciembre 2026", size: 22, color: GRIS })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 900 }, children: [new TextRun({ text: "Sistema de información del CI²DT² (CI2DT2_SYSTEM)", size: 22, color: GRIS })] }),
    new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [new TextRun(titulo)] }),
    ...(meta.subtitulo ? [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 200 }, children: [new TextRun({ text: meta.subtitulo, size: 26, color: VERDE })] })] : []),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 1400, after: 60 }, children: [new TextRun({ text: `Entidad aliada: CI²DT² — Universidad de Caldas`, size: 22 })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: `Versión ${meta.version ?? "1.0"} · ${meta.fecha ?? "Noviembre de 2026"}`, size: 22 })] }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
  if ((meta.indice ?? "si") !== "no")
    portada.push(
      // Título visual sin estilo de encabezado, para que el índice no se liste a sí mismo.
      new Paragraph({ spacing: { after: 240 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "9CA3AF", space: 4 } }, children: [new TextRun({ text: "Contenido", bold: true, size: 32, color: VERDE })] }),
      new TableOfContents("Contenido", { hyperlink: true, headingStyleRange: "1-2" }),
      new Paragraph({ children: [new PageBreak()] }),
    );

  return new Document({
    creator: "Equipo CI2DT2_SYSTEM",
    title: titulo,
    description: meta.subtitulo ?? "",
    // El índice se llena después con _datos/actualizar-indices.ps1 (Word), así se ve en cualquier visor.
    styles: {
      default: { document: { run: { font: FUENTE, size: 21 }, paragraph: { spacing: { after: 100, line: 276 } } } },
      paragraphStyles: [
        { id: "Title", name: "Title", basedOn: "Normal", next: "Normal", run: { font: FUENTE, size: 44, bold: true, color: VERDE }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FUENTE, size: 30, bold: true, color: VERDE }, paragraph: { spacing: { before: 320, after: 140 }, keepNext: true, outlineLevel: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: VERDE, space: 4 } } } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FUENTE, size: 25, bold: true, color: "111827" }, paragraph: { spacing: { before: 260, after: 100 }, keepNext: true, outlineLevel: 1 } },
        { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FUENTE, size: 22, bold: true, color: VERDE }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 2 } },
      ],
    },
    numbering: {
      config: [
        { reference: "vinetas", levels: [
          { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 640, hanging: 320 } } } },
          { level: 1, format: LevelFormat.BULLET, text: "◦", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1280, hanging: 320 } } } },
        ] },
        { reference: "numeros", levels: [
          { level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 640, hanging: 360 } } } },
          { level: 1, format: LevelFormat.LOWER_LETTER, text: "%2)", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1280, hanging: 360 } } } },
        ] },
      ],
    },
    sections: [{
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1200, bottom: 1200, left: 1200, right: 1200 } }, titlePage: true },
      headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `CI²DT² · ${titulo}`, size: 16, color: "6B7280" })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: ["Página ", PageNumber.CURRENT, " de ", PageNumber.TOTAL_PAGES], size: 16, color: "6B7280" })] })] }) },
      children: [...portada, ...cuerpo],
    }],
  });
}

function fuentes(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "img" || e.name.startsWith("_") ? [] : fuentes(p);
    return /^\d\d_.*\.md$/.test(e.name) ? [p] : [];
  });
}

(async () => {
  const pedidos = process.argv.slice(2).map((a) => path.resolve(RAIZ, a));
  const lista = pedidos.length ? pedidos : fuentes(RAIZ);
  for (const archivo of lista) {
    const relativo = path.relative(RAIZ, archivo);
    const destino = path.join(SALIDA, relativo.replace(/\.md$/, ".docx"));
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, await Packer.toBuffer(construir(archivo)));
    console.log(`OK ${path.relative(SALIDA, destino)}`);
  }
})().catch((e) => { console.error(e); process.exit(1); });
