---
titulo: Registro de Orquestación de IA
subtitulo: Registro acumulativo de las tareas delegadas a agentes de IA, con su especificación, verificación y decisión humana
version: 2.0
---
# 1. Cómo se lleva este registro

El registro es acumulativo: cada incremento integrado al repositorio que tuvo participación de un agente de IA agrega una fila. Se construyó a partir del historial real de Git (`git log`), que es la evidencia inmutable de cada incremento; la columna *Cuenta* es el autor del commit en GitHub. El detalle de lo verificado y corregido en cada incremento está en la *Bitácora de verificación* (carpeta 03).

Convenciones:

- **Herramienta.** "Claude Code" cuando el incremento se construyó con ese agente en la terminal; "Agente de codificación" cuando el integrante usó un agente del IDE (Claude Code o Antigravity, según el Playbook). [Por completar por cada integrante: confirmar la herramienta exacta de sus incrementos.]
- **Decisión humana.** Lo que el equipo decidió y no delegó en ese incremento.

# 2. Registro por incremento

| Fecha | Commit | Cuenta | Tarea delegada | Herramienta | Especificación de entrada | Verificación | Decisión humana |
|---|---|---|---|---|---|---|---|
| 2026-10-07 | `abea7d8` | gatoaeroespacial | Sprint 1: estructura del monorepo, autenticación, usuarios y permisos (HT-01..03, HU-01, 02, 04, 05) | Agente de codificación | HU con criterios; matriz de permisos (Anexo A) | `AuthTests`, `UsuariosTests`, `PermisosTests`, `ControlIntentosLoginTests`, `PoliticaContrasenaTests`; CI | Arquitectura Clean, stack, proveedores de despliegue |
| 2026-10-09 | `a693ce0` | gatoaeroespacial | Semilla de datos de prueba y guía rápida | Agente de codificación | Lista de roles, programas y casos a demostrar | Carga en LocalDB y recorrido manual | Datos 100 % ficticios (`@pruebas.ci2dt2.test`) |
| 2026-10-18 | `50ff985` | gatoaeroespacial | Sprint 2: programas, aliados, proyectos, documentos y auditoría | Agente de codificación | HU-06 a HU-10, HU-13, HU-21, HU-28 | `ProgramasAliadosTests`, `ProyectosTests`, `DocumentosAuditoriaTests`, `EsquemaTests` | Almacenar documentos fuera de `wwwroot` con SHA-256 |
| 2026-10-19 | `5491f26` | gatoaeroespacial | Instrucciones de protección de ramas y ambientes | Agente de codificación | Política de ramas `develop`/`main` | Revisión del README | Dos ambientes (Pruebas y Producción) |
| 2026-10-23 | `f366f7d` | jpOsorno | Asistente de consultas v1 | Agente de codificación | Consultas en lenguaje natural para Admin y Director | Pruebas manuales; `AsistenteRagTests` | Restringir el asistente a Admin y Director |
| 2026-10-24 | `03d680a` | jpOsorno | Asistente de consultas v1.1 | Agente de codificación | Ajustes del v1 | Pruebas manuales | — |
| 2026-10-25 | `1c14865`, `2e908c7` | jpOsorno | Corrección de errores del asistente | Agente de codificación | Fallas del pipeline | CI en verde tras dos intentos | — |
| 2026-10-30 | `f526567` | jpOsorno | Agente de formulación v1.0 (TDR, ideas, redacción, exportación .docx) | Agente de codificación + Gemini | Flujo de formulación por secciones | `DocumentParserTests`, `formulacion-store.test.ts`, prueba manual | Resultado siempre como borrador editable |
| 2026-11-02 | `19a2d87`, `64d613b` | jpOsorno | Corrección de la compilación de pruebas en CI y de los conteos del esquema | Agente de codificación | Error del pipeline | CI en verde | — |
| 2026-11-02 | `8b48047`, `f3326d8` | jpOsorno | Actualización de Next.js y rediseño del login | Agente de codificación | Diseño acordado | Revisión visual; CI | — |
| 2026-11-11 | `b7df897` | gatoaeroespacial | Sprints 3 y 4: flujo institucional, seguimiento, notificaciones, tablero y portal | Claude Code | HU-03, HU-11 a HU-28, P17 | `Sprint3Tests`, `Sprint4Tests`, `Sprint34ReglasTests` (121 unitarias y 100 de integración en ese momento) | Reglas del flujo (acto administrativo, hitos de retos, dos niveles de validación) |
| 2026-11-11 | `c30be51` | gatoaeroespacial | Cambiar el modelo por defecto a `gemini-3.5-flash` | Claude Code | Error 404 de `gemini-2.5-flash` para cuentas nuevas | Prueba en el ambiente desplegado | Mantener el modelo configurable por ambiente |
| 2026-11-22 | `db2c5cc`, `62189fd`, `bf11b1b` | jpOsorno | Icono de error, interpretación de Markdown de los agentes y estilo de la barra de navegación | Agente de codificación | Observaciones del recorrido | Revisión visual | — |
| 2026-11-24 | `dfce778` | gatoaeroespacial | Corregir los 9 hallazgos del informe por rol | Claude Code | Informe de funcionamiento por rol (87 capturas) | `HallazgosTests` (3 nuevas), 224 pruebas, prueba en navegador | Suspender y reanudar solo Director y Admin; el IP no valida sus propios avances |
| 2026-11-24 | `5cf8a89` | gatoaeroespacial | Fechas de Colombia en SQL y en las pruebas | Claude Code | Falla del CI a las 22:00 de Colombia | Pruebas ejecutadas a las 22:46 (condición del fallo) en verde | Hora de Colombia como regla de negocio (ADR-04) |
| 2026-11-25 | `4bd695c`, `e0fb420`, `5337173` | jpOsorno | Diseño de la página principal, navegación y página no encontrada | Agente de codificación | Diseño del portal | Revisión visual; CI | — |
| 2026-11-26 | `8a581fb` | gatoaeroespacial | Resolver vulnerabilidades y bugs de SonarCloud | Claude Code | Reporte de SonarCloud (19 vulnerabilidades, 9 bugs) | *Quality gate* aprobado; 224 pruebas; verificación de orden y alcance en la API local | No refactorizar a fondo los 252 *code smells* restantes (riesgo) |
| 2026-11-27 | `5cb1bff` | jpOsorno | Mejoras del tablero y confirmación de cierre de sesión | Agente de codificación | Observaciones de uso | Revisión visual; CI | — |
| 2026-11-27 | `029c227` | gatoaeroespacial | Finalización de proyectos y prueba del ciclo de vida completo | Claude Code | Ciclo de vida de la especificación | `CicloVidaProyectoTests`; recorrido en interfaz con CI2DT2-2026-009 | Reglas de cierre: hitos completados y sin avances pendientes |
| 2026-11-30 | `945971f`, `c114e21`, `88d39db`, `9d1b0cb` | jpOsorno | Reestructuración visual, programas, centro de notificaciones e iconos | Agente de codificación | Diseño acordado | Revisión visual; CI | — |
| 2026-11-30 | `2feb075` | jpOsorno | Evaluación de proyectos frente a convocatorias (agente de formulación) | Agente de codificación + Gemini | Requisitos de convocatorias | `ProyectosAsistenteEvaluacionTests`, `GeminiAgenteFormulacionTests` | La evaluación es orientativa; la decisión es del investigador |
| 2026-11-30 | (documental) | gatoaeroespacial | Actualización de los entregables del curso con datos reales | Claude Code | Lineamientos v4, esquema exportado, OpenAPI, resultados de pruebas | Cifras contrastadas con el sistema (70 tablas, 109 operaciones, 266 pruebas) | Aprobación del contenido por el equipo |

# 3. Resumen

| Indicador | Valor |
|---|---|
| Commits en el repositorio (al 30/11/2026) | 32 |
| Incrementos con participación de agentes de IA | Todos los incrementos funcionales |
| Incrementos con correcciones posteriores motivadas por la verificación | 8 (ver Bitácora) |
| Artefactos descartados | Ver Bitácora, sección 3 |
| Decisiones que permanecieron humanas | Arquitectura, stack, reglas del flujo, priorización, alcance, interpretación de la validación |

# 4. Nuevas entradas

| Fecha | Commit | Cuenta | Tarea delegada | Herramienta | Especificación de entrada | Verificación | Decisión humana |
|---|---|---|---|---|---|---|---|
| [Fecha] | [Commit] | [Cuenta] | [Descripción] | [Herramienta] | [HU o prompt] | [Pruebas y revisión] | [Decisión] |
