---
titulo: Guion del Video de Demostración y de la Demo en Vivo
subtitulo: Secuencia, tiempos, cuentas de prueba, mensajes clave y lista de preparación
version: 2.0
---
# 1. Datos del video

| Campo | Valor |
|---|---|
| Duración objetivo | 8 a 10 minutos (video) · 20 minutos (demo en vivo) |
| Ambiente | Producción del MVP: `https://ci-2-dt-2-system2-0.vercel.app` |
| Datos | Semilla de pruebas (usuarios y proyectos ficticios); nunca datos reales |
| Formato | 1080p, grabación de pantalla con narración; subtítulos en español |
| Enlace del video publicado | [Por completar: enlace de YouTube no listado o Drive institucional] |
| Responsables | Juan Mauricio Arias Hernández y Juan Pablo Osorno Gil (narración, grabación y edición: [Por completar reparto]) |

# 2. Preparación (lista de chequeo)

☐ Semilla de pruebas cargada y propuesta de demostración en "En elaboración" con una fuente de financiación registrada.
☐ Tres navegadores o perfiles con sesión iniciada: Investigador, Coordinador del programa y Director (las contraseñas no se muestran en pantalla).
☐ Un PDF ficticio para el acto administrativo y otro para la evidencia del hito.
☐ Un documento de términos de referencia de convocatoria (público, no confidencial) para el agente de formulación.
☐ Clave de Gemini configurada y una consulta de prueba hecha minutos antes (evita la latencia del primer uso).
☐ Panel de Brevo y de cron-job.org abiertos en pestañas aparte.
☐ Notificaciones del sistema operativo silenciadas; zoom del navegador al 110 %.
☐ Plan B: video grabado disponible por si falla la red durante la demo en vivo.

# 3. Guion del video

Tabla: Escenas del video de demostración

| N.º | Tiempo | Pantalla | Acción | Narración (mensaje clave) |
|---|---|---|---|---|
| 1 | 0:00–0:40 | Diapositiva del problema | — | "El CI²DT² gestionaba sus proyectos en hojas de cálculo y correos: sin trazabilidad, sin alertas y sin visibilidad externa." |
| 2 | 0:40–1:30 | Portal público | Inicio, programas, portafolio, ficha de un proyecto | "La cara pública del centro se alimenta sola: solo se publican proyectos aprobados, en ejecución o finalizados." |
| 3 | 1:30–2:15 | Login | Contraseña errada (mensaje genérico) → ingreso del Investigador → aceptación de la política de datos | "Seguridad desde la entrada: bloqueo por intentos, sesión corta y consentimiento registrado." |
| 4 | 2:15–3:30 | Agente de formulación | Cargar TDR → criterios extraídos → redactar una sección → evaluar alineación | "La IA analiza la convocatoria y propone un borrador editable. La IA asiste; el investigador decide." |
| 5 | 3:30–4:15 | Ficha de la propuesta | Lista de verificación en verde → "Enviar a revisión" | "El sistema no deja enviar una propuesta incompleta." |
| 6 | 4:15–5:00 | Coordinador | Notificación → intento de devolver sin observaciones (bloqueado) → aprobar | "Cada decisión queda con responsable, fecha y observaciones." |
| 7 | 5:00–6:15 | Director | Aval → intento de aprobar sin acto (error) → adjuntar acto (SHA-256) → aprobar → iniciar ejecución | "Las reglas institucionales viven en el sistema, no en la memoria de las personas." |
| 8 | 6:15–7:15 | Investigador y Coordinador | Crear hito → registrar avance → el IP no puede validarlo → el Coordinador lo valida | "Control interno: nadie valida su propio trabajo." |
| 9 | 7:15–7:50 | Bandeja y correo | Avisos del motor de alertas; registro de Brevo y ejecución de cron-job.org | "Las alertas llegan solas, todos los días a las 6:00 a. m." |
| 10 | 7:50–8:30 | Director | Intento de finalizar con hito abierto (bloqueado) → completar hito → finalizar → portal muestra "Finalizado" | "El ciclo de vida completo, de la idea al cierre, en un solo lugar." |
| 11 | 8:30–9:10 | Tablero y asistente | Tablero del centro; pregunta al asistente RAG; pregunta por datos personales (denegada) | "La Dirección consulta en lenguaje natural sin exponer datos personales." |
| 12 | 9:10–9:45 | Diapositiva de cierre | — | "266 pruebas automáticas, análisis estático limpio, desplegado y listo para el piloto con proyectos reales." |

# 4. Demo en vivo (20 minutos)

Se sigue la misma secuencia con más detalle, según el guion de la guía rápida (`docs/guia-rapida.md`, sección 6) y el recorrido del ciclo de vida (`docs/ciclo-vida-proyecto.md`):

| Bloque | Minutos | Contenido |
|---|---|---|
| Contexto y problema | 2 | Síntomas S1–S5 y propuesta de valor |
| Portal y seguridad | 3 | Escenas 2 y 3 |
| Formulación con IA | 3 | Escena 4 |
| Flujo de revisión, aval y aprobación | 5 | Escenas 5 a 7 |
| Ejecución, alertas y finalización | 4 | Escenas 8 a 10 |
| Tablero, asistente y cierre | 3 | Escenas 11 y 12, hoja de ruta y preguntas |

# 5. Preguntas probables del panel

| Pregunta | Respuesta corta | Evidencia |
|---|---|---|
| ¿Cómo verificaron lo que generó la IA? | Cada artefacto pasó compilación, lint, pruebas y revisión humana; se registró en la bitácora | Bitácora de verificación y registro de orquestación |
| ¿Qué pasa si Gemini falla? | Los endpoints de IA responden 503 y el resto del sistema sigue funcionando | Prueba manual, `ManejadorExcepciones` |
| ¿Qué datos ve la IA? | Solo información institucional no sensible, filtrada por rol | Informe de gobernanza, sección 3 |
| ¿Por qué SQL Server? | Integridad relacional, disparadores de inmutabilidad, hosting gratuito disponible y estándar de la Universidad | Documento de arquitectura |
| ¿Está listo para datos reales? | Sí técnicamente; falta la política de datos oficial, rotar credenciales y la IA de pago | Factibilidad y riesgos |
| ¿Qué falta? | Pruebas E2E automatizadas en navegador y validación con usuarios reales | Backlog reajustado |
