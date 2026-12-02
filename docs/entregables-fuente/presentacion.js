// Genera "08_Cierre/01_Presentacion_Demo.pptx" (demo empresarial final).
// Uso: NODE_PATH=<carpeta con pptxgenjs> node presentacion.js
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.APPLY_THEME);

const RAIZ = __dirname;
const IMG = path.join(RAIZ, "img");
const CAP = path.join(RAIZ, "..", "informe-roles", "img");
const SALIDA = path.join(RAIZ, "..", "Entregables proyecto", "08_Cierre", "01_Presentacion_Demo.pptx");

const THEME = {
  name: "CI2DT2",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1F2937", lt1: "FFFFFF", dk2: "1F5C3A", lt2: "EEF5F0",
    accent1: "1F5C3A", accent2: "D97706", accent3: "3F7D58", accent4: "1E3A5F",
    accent5: "92400E", accent6: "6B7280", hlink: "1E3A5F", folHlink: "6B7280",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Sistema de información del CI²DT² — Demo final";
pres.author = "Equipo CI2DT2_SYSTEM";
const C = pres.SchemeColor;

// ---------- Layouts ----------
pres.defineSlideMaster({
  title: "PORTADA",
  background: { color: HEX.dk2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 1.7, w: 6.2, h: 2.2, fontSize: 40, bold: true, color: C.background1, valign: "bottom", align: "left", fontFace: THEME.headFontFace }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.7, y: 4.1, w: 6.0, h: 1.6, fontSize: 18, color: "D1E7D9", valign: "top", align: "left" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENIDO",
  background: { color: HEX.lt1 },
  margin: [0.5, 0.6, 0.7, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontSize: 32, bold: true, color: C.text2, valign: "middle", fontFace: THEME.headFontFace }, text: "" } },
    { text: { text: "CI²DT² · Demo final · Proyecto Integrador II", options: { x: 0.6, y: 6.95, w: 8, h: 0.35, fontSize: 10, color: C.accent6 } } },
  ],
  slideNumber: { x: 12.2, y: 6.95, w: 0.5, h: 0.35, fontSize: 10, color: HEX.accent6, align: "right" },
});
pres.defineSlideMaster({
  title: "SECCION",
  background: { color: HEX.dk2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 0.6, w: 12, h: 1.0, fontSize: 36, bold: true, color: C.background1, fontFace: THEME.headFontFace }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 6.95, w: 0.5, h: 0.35, fontSize: 10, color: "D1E7D9", align: "right" },
});

// ---------- Utilidades ----------
const sombra = () => ({ type: "outer", color: "000000", opacity: 0.18, blur: 6, offset: 2, angle: 90 });
function captura(slide, nombre, archivo, x, y, w, ratio) {
  const h = w / ratio;
  slide.addImage({ path: archivo, x, y, w, h, shadow: sombra(), objectName: nombre, altText: nombre });
  return h;
}
function tarjeta(slide, nombre, x, y, w, h, fill = C.background2) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: fill }, objectName: nombre });
}
function circulo(slide, nombre, x, y, d, texto, fill = C.accent1, tam = 16) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill }, objectName: nombre });
  slide.addText(texto, { x, y, w: d, h: d, align: "center", valign: "middle", fontSize: tam, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: nombre + " texto" });
}
const R_CAP = 1093 / 462; // capturas del informe por rol

// ---------- 1. Portada ----------
pres.addSection({ title: "Apertura" });
let s = pres.addSlide({ masterName: "PORTADA", sectionTitle: "Apertura" });
s.addText("Sistema de información del CI²DT²", { placeholder: "title" });
s.addText("Del proyecto en hojas de cálculo a un ciclo de vida trazable, con IA que asiste", { placeholder: "body" });
s.addText("Demo final · Proyecto Integrador II · Universidad de Caldas · Noviembre de 2026", { x: 0.7, y: 6.4, w: 8, h: 0.4, fontSize: 14, color: "D1E7D9", isTextBox: true, objectName: "Pie portada" });
captura(s, "Portal público", path.join(CAP, "portal-01-inicio.jpg"), 7.3, 2.3, 5.4, 1366 / 577);
s.addNotes("Presentación del equipo y del aliado. Mensaje: el CI²DT² ya tiene un sistema desplegado que cubre el ciclo de vida completo del proyecto.");

// ---------- 2. Problema ----------
s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Apertura" });
s.addText("El centro gestionaba sus proyectos sin trazabilidad", { placeholder: "title" });
const sintomas = [
  ["S1", "Información repartida entre archivos y correos"],
  ["S2", "Revisión y aval por correo, sin registro formal"],
  ["S3", "Hitos controlados a mano: vencimientos sin aviso"],
  ["S4", "Horas para consolidar indicadores para la Dirección"],
  ["S5", "Resultados del centro poco visibles hacia afuera"],
];
sintomas.forEach(([cod, txt], i) => {
  const x = 0.6 + i * 2.46;
  tarjeta(s, "Síntoma " + cod, x, 1.7, 2.26, 3.2);
  s.addText(cod, { x: x + 0.25, y: 1.95, w: 1.8, h: 0.8, fontSize: 36, bold: true, color: C.accent1, fontFace: THEME.headFontFace, margin: 0, isTextBox: true, objectName: cod + " código" });
  s.addText(txt, { x: x + 0.25, y: 2.9, w: 1.8, h: 1.8, fontSize: 16, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: cod + " texto" });
});
s.addText("Consecuencia: decisiones con información desactualizada y riesgo de incumplir a SGR, Minciencias y empresas aliadas", { x: 0.6, y: 5.35, w: 12.1, h: 0.8, fontSize: 18, italic: true, color: C.accent5, isTextBox: true, objectName: "Consecuencia" });
s.addNotes("Hallazgo de PI I. Los cinco síntomas son la base de la trazabilidad del backlog.");

// ---------- 3. Solución ----------
pres.addSection({ title: "Solución" });
s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Solución" });
s.addText("Un solo flujo, de la idea al cierre del proyecto", { placeholder: "title" });
s.addText([
  { text: "Formulación → revisión → aval → aprobación → ejecución → finalización", options: { bullet: true, breakLine: true } },
  { text: "Cada cambio de estado queda con responsable, fecha y observaciones", options: { bullet: true, breakLine: true } },
  { text: "Alertas diarias de hitos por plataforma y correo", options: { bullet: true, breakLine: true } },
  { text: "Portal público que se alimenta solo", options: { bullet: true } },
], { x: 0.6, y: 1.7, w: 4.6, h: 4.6, fontSize: 18, color: C.text1, paraSpaceAfter: 14, valign: "top", isTextBox: true, objectName: "Puntos solución" });
s.addImage({ path: path.join(IMG, "estados.png"), x: 5.5, y: 1.6, w: 7.2, h: 7.2 / (1768 / 919), objectName: "Máquina de estados", altText: "Estados del proyecto" });
s.addNotes("Nueve estados. Suspender, reanudar y finalizar se agregaron tras la validación por rol.");

// ---------- 4. Roles ----------
s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Solución" });
s.addText("Cada rol ve y hace solo lo que le corresponde", { placeholder: "title" });
const roles = [
  ["Investigador", "Formula con ayuda de la IA, envía, registra hitos y avances"],
  ["Coordinador", "Revisa las propuestas de su programa y valida avances"],
  ["Director", "Avala, aprueba con acto administrativo, inicia y finaliza"],
  ["Administrador", "Usuarios, roles, catálogos, aliados y asistente de IA"],
  ["Externo", "Recibe notificaciones; el resto responde 403"],
  ["Visitante", "Portal público: programas, convocatorias y portafolio"],
];
roles.forEach(([rol, txt], i) => {
  const col = i % 3, fila = Math.floor(i / 3);
  const x = 0.6 + col * 4.1, y = 1.7 + fila * 2.4;
  tarjeta(s, "Rol " + rol, x, y, 3.85, 2.15);
  circulo(s, "Ícono " + rol, x + 0.3, y + 0.3, 0.6, rol[0], i < 3 ? C.accent1 : C.accent4, 18);
  s.addText(rol, { x: x + 1.05, y: y + 0.3, w: 2.6, h: 0.6, fontSize: 20, bold: true, color: C.text2, valign: "middle", margin: 0, isTextBox: true, objectName: rol + " nombre" });
  s.addText(txt, { x: x + 0.3, y: y + 1.05, w: 3.3, h: 0.95, fontSize: 15, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: rol + " descripción" });
});
s.addNotes("17 políticas de autorización y alcance por programa o proyecto: un recurso ajeno responde 404.");

// ---------- 5. Arquitectura ----------
s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Solución" });
s.addText("Arquitectura limpia, desplegada y a costo cero", { placeholder: "title" });
const hC = 5.0;
s.addImage({ path: path.join(IMG, "componentes.png"), x: 0.6, y: 1.55, w: hC * (1644 / 1194), h: hC, objectName: "Diagrama de componentes", altText: "Componentes" });
const stack = [
  ["Backend", ".NET 10 · Clean Architecture · EF Core + Dapper"],
  ["Base de datos", "SQL Server · 70 tablas · auditoría inmutable"],
  ["Frontend", "Next.js 16 · React 19 · TypeScript"],
  ["IA", "Google Gemini (asistente RAG y agente)"],
  ["Servicios", "Brevo (correo) · cron-job.org (alertas)"],
  ["Despliegue", "MonsterASP + Vercel · GitHub Actions"],
];
stack.forEach(([k, v], i) => {
  const y = 1.65 + i * 0.82;
  s.addText(k, { x: 7.7, y, w: 5, h: 0.32, fontSize: 14, bold: true, color: C.accent1, margin: 0, isTextBox: true, objectName: "Stack " + k });
  s.addText(v, { x: 7.7, y: y + 0.32, w: 5, h: 0.4, fontSize: 15, color: C.text1, margin: 0, isTextBox: true, objectName: "Stack valor " + k });
});
s.addNotes("SQL Server por integridad relacional, disparadores de inmutabilidad y hosting gratuito disponible.");

// ---------- 6. Demo ----------
pres.addSection({ title: "Demo" });
s = pres.addSlide({ masterName: "SECCION", sectionTitle: "Demo" });
s.addText("Demo en vivo: el ciclo de vida completo", { placeholder: "title" });
const pasos = ["Portal y acceso seguro", "Formular con el agente de IA", "Revisión del Coordinador", "Aval y aprobación del Director", "Avances, hitos y alertas", "Finalizar y publicar"];
s.addShape(pres.shapes.LINE, { x: 1.6, y: 3.55, w: 10.0, h: 0, line: { color: "7FAF8F", width: 2 }, objectName: "Línea de tiempo" });
pasos.forEach((p, i) => {
  const x = 0.7 + i * 2.0;
  circulo(s, "Paso " + (i + 1), x + 0.475, 3.05, 1.0, String(i + 1), C.accent2, 26);
  s.addText(p, { x, y: 4.3, w: 1.95, h: 1.2, fontSize: 16, color: C.background1, align: "center", valign: "top", margin: 0, isTextBox: true, objectName: "Paso texto " + (i + 1) });
});
s.addText("Investigador → Coordinador → Director, con cuentas ficticias en el ambiente desplegado", { x: 0.7, y: 6.0, w: 11, h: 0.5, fontSize: 16, italic: true, color: "D1E7D9", isTextBox: true, objectName: "Nota demo" });
s.addNotes("Seguir el guion del video (08_Cierre/02). Tener el video grabado como plan B.");

// ---------- 7. Reglas ----------
s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Demo" });
s.addText("Las reglas institucionales viven en el sistema", { placeholder: "title" });
const hR = captura(s, "Aprobación sin acto bloqueada", path.join(CAP, "director-08-aprobacion-sin-acto.jpg"), 0.6, 1.8, 7.0, R_CAP);
s.addText("Sin el acto administrativo, la aprobación se rechaza", { x: 0.6, y: 1.8 + hR + 0.15, w: 7, h: 0.4, fontSize: 12, color: C.accent6, isTextBox: true, objectName: "Pie captura reglas" });
const reglas = [
  "No se envía una propuesta incompleta",
  "Devolver exige observaciones",
  "Sin acto administrativo no se aprueba",
  "Nadie valida su propio avance",
  "No se finaliza con hitos abiertos",
];
reglas.forEach((r, i) => {
  const y = 1.8 + i * 0.85;
  circulo(s, "Regla " + (i + 1), 8.1, y, 0.5, "✓", C.accent1, 16);
  s.addText(r, { x: 8.8, y, w: 3.9, h: 0.5, fontSize: 16, color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: "Regla texto " + (i + 1) });
});
s.addNotes("Cada regla tiene prueba automática. Los documentos guardan su huella SHA-256.");

// ---------- 8. IA ----------
pres.addSection({ title: "IA y calidad" });
s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "IA y calidad" });
s.addText("La IA asiste; la persona decide", { placeholder: "title" });
[
  ["Asistente de consultas (RAG)", "director-20-asistente-ia.jpg", ["Preguntas en lenguaje natural sobre el centro", "Sin datos personales: se bloquean antes de llegar al modelo"]],
  ["Agente de formulación", "director-21-agente-formulacion.jpg", ["Analiza los términos de referencia de la convocatoria", "Redacta secciones editables y evalúa la alineación"]],
].forEach(([tit, img, pts], i) => {
  const x = 0.6 + i * 6.2;
  s.addText(tit, { x, y: 1.5, w: 5.9, h: 0.5, fontSize: 20, bold: true, color: C.text2, margin: 0, isTextBox: true, objectName: tit });
  const h = captura(s, "Captura " + tit, path.join(CAP, img), x, 2.1, 5.9, R_CAP);
  s.addText(pts.map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < pts.length - 1 } })), { x, y: 2.1 + h + 0.2, w: 5.9, h: 1.4, fontSize: 15, color: C.text1, paraSpaceAfter: 6, valign: "top", isTextBox: true, objectName: "Puntos " + tit });
});
s.addNotes("Gemini gratuito: no cargar documentos confidenciales hasta pasar a un plan de pago. Sin clave, la IA responde 503 y el resto sigue funcionando.");

// ---------- 9. Calidad ----------
s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "IA y calidad" });
s.addText("Verificado, no solo construido", { placeholder: "title" });
[["266", "pruebas automáticas en verde"], ["21/21", "escenarios de aceptación"], ["44/44", "procesos validados por rol"], ["0", "vulnerabilidades en SonarCloud"]].forEach(([n, l], i) => {
  const x = 0.6 + i * 3.1;
  s.addText(n, { x, y: 1.5, w: 2.9, h: 1.0, fontSize: 54, bold: true, color: C.accent1, fontFace: THEME.headFontFace, margin: 0, isTextBox: true, objectName: "Cifra " + l });
  s.addText(l, { x, y: 2.5, w: 2.9, h: 0.5, fontSize: 15, color: C.accent6, margin: 0, isTextBox: true, objectName: "Etiqueta " + l });
});
s.addChart(pres.charts.BAR, [{ name: "Pruebas", labels: ["Unitarias", "Integración (SQL Server real)", "Frontend (Vitest)"], values: [123, 106, 37] }], {
  x: 0.6, y: 3.4, w: 6.4, h: 3.3, barDir: "bar", chartColors: [HEX.accent1], showValue: true, dataLabelPosition: "outEnd",
  dataLabelFontSize: 12, dataLabelColor: HEX.dk1, dataLabelFontFace: "+mn-lt",
  showTitle: true, title: "Pruebas por capa", titleFontSize: 14, titleColor: HEX.dk2, titleFontFace: "+mn-lt",
  catAxisLabelColor: HEX.dk1, catAxisLabelFontSize: 12, catAxisLabelFontFace: "+mn-lt", valAxisHidden: true,
  valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, objectName: "Gráfico de pruebas",
});
s.addText([
  { text: "Cada push compila, revisa formato y corre todas las pruebas", options: { bullet: true, breakLine: true } },
  { text: "Lo generado con IA se revisó y quedó en la bitácora", options: { bullet: true, breakLine: true } },
  { text: "El ciclo de vida completo se probó de punta a punta", options: { bullet: true } },
], { x: 7.4, y: 3.6, w: 5.3, h: 3.0, fontSize: 16, color: C.text1, paraSpaceAfter: 12, valign: "top", isTextBox: true, objectName: "Puntos calidad" });
s.addNotes("Pruebas de integración contra SQL Server real en CI. Análisis estático limpio desde el commit 8a581fb.");

// ---------- 10. Validación ----------
pres.addSection({ title: "Validación y negocio" });
s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Validación y negocio" });
s.addText("La validación encontró 13 hallazgos y corregimos 11", { placeholder: "title" });
[["44", "procesos recorridos en 6 roles"], ["13", "hallazgos encontrados"], ["11", "corregidos y verificados"]].forEach(([n, l], i) => {
  const y = 1.6 + i * 1.25;
  s.addText(n, { x: 0.6, y, w: 1.6, h: 0.9, fontSize: 44, bold: true, color: i === 2 ? C.accent1 : C.accent2, fontFace: THEME.headFontFace, margin: 0, valign: "middle", isTextBox: true, objectName: "Cifra validación " + i });
  s.addText(l, { x: 2.3, y, w: 3.3, h: 0.9, fontSize: 17, color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: "Etiqueta validación " + i });
});
tarjeta(s, "Decisión", 0.6, 5.45, 5.0, 1.25);
s.addText([{ text: "Decisión: iterar → continuar", options: { bold: true, breakLine: true, color: C.text2 } }, { text: "Pendiente: sesión con usuarios del CI²DT² (etapa B)", options: {} }], { x: 0.8, y: 5.5, w: 4.7, h: 1.15, fontSize: 15, color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: "Texto decisión" });
const hV = captura(s, "Autovalidación bloqueada", path.join(CAP, "inv-15-autovalidacion.jpg"), 6.1, 1.7, 6.6, 1366 / 577);
s.addText("Hallazgo de control interno: el IP podía validar su propio avance. Ya no puede.", { x: 6.1, y: 1.7 + hV + 0.15, w: 6.6, h: 0.6, fontSize: 13, color: C.accent6, isTextBox: true, objectName: "Pie captura validación" });
s.addNotes("Los 2 hallazgos abiertos dependen del CI²DT²: texto de la política de datos y vista de solo lectura para Externos.");

// ---------- 11. Negocio ----------
s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Validación y negocio" });
s.addText("El beneficio supera el costo en todos los escenarios", { placeholder: "title" });
s.addText("USD 0", { x: 0.6, y: 1.6, w: 4.2, h: 1.0, fontSize: 54, bold: true, color: C.accent1, fontFace: THEME.headFontFace, margin: 0, isTextBox: true, objectName: "Cifra costo" });
s.addText("al mes de infraestructura en el piloto actual", { x: 0.6, y: 2.6, w: 4.2, h: 0.5, fontSize: 15, color: C.accent6, margin: 0, isTextBox: true, objectName: "Etiqueta costo" });
s.addText("312 h", { x: 0.6, y: 3.4, w: 4.2, h: 1.0, fontSize: 54, bold: true, color: C.accent2, fontFace: THEME.headFontFace, margin: 0, isTextBox: true, objectName: "Cifra horas" });
s.addText("al año recuperadas (≈ COP 18,7 millones), según supuestos por validar en el piloto", { x: 0.6, y: 4.4, w: 4.2, h: 0.9, fontSize: 15, color: C.accent6, margin: 0, isTextBox: true, objectName: "Etiqueta horas" });
s.addChart(pres.charts.BAR, [
  { name: "Costo anual", labels: ["A · Piloto", "B · Servicios de pago", "C · Institucional"], values: [6.72, 11.76, 8.16] },
  { name: "Beneficio anual", labels: ["A · Piloto", "B · Servicios de pago", "C · Institucional"], values: [18.72, 18.72, 18.72] },
], {
  x: 5.3, y: 1.5, w: 7.4, h: 5.1, barDir: "col", barGrouping: "clustered", chartColors: [HEX.accent6, HEX.accent1],
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0", dataLabelFontSize: 12, dataLabelColor: HEX.dk1, dataLabelFontFace: "+mn-lt",
  showTitle: true, title: "Millones de COP por año", titleFontSize: 14, titleColor: HEX.dk2, titleFontFace: "+mn-lt",
  catAxisLabelColor: HEX.dk1, catAxisLabelFontSize: 12, catAxisLabelFontFace: "+mn-lt", valAxisHidden: true,
  valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: true, legendPos: "b", legendFontSize: 12, legendFontFace: "+mn-lt", legendColor: HEX.dk1,
  objectName: "Gráfico costo beneficio",
});
s.addNotes("Costo incluye mantenimiento (14 h/mes). Los beneficios no monetarios (cumplimiento, trazabilidad) no están incluidos.");

// ---------- 12. Hoja de ruta ----------
s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Validación y negocio" });
s.addText("Hoja de ruta: del piloto a la Universidad", { placeholder: "title" });
const wH = 10.6;
s.addImage({ path: path.join(IMG, "hoja-ruta.png"), x: (13.333 - wH) / 2, y: 1.45, w: wH, h: wH / (1417 / 576), objectName: "Hoja de ruta", altText: "Hoja de ruta" });
s.addText("Paso a producción: ≥ 80 % de los proyectos activos en la plataforma y SUS ≥ 68 · Producción institucional: disponibilidad ≥ 99 %", { x: 0.6, y: 6.0, w: 12.1, h: 0.6, fontSize: 15, italic: true, color: C.text2, isTextBox: true, objectName: "Criterios de paso" });
s.addNotes("H0 preparación, H1 piloto (meses 1-2), H2 producción institucional (2-6), H3 integración y analítica (6-12).");

// ---------- 13. Cierre ----------
pres.addSection({ title: "Cierre" });
s = pres.addSlide({ masterName: "SECCION", sectionTitle: "Cierre" });
s.addText("Lo que necesitamos del CI²DT² para el piloto", { placeholder: "title" });
[
  ["Política de datos", "Texto oficial para publicar y pedir el consentimiento"],
  ["Sesión de validación", "Usuarios y expertos del centro (etapa B)"],
  ["Responsable funcional", "Una persona que administre usuarios y catálogos"],
  ["Infraestructura", "Servidor institucional o plan de pago para el Horizonte 2"],
].forEach(([t, d], i) => {
  const x = 0.7 + i * 3.05;
  tarjeta(s, "Pedido " + t, x, 2.0, 2.8, 3.0, "2B6B47");
  circulo(s, "Número pedido " + (i + 1), x + 0.3, 2.3, 0.6, String(i + 1), C.accent2, 18);
  s.addText(t, { x: x + 0.3, y: 3.05, w: 2.3, h: 0.8, fontSize: 18, bold: true, color: C.background1, valign: "top", margin: 0, isTextBox: true, objectName: "Pedido título " + (i + 1) });
  s.addText(d, { x: x + 0.3, y: 3.9, w: 2.3, h: 1.0, fontSize: 15, color: "D1E7D9", valign: "top", margin: 0, isTextBox: true, objectName: "Pedido texto " + (i + 1) });
});
s.addText("Gracias · Preguntas", { x: 0.7, y: 5.7, w: 12, h: 0.8, fontSize: 28, bold: true, color: C.background1, fontFace: THEME.headFontFace, isTextBox: true, objectName: "Gracias" });
s.addNotes("Cerrar con la decisión pedida: aprobar el paso al piloto con proyectos reales.");

(async () => {
  await pres.writeFile({ fileName: SALIDA });
  await applyTheme(SALIDA, THEME);
  console.log("OK " + SALIDA);
})();
