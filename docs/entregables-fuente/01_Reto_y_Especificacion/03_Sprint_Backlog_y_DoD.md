---
titulo: Sprint Backlog y Definition of Done
subtitulo: Planificación por sprint, tareas delegadas a agentes de IA y criterios de terminado
version: 2.0
---
# 1. Cadencia y ceremonias

El equipo trabajó con una estrategia ágil híbrida (Scrum y Kanban) alineada con las unidades del curso. Las fechas de cada sprint se reconstruyeron a partir del historial del repositorio (fecha de los commits de cierre).

| Sprint | Periodo (2026) | Unidad del curso | Objetivo del sprint | Commit de cierre |
|---|---|---|---|---|
| Sprint 1 | hasta el 9 de octubre | Arquitectura y gobernanza (sem. 3–4) | Base técnica y acceso seguro | `abea7d8`, `a693ce0` |
| Sprint 2 | 10 – 19 de octubre | Construcción acelerada (sem. 5–6) | Programas, aliados, propuestas, documentos y auditoría | `50ff985`, `5491f26` |
| Release 3 | 20 de octubre – 6 de noviembre | Construcción acelerada (sem. 6–8) | Asistente IA y agente de formulación | `f366f7d` … `f48d3e1` |
| Sprints 3 y 4 | 7 – 11 de noviembre | Construcción acelerada (sem. 7–8) | Flujo institucional, seguimiento, notificaciones, tablero y portal | `b7df897`, `c30be51` |
| Validación interna | 12 – 24 de noviembre | Validación (sem. 9–10) | Recorrido por rol, hallazgos y correcciones | `dfce778`, `5cf8a89` |
| Consolidación | 25 – 30 de noviembre | Consolidación del MVP (sem. 11–12) | Calidad (SonarCloud), cierre de proyectos, rediseño visual y evaluación frente a convocatorias | `8a581fb`, `029c227`, `2feb075` |

**Ceremonias.** Sprint Planning con estimación asistida por IA y marcado explícito de las tareas delegables; seguimiento al menos tres veces por semana, incluido el estado de las tareas en curso con agentes; Sprint Review con demostración funcional; y Retrospective con revisión de qué usos de IA funcionaron y cuáles generaron riesgo. [Por completar: fechas y asistentes de cada ceremonia según el acta del equipo.]

# 2. Sprint Backlog por sprint

En la columna *IA* se indica si la tarea se delegó a un agente de IA (Sí) o fue exclusivamente humana (No). Toda tarea delegada pasó por la verificación del Playbook antes de integrarse.

## Sprint 1 · Base técnica y acceso seguro

| Tarea | Historia | IA | Verificación | Estado |
|---|---|---|---|---|
| Estructurar el monorepo en cuatro capas (Domain, Application, Infrastructure, Api) y el frontend Next.js | HT-01 | Sí | Revisión de la regla de dependencias; compilación | Hecha |
| Modelar las entidades del ER v3 y la migración inicial | HT-02 | Sí | `EsquemaTests` contra SQL Server real (70 tablas, sin borrado en cascada) | Hecha |
| Configurar pipelines de CI/CD y GitHub Environments | HT-03 | Sí | Ejecución verde en GitHub Actions; secretos fuera del repositorio | Hecha |
| Login con JWT, refresh token rotatorio en cookie HttpOnly y bloqueo por intentos | HU-01, HU-02 | Sí | `AuthTests` (11 pruebas), `ControlIntentosLoginTests` y `PoliticaContrasenaTests` | Hecha |
| Gestión de usuarios y roles | HU-04 | Sí | `UsuariosTests` (17 pruebas) | Hecha |
| Matriz de permisos y alcance por recurso | HU-05 | No (diseño) / Sí (código) | `PermisosTests` | Hecha |
| Decidir arquitectura, stack y proveedores de despliegue | — | No | Decisión documentada en el documento de arquitectura | Hecha |

## Sprint 2 · Organización, propuestas, documentos y auditoría

| Tarea | Historia | IA | Verificación | Estado |
|---|---|---|---|---|
| Programas, objetivos ordenables e integrantes con vigencia | HU-06 | Sí | `ProgramasAliadosTests` | Hecha |
| Aliados con NIT único y asociación a programas | HU-07 | Sí | `ProgramasAliadosTests` | Hecha |
| Propuestas con código consecutivo, equipo y fuentes en COP | HU-08 a HU-10 | Sí | `ProyectosTests` (12 pruebas) | Hecha |
| Listado con alcance, filtros, orden y paginación; ficha con pestañas | HU-13 | Sí | `ProyectosTests.HU13_*` | Hecha |
| Repositorio documental con SHA-256 y URL firmada | HU-21 | Sí | `DocumentosAuditoriaTests` | Hecha |
| Auditoría inmutable de cambios y accesos | HU-28 | Sí | `DocumentosAuditoriaTests`, `EsquemaTests` | Hecha |
| Semilla de datos de prueba y guía rápida | — | Sí | Carga en LocalDB y recorrido manual | Hecha |

## Release 3 · Inteligencia artificial

| Tarea | Historia | IA | Verificación | Estado |
|---|---|---|---|---|
| Asistente de consultas con recuperación de conocimiento por rol | IA-01 | Sí | `AsistenteRagTests` (12 pruebas); prueba manual por rol | Hecha |
| Agente de formulación: lectura de TDR, ideas, redacción y exportación .docx | IA-02 | Sí | `DocumentParserTests`, `GeminiAgenteFormulacionTests`, `formulacion-store.test.ts` | Hecha |
| Corrección de la configuración de pruebas en CI y de los conteos del esquema | HT-03 | Sí | Pipeline en verde (`19a2d87`, `64d613b`) | Hecha |
| Rediseño de la pantalla de inicio de sesión y del logo | — | Sí | Revisión visual | Hecha |

## Sprints 3 y 4 · Flujo institucional y seguimiento

| Tarea | Historia | IA | Verificación | Estado |
|---|---|---|---|---|
| Envío a revisión con lista de verificación, revisión del Coordinador y aval del Director | HU-11 | Sí | `Sprint3Tests.HU11_*` | Hecha |
| Aprobación con acto administrativo e inicio de ejecución | HU-12 | Sí | `Sprint3Tests.HU12_*` | Hecha |
| Convocatorias y postulaciones (SGR, MGA, montos) | HU-15, HU-16 | Sí | `Sprint3Tests`, `Sprint34ReglasTests` | Hecha |
| Hitos, avances con evidencias y validación en dos niveles | HU-17, HU-19, HU-20 | Sí | `Sprint3Tests`, `Sprint4Tests` | Hecha |
| Motor de alertas diario, notificaciones y correo con reintentos | HU-18, HU-22, HU-23 | Sí | `Sprint4Tests.HU18_*`, `Sprint3Tests.HU22_*` y `HU23_*` | Hecha |
| Restablecimiento de contraseña y política de datos | HU-03, P17 | Sí | `Sprint3Tests` | Hecha |
| Tablero del Director y portal público | HU-24 a HU-27 | Sí | `Sprint4Tests` | Hecha |
| Carga inicial CSV todo o nada | HU-14 | Sí | `Sprint4Tests.HU14_*` | Hecha |
| Modelo de Gemini configurable (`gemini-3.5-flash`) | IA-01, IA-02 | Sí | Prueba en el ambiente desplegado | Hecha |

## Validación interna y consolidación

| Tarea | Historia | IA | Verificación | Estado |
|---|---|---|---|---|
| Recorrido completo por rol en el ambiente desplegado con capturas (informe por rol) | BR-01 | Sí (ejecución) / No (conclusiones) | Informe con 87 capturas, revisado por el equipo | Hecha |
| Corregir los 9 hallazgos del recorrido (IA, fechas UTC, autovalidación, suspensión, 404…) | FL-01 y otros | Sí | `HallazgosTests` y prueba en navegador | Hecha |
| Resolver las 19 vulnerabilidades y 9 bugs de SonarCloud | — | Sí | *Quality gate* aprobado; 224 pruebas en verde | Hecha |
| Finalización de proyectos y prueba de ciclo de vida completo | FL-02 | Sí | `CicloVidaProyectoTests` y recorrido en interfaz (CI2DT2-2026-009) | Hecha |
| Reestructuración visual, tablero y centro de notificaciones | — | Sí | Revisión visual y CI | Hecha |
| Evaluación de proyectos frente a convocatorias | IA-03 | Sí | `ProyectosAsistenteEvaluacionTests` | Hecha |
| Actualizar los entregables documentales del curso | — | Sí (borrador) / No (aprobación) | Verificación contra el código, el esquema y el OpenAPI reales | Hecha |

# 3. Definition of Ready (DoR)

Una historia entra a un sprint cuando:

1. Tiene la forma *Como… quiero… para…* y está trazada a un síntoma del problema (S1–S5).
2. Sus criterios de aceptación están escritos como escenarios verificables.
3. Están claros los roles afectados y el alcance por programa o proyecto.
4. Se identificó qué partes son delegables a un agente de IA y qué decisiones son humanas.
5. Las dependencias (datos, catálogos, servicios externos) están disponibles o simuladas.

# 4. Definition of Done (DoD)

Un ítem está **terminado** solo si cumple todas las condiciones:

| N.º | Condición | Cómo se verifica |
|---|---|---|
| 1 | Cumple todos sus criterios de aceptación para cada rol afectado | Prueba automática por criterio y revisión manual en navegador |
| 2 | El backend compila en Release sin errores y cumple el formato | `dotnet build -c Release` y `dotnet format --verify-no-changes` |
| 3 | El frontend compila y pasa el análisis estático y las pruebas | `next build`, `eslint`, `tsc --noEmit` y `vitest` |
| 4 | Las pruebas unitarias y de integración (SQL Server real) están en verde localmente y en GitHub Actions | `dotnet test`, pipeline `backend.yml` |
| 5 | Las escrituras y cambios de estado quedan en `LogActividades`; no hay secretos en el código | Revisión del diff; GitHub Environments |
| 6 | Ningún hallazgo nuevo de seguridad o fiabilidad en SonarCloud | *Quality gate* aprobado |
| 7 | Todo artefacto generado con IA fue revisado por un integrante y registrado en la bitácora | Registro de orquestación y bitácora de verificación |
| 8 | La documentación afectada (guía rápida, servicios externos, entregables) está actualizada | Revisión en la Sprint Review |

# 5. Aprendizajes de las retrospectivas sobre el uso de IA

| Situación | Qué pasó | Ajuste acordado |
|---|---|---|
| Modelo de IA retirado por el proveedor | `gemini-2.5-flash` dejó de estar disponible para cuentas nuevas | El modelo es configurable (`Gemini:Modelo`); se migró a `gemini-3.5-flash` |
| Fechas en UTC | Un hito completado a las 23:00 quedó con la fecha del día siguiente; luego el CI falló de noche | Helper `FechaLocal` y consultas SQL en hora de Colombia; pruebas que calculan "hoy" igual que el sistema |
| Respuestas de IA cortadas | El asistente tomaba solo la primera parte del texto de Gemini | Unir todas las partes, subir el límite de tokens y avisar si se recorta |
| Hallazgos de análisis estático | SonarCloud reportó 19 vulnerabilidades y 9 bugs en código generado | SQL estático y parametrizado, tiempos límite en regex, TLS forzado y acciones fijadas por SHA |
| Inestabilidad del entorno local | LocalDB no arranca en algunos reinicios | Reiniciar la instancia antes de las pruebas; el CI usa SQL Server 2022 en contenedor |
