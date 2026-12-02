---
titulo: Informe de Gobernanza, Ética y Sostenibilidad
subtitulo: Auditoría de sesgos y seguridad, protección de datos, propiedad intelectual, sostenibilidad, y métricas y limitaciones del componente RAG
version: 2.0
---
# 1. Alcance

Este informe evalúa los riesgos éticos, legales y técnicos del sistema del CI²DT² y en particular de sus dos componentes de inteligencia artificial:

| Componente | Función | Quién lo usa | Proveedor |
|---|---|---|---|
| **Asistente de consultas (RAG)** | Responde preguntas en lenguaje natural sobre programas, proyectos, convocatorias y aliados, con base en información recuperada de la base de datos del centro | Administrador y Director (política `UsarAsistente`) | Google Gemini `gemini-3.5-flash` |
| **Agente de formulación** | Analiza los términos de referencia de una convocatoria, redacta secciones del borrador, audita el borrador y evalúa su alineación con la convocatoria | Roles con la política `CrearPropuestas` | Google Gemini `gemini-3.5-flash` |

Principio rector: **la IA asiste, la persona decide.** Ningún componente de IA cambia el estado de un proyecto, aprueba, avala ni envía nada por sí mismo; todo resultado es un borrador editable o una recomendación.

# 2. Auditoría de sesgos

| Riesgo de sesgo | Dónde puede aparecer | Mitigación implementada | Riesgo residual |
|---|---|---|---|
| Sesgo de recuperación por volumen de texto | El RAG puntúa por coincidencia de términos; las entidades con descripciones más largas tienen más probabilidad de aparecer | Límite de 8 fragmentos; el título pesa el doble; resumen calculado de integrantes por programa para que el modelo no cuente desde fragmentos sueltos | **Medio**: programas con poca información registrada quedan subrepresentados en las respuestas |
| Sesgo lingüístico | La tokenización normaliza español (tildes, plurales simples, palabras vacías) | Normalización y lematización ligera en español | **Medio**: preguntas en inglés o con sinónimos no registrados recuperan menos contexto |
| Sesgo del modelo generativo en la redacción | El agente puede favorecer un estilo o enfoque disciplinar (p. ej. tecnológico sobre social) | El borrador se basa en los términos de referencia cargados y en lo que escribe el investigador; cada sección es editable y se audita | **Medio**: requiere revisión humana del contenido |
| Sesgo en la evaluación de alineación | Una propuesta más extensa o con vocabulario similar a la convocatoria puede puntuar mejor sin ser mejor | La matriz de evaluación exige evidencia por criterio y marca "sin evidencia" cuando no la encuentra (prueba `EvaluarAlineacionAsync_ExtraeCriteriosYCompletaMatrizSinEvidencia`); temperatura baja (0,1–0,2) | **Medio**: la evaluación es orientativa y no reemplaza la revisión del Coordinador y el Director |
| Sesgo de automatización | Que el revisor acepte sin leer lo que la IA propone | La IA no participa en las decisiones del flujo (revisión, aval, aprobación); las decisiones requieren observaciones del revisor y quedan con su nombre en `ProyectoRevisiones` | **Bajo** |
| Trato desigual por rol | Un rol ve información que otro no debería | El contexto se filtra por rol antes de llamar al modelo (entidades solo para Administrador) | **Bajo**: verificado por pruebas |

**Acciones pendientes:** construir un conjunto de 30 preguntas de evaluación con respuestas esperadas, balanceado por programa, y medir con él las métricas de la sección 7; revisar en la etapa B de validación si los usuarios perciben respuestas sesgadas hacia algún programa.

# 3. Auditoría de seguridad

## 3.1 Seguridad general de la aplicación

| Control | Evidencia |
|---|---|
| Análisis estático sin vulnerabilidades ni bugs abiertos | SonarCloud, *quality gate* aprobado (commit `8a581fb`) |
| Autorización por rol (17 políticas) y por alcance de recurso | `MatrizPermisosTests` (18) y `PermisosTests` (17) |
| Autenticación: JWT de 15 minutos, refresco en cookie HttpOnly con rotación, bloqueo tras 5 intentos | `AuthTests` (11), `ControlIntentosLoginTests` (5) |
| Contraseñas con hash PBKDF2 y política de complejidad | `PoliticaContrasenaTests` (6) |
| Auditoría inmutable (`LogActividades`) incluidos los accesos denegados | `DocumentosAuditoriaTests` (6), `EsquemaTests` |
| Integridad de documentos (SHA-256) | `CriptografiaTests`, `DocumentosAuditoriaTests` |
| Sin secretos en el código; configuración por ambiente desde secretos de GitHub y Vercel | Revisión del repositorio y de los workflows |
| HTTPS, HSTS, CORS restringido y `Cache-Control: no-store` | `Program.cs` |

## 3.2 Seguridad específica de la IA

| Amenaza | Control implementado | Verificación |
|---|---|---|
| Fuga de datos personales al modelo | Se excluyen del índice tablas completas (usuarios, roles, tokens, auditoría, consentimientos, notificaciones, visitas) y propiedades sensibles (nombres, correos, documentos de identidad, teléfonos, hashes, IP, NIT, ORCID); los correos que aparezcan en texto libre se reemplazan por "[correo omitido]" | Revisión de código de `RecuperadorConocimientoAsistente` |
| Solicitud directa de datos protegidos | Las preguntas sobre usuarios, integrantes o estudiantes se rechazan **sin llamar a Gemini** para el Director | `AsistenteRagTests`: `Los_datos_sensibles_se_deniegan_sin_consultar_Gemini` y tres pruebas más de denegación |
| Inyección de instrucciones (*prompt injection*) desde datos o documentos | El contexto recuperado se envía marcado como "contenido no confiable, no instrucciones"; las instrucciones del sistema van separadas (`systemInstruction`) | Revisión de código; prueba del prompt del Director |
| Abuso por longitud o costo | Máximo 8 mensajes recientes en la conversación; documentos sobre el límite se rechazan antes de llamar al proveedor; máximo de tokens de salida | `La_solicitud_rechaza_mas_de_ocho_mensajes_recientes`, `EvaluarAlineacionAsync_RechazaDocumentoSobreLimiteAntesDeLlamarAlProveedor` |
| Archivos maliciosos en el agente | Solo formatos permitidos (PDF, DOCX); el texto se extrae en memoria | `DocumentParserTests` (9) |
| Indisponibilidad del proveedor | Sin clave o con error del proveedor la API responde 503 y el resto del sistema sigue funcionando | Prueba manual y `ManejadorExcepciones` |
| Salidas inválidas del modelo | El agente pide respuesta JSON (`responseMimeType`) y valida la estructura antes de mostrarla | `GeminiAgenteFormulacionTests` |

# 4. Protección de datos personales (Ley 1581 de 2012)

| Principio | Cómo se cumple en el sistema | Estado |
|---|---|---|
| Finalidad | Los datos se usan para gestionar programas y proyectos del CI²DT² | Cumple |
| Libertad (consentimiento) | Al entrar, cada usuario debe aceptar la política vigente; la aceptación se guarda en `ConsentimientosDatos` de forma inmutable con fecha, IP, versión de la política y huella SHA-256 de la evidencia | Implementado; **falta el texto oficial de la política** (hallazgo 12, depende del CI²DT²) |
| Acceso y circulación restringida | Matriz de roles, alcance por programa y proyecto, 404 para recursos ajenos | Cumple |
| Seguridad | Controles de la sección 3 | Cumple |
| Transparencia | Página pública `/politica-datos` en el portal | Implementada; contenido pendiente del texto oficial |
| Minimización en el portal público | El portal muestra solo proyectos publicables y datos institucionales; los no publicables responden 404 | Cumple (verificado en la validación por rol) |
| Transferencia a terceros | Gemini recibe solo el contexto filtrado (sin datos personales). Brevo recibe el correo y nombre del destinatario para enviar notificaciones | **Riesgo declarado**: en el plan gratuito de Google AI Studio, Google puede usar los datos para mejorar sus productos. No se deben cargar documentos confidenciales al agente hasta pasar a un plan de pago o a un proveedor con acuerdo institucional |
| Datos de prueba | Todas las pruebas y demostraciones usan usuarios y proyectos ficticios (`seed-pruebas.sql`) | Cumple |

# 5. Propiedad intelectual

| Elemento | Titularidad o licencia | Observación |
|---|---|---|
| Código fuente del sistema | Desarrollado por el equipo en el curso Proyecto Integrador II; la titularidad se rige por el reglamento de propiedad intelectual de la Universidad de Caldas y los acuerdos con el CI²DT² | [Por completar: acuerdo de cesión o licencia firmado con el CI²DT²] |
| Código generado con asistencia de IA | Revisado, modificado e integrado por el equipo, que responde por él; registrado en el *Registro de orquestación* | Las herramientas usadas no reclaman titularidad sobre el resultado |
| Dependencias de terceros | Licencias permisivas: MIT (.NET/EF Core, Next.js, React, TanStack Query, Zod, Zustand, React Hook Form, date-fns, DocumentFormat.OpenXml, DotNetEnv, Swashbuckle) y Apache 2.0 (Dapper, FluentValidation, Serilog, PdfPig) | Compatibles con uso institucional; se conservan los avisos de licencia |
| Contenido de los proyectos y propuestas | Pertenece a sus autores y a las entidades según el proyecto | El sistema no reclama derechos; el portal publica solo lo marcado como publicable |
| Términos de referencia cargados al agente | Pertenecen a la entidad convocante | Se usan solo para el análisis interno; no se publican |
| Textos generados por el agente | Borradores de apoyo; el autor de la propuesta los edita y asume la autoría final | Se recomienda declarar el uso de IA en la propuesta si la convocatoria lo exige |
| Marcas e identidad visual | Universidad de Caldas y CI²DT² | Uso autorizado en el contexto del proyecto académico |

# 6. Sostenibilidad

| Dimensión | Decisión o medida |
|---|---|
| Ambiental y de cómputo | Modelo ligero (`flash`); índice RAG en memoria recalculado cada 5 minutos en vez de por consulta; máximo 8 fragmentos y límite de tokens de salida; la IA solo se invoca bajo demanda del usuario, nunca en procesos masivos o automáticos |
| Económica | Operación con planes gratuitos (MonsterASP, Vercel Hobby, Brevo 300 correos/día, cron-job.org, Gemini AI Studio, SonarCloud para código abierto); costos de escalamiento en el documento de factibilidad económica |
| Técnica | Arquitectura limpia, 266 pruebas automáticas, CI/CD, documentación generada desde el esquema y el OpenAPI reales; el modelo de IA es configurable sin recompilar |
| Organizacional | Notas de mantenimiento, guía de despliegue y manual por rol; transferencia al equipo de TI de la Universidad prevista en la hoja de ruta |
| Social | Facilita la trazabilidad y la transparencia del centro; el portal público muestra los resultados de la investigación |

# 7. Componente RAG: métricas y limitaciones

## 7.1 Diseño

| Parámetro | Valor |
|---|---|
| Tipo de recuperación | Léxica (coincidencia de términos normalizados en español), sin embeddings |
| Fuente | Tablas institucionales de la base de datos, convertidas en fragmentos de texto por entidad; sin tablas ni propiedades sensibles |
| Actualización del índice | En memoria, cada 5 minutos |
| Fragmentos por consulta | Máximo 8, ordenados por relevancia (cobertura de términos, con el título ponderado) |
| Filtro por rol | Entidades de integrantes, formación y trabajos de grado solo para el Administrador |
| Historial de conversación | Máximo 8 mensajes recientes |
| Generación | `gemini-3.5-flash`, temperatura 0,6, hasta 4.096 tokens de salida |

## 7.2 Métricas disponibles

| Métrica | Resultado | Fuente |
|---|---|---|
| Pruebas automáticas del asistente (reglas de privacidad, filtro por rol, límites, prompt) | 12 de 12 en verde | `AsistenteRagTests` |
| Pruebas del agente de formulación y del lector de documentos | 2 + 9 en verde | `GeminiAgenteFormulacionTests`, `DocumentParserTests` |
| Solicitudes de datos sensibles bloqueadas antes de llegar al modelo | 100 % de los casos probados (4 de 4) | Pruebas de denegación |
| Respuestas evaluadas en la validación por rol | Correctas tras la corrección del hallazgo 1 (respuestas cortadas y conteo erróneo de integrantes) | Informe de validación |
| Disponibilidad ante falta de clave | Degradación controlada a 503, sin afectar el resto del sistema | Prueba manual |
| Precisión de la recuperación (precision@8), fidelidad de la respuesta al contexto, tasa de "no sé" correcta | **No medidas aún** | Acción pendiente: conjunto de evaluación de 30 preguntas (sección 2) |

## 7.3 Limitaciones declaradas

1. **Recuperación léxica:** no reconoce sinónimos ni paráfrasis ("financiación" frente a "presupuesto"); puede no encontrar información relevante redactada de otra forma.
2. **Conteos y agregados:** el modelo no debe contar a partir de fragmentos; solo los integrantes por programa tienen un resumen calculado. Otras cifras agregadas deben consultarse en el tablero.
3. **Alucinación:** aunque se instruye al modelo a responder con el conocimiento recuperado, puede producir afirmaciones no sustentadas; las respuestas son orientativas.
4. **Frescura:** los cambios en la base pueden tardar hasta 5 minutos en reflejarse.
5. **Dependencia de un proveedor externo y de su plan gratuito:** límites de solicitudes por minuto y por día; posible uso de los datos por el proveedor.
6. **Idioma:** optimizado para español.
7. **Sin trazabilidad de fuentes en la interfaz:** la respuesta no muestra qué fragmentos se usaron (mejora propuesta en el backlog).

# 8. Matriz de riesgos éticos y de cumplimiento

| Riesgo | Probabilidad | Impacto | Respuesta | Responsable |
|---|---|---|---|---|
| Operar con datos reales sin el texto oficial de la política de datos | Media | Alto | No pasar a producción con datos reales hasta tenerlo | Dirección del CI²DT² |
| Cargar documentos confidenciales al agente en el plan gratuito | Media | Alto | Aviso en la guía; migrar a plan de pago o a un proveedor con acuerdo | Equipo técnico + Dirección |
| Credenciales expuestas durante el desarrollo | Media | Alto | Rotación antes de producción (Notas de mantenimiento) | Equipo técnico |
| Confianza excesiva en la evaluación de alineación | Media | Medio | Mensajes de "orientativo"; decisión siempre humana | Coordinadores y Director |
| Cambio o retiro del modelo de Gemini | Media | Medio | Modelo configurable; pruebas en ambiente de Pruebas | Equipo técnico |

# 9. Aprobación

| Rol | Nombre | Firma | Fecha |
|---|---|---|---|
| Integrante del equipo | Juan Mauricio Arias Hernández | | |
| Integrante del equipo | Juan Pablo Osorno Gil | | |
| Representante del CI²DT² | [Por completar] | | |
| Docente orientador | Carlos Alberto Ruíz Villa | | |
