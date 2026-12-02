---
titulo: Product Backlog priorizado
subtitulo: Historias de usuario trazables al hallazgo de Proyecto Integrador I, con prioridad, estado y evidencia
version: 2.0
---
# 1. Cómo se construyó y prioriza el backlog

El backlog nace del hallazgo validado en Proyecto Integrador I ([Por completar con el texto oficial del hallazgo]) y de los cinco síntomas operativos acordados con el CI²DT² en el Project Charter: S1 información dispersa, S2 revisión sin registro, S3 seguimiento manual de hitos y avances, S4 indicadores consolidados a mano y S5 baja visibilidad externa.

- **Formato:** historias de usuario (HU) con criterios de aceptación numerados (CA). Las historias técnicas se identifican como HT. La política de datos personales se registró como P17.
- **Priorización:** MoSCoW traducido a P0 (imprescindible para operar el flujo institucional), P1 (necesaria para el seguimiento y la Dirección) y P2 (valor agregado). Dentro de cada prioridad se ordenó por dependencia técnica y valor para el CI²DT².
- **Apoyo de IA:** el agente de codificación propuso la descomposición inicial de épicas en historias y una estimación relativa; el equipo ajustó prioridades y criterios. La decisión final de prioridad nunca se delegó (ver Playbook).
- **Definición de terminado:** la del documento *Sprint Backlog y Definition of Done*.

# 2. Épicas

| Épica | Nombre | Síntomas que atiende | Prioridad | Sprint | Estado |
|---|---|---|---|---|---|
| EP-00 | Base técnica: monorepo, arquitectura, base de datos y CI/CD | Habilitador | P0 | 1 | Terminada |
| EP-01 | Acceso seguro, recuperación de contraseña y política de datos | S1, S2 | P0 | 1 y 3 | Terminada |
| EP-02 | Programas, integrantes y aliados | S1 | P0 | 2 | Terminada |
| EP-03 | Propuestas, equipo, financiación y carga inicial | S1 | P0 | 2 y 4 | Terminada |
| EP-04 | Flujo institucional: revisión, aval, aprobación, ejecución y cierre | S2 | P0 | 3 y consolidación | Terminada |
| EP-05 | Convocatorias y postulaciones | S1, S2 | P1 | 3 | Terminada |
| EP-06 | Cronograma, hitos, avances y alertas | S3 | P1 | 3 y 4 | Terminada |
| EP-07 | Documentos, notificaciones y auditoría | S2, S3 | P1 | 2 y 3 | Terminada |
| EP-08 | Tablero del Director y portal público | S4, S5 | P1 | 4 | Terminada |
| EP-09 | Asistente IA y agente de formulación | S1, S4 | P2 | Release 3 | Terminada |
| EP-10 | Ajustes posteriores a la validación | Todos | P1–P2 | Siguiente iteración | En curso (ver carpeta 04) |

# 3. Historias de usuario

Tabla: Product Backlog con trazabilidad y evidencia

| ID | Como… quiero… para… | Épica | Síntoma | Prioridad | Sprint | Estado | Evidencia automática |
|---|---|---|---|---|---|---|---|
| HT-01 | Como equipo quiero un monorepo con Clean Architecture para separar reglas de negocio e infraestructura | EP-00 | — | P0 | 1 | Terminada | Estructura `backend/src/*`, `EsquemaTests` |
| HT-02 | Como equipo quiero migraciones versionadas y procedimiento de respaldo para operar la base sin riesgo | EP-00 | — | P0 | 1 | Terminada | `docs/operacion.md`, `EsquemaTests` |
| HT-03 | Como equipo quiero CI/CD con ambientes de Pruebas y Producción para desplegar en cada cambio | EP-00 | — | P0 | 1 | Terminada | `.github/workflows/backend.yml` y `frontend.yml` |
| HU-01 | Como usuario quiero iniciar sesión de forma segura para acceder a mis funciones | EP-01 | S2 | P0 | 1 | Terminada | `AuthTests.HU01_CA1` a `HU01_CA5` |
| HU-02 | Como usuario quiero que mi sesión se renueve sin volver a ingresar y poder cerrarla | EP-01 | S2 | P0 | 1 | Terminada | `AuthTests.HU02_CA1` a `HU02_CA4` |
| HU-03 | Como usuario quiero restablecer mi contraseña por correo para recuperar el acceso | EP-01 | S2 | P1 | 3 | Terminada | `Sprint3Tests.HU03_restablecer_contrasena_un_solo_uso_y_respuesta_identica` |
| HU-04 | Como Administrador quiero gestionar usuarios, roles y estados para controlar el acceso | EP-01 | S2 | P0 | 1 | Terminada | `UsuariosTests` (17 pruebas) |
| HU-05 | Como centro quiero que cada rol vea solo lo que le corresponde | EP-01 | S2 | P0 | 1 | Terminada | `PermisosTests.HU05_CA1_CA2_coordinador_de_otro_programa_recibe_403_e_investigador_ajeno_404` |
| P17 | Como centro quiero que cada usuario acepte la política de datos antes de usar la plataforma | EP-01 | — | P0 | 3 | Terminada | `Sprint3Tests.Consentimiento_de_la_politica_de_datos_vigente` |
| HU-06 | Como Director quiero gestionar programas, objetivos e integrantes | EP-02 | S1 | P0 | 2 | Terminada | `ProgramasAliadosTests.HU06_*` |
| HU-07 | Como Coordinador quiero gestionar aliados y asociarlos a mi programa | EP-02 | S1 | P0 | 2 | Terminada | `ProgramasAliadosTests.HU07_*` |
| HU-08 | Como investigador quiero registrar una propuesta con código automático | EP-03 | S1 | P0 | 2 | Terminada | `ProyectosTests.HU08_*` (6 pruebas) |
| HU-09 | Como IP quiero conformar el equipo del proyecto | EP-03 | S1 | P0 | 2 | Terminada | `ProyectosTests.HU09_*` |
| HU-10 | Como IP quiero registrar fuentes de financiación y contrapartidas | EP-03 | S1 | P0 | 2 | Terminada | `ProyectosTests.HU10_CA1_CA2_CA3_fuentes_totales_y_cofinanciacion_con_aliado` |
| HU-11 | Como IP, Coordinador y Director quiero un flujo de envío, revisión y aval con historial | EP-04 | S2 | P0 | 3 | Terminada | `Sprint3Tests.HU11_*` (4 pruebas) |
| HU-12 | Como Director quiero registrar la aprobación con su acto e iniciar la ejecución | EP-04 | S2 | P0 | 3 | Terminada | `Sprint3Tests.HU12_*`, `Sprint34ReglasTests` |
| HU-13 | Como usuario quiero consultar proyectos con filtros, orden y una ficha completa | EP-04 | S1 | P0 | 2 | Terminada | `ProyectosTests.HU13_*` |
| HU-14 | Como Administrador quiero cargar los proyectos existentes desde una plantilla CSV | EP-03 | S1 | P1 | 4 | Terminada | `Sprint4Tests.HU14_la_carga_inicial_es_todo_o_nada_y_reporta_errores_por_fila` |
| HU-15 | Como Coordinador quiero un catálogo de convocatorias con estado por fechas | EP-05 | S1 | P1 | 3 | Terminada | `Sprint3Tests.HU15_*`, `Sprint34ReglasTests.HU15_*` |
| HU-16 | Como IP quiero registrar postulaciones con radicación, MGA y resultado | EP-05 | S2 | P1 | 3 | Terminada | `Sprint3Tests.HU16_sgr_exige_mga_monto_maximo_y_seleccionada_notifica_al_director` |
| HU-17 | Como IP quiero definir, completar y reprogramar hitos con justificación | EP-06 | S3 | P1 | 3 | Terminada | `Sprint3Tests.HU17_*`, `HallazgosTests.HU17_*` |
| HU-18 | Como equipo quiero alertas automáticas de hitos próximos y vencidos | EP-06 | S3 | P1 | 4 | Terminada | `Sprint4Tests.HU18_*` |
| HU-19 | Como integrante quiero registrar avances con evidencias | EP-06 | S3 | P1 | 4 | Terminada | `Sprint4Tests.HU19_*` |
| HU-20 | Como IP, Coordinador o Director quiero validar o rechazar avances | EP-06 | S3 | P1 | 4 | Terminada | `Sprint4Tests.HU19_HU20_*`, `HallazgosTests.HU20_*` |
| HU-21 | Como usuario quiero un repositorio documental íntegro y versionado | EP-07 | S2 | P1 | 2 | Terminada | `DocumentosAuditoriaTests.HU21_*` |
| HU-22 | Como usuario quiero una bandeja de notificaciones con contador | EP-07 | S3 | P1 | 3 | Terminada | `Sprint3Tests.HU22_bandeja_contador_lectura_y_HU23_envio_por_correo_con_enlace` |
| HU-23 | Como usuario quiero recibir las notificaciones por correo con reintentos | EP-07 | S3 | P1 | 3 | Terminada | `Sprint3Tests.HU23_reintentos_con_espera_creciente` |
| HU-24 | Como Director quiero un tablero de indicadores del centro | EP-08 | S4 | P1 | 4 | Terminada | `Sprint4Tests.HU24_*`, `Sprint34ReglasTests.HU24_tasa_de_aprobacion` |
| HU-25 | Como visitante quiero ver las cifras, programas y convocatorias del centro | EP-08 | S5 | P1 | 4 | Terminada | `Sprint4Tests.HU26_*`, prueba manual del portal |
| HU-26 | Como visitante quiero una página por programa con URL amigable | EP-08 | S5 | P1 | 4 | Terminada | `Sprint4Tests.HU26_programa_publico_por_url_amigable` |
| HU-27 | Como visitante quiero consultar el portafolio de proyectos públicos | EP-08 | S5 | P1 | 4 | Terminada | `Sprint4Tests.HU27_solo_se_publican_proyectos_aprobados_en_ejecucion_o_finalizados` |
| HU-28 | Como centro quiero auditar cambios, accesos denegados e inicios de sesión | EP-07 | S2 | P1 | 2 | Terminada | `DocumentosAuditoriaTests`, `AuthTests.HU01_CA5_todo_intento_de_login_queda_en_la_auditoria` |
| IA-01 | Como Administrador o Director quiero consultar en lenguaje natural la información del centro | EP-09 | S4 | P2 | Release 3 | Terminada | `AsistenteRagTests` (12 pruebas) |
| IA-02 | Como investigador quiero que un agente analice el TDR, proponga ideas y redacte secciones | EP-09 | S1 | P2 | Release 3 | Terminada | `GeminiAgenteFormulacionTests`, `DocumentParserTests`, `formulacion-store.test.ts` |
| IA-03 | Como investigador quiero evaluar mi proyecto frente a los requisitos de una convocatoria | EP-09 | S1 | P2 | Release 3 | Terminada | `ProyectosAsistenteEvaluacionTests` |
| FL-01 | Como Director quiero suspender y reanudar un proyecto en ejecución con justificación | EP-04 | S2 | P1 | Consolidación | Terminada | `HallazgosTests.El_Director_suspende_y_reanuda_un_proyecto_en_ejecucion_con_justificacion` |
| FL-02 | Como Director quiero finalizar un proyecto con hitos y avances cerrados | EP-04 | S2, S5 | P0 | Consolidación | Terminada | `CicloVidaProyectoTests.Ciclo_completo_de_la_formulacion_a_la_finalizacion` |

# 4. Ítems abiertos (backlog reajustado)

Los ítems siguientes salieron de la validación interna por rol, del análisis estático y de la revisión de lineamientos. Su priorización definitiva se decide en el documento *Decisión trazable y backlog reajustado* (carpeta 04).

| ID | Ítem | Origen | Prioridad propuesta |
|---|---|---|---|
| BR-01 | Ejecutar la sesión formal de validación con expertos del CI²DT² y registrar métricas | Lineamientos 3.4 | P0 |
| BR-02 | Publicar el texto oficial de la política de tratamiento de datos de la Universidad | Validación por rol | P0 |
| BR-03 | Pruebas E2E automatizadas en navegador de los flujos críticos (hoy cubiertos por pruebas de API y prueba manual) | Lineamientos 10 | P1 |
| BR-04 | `Dockerfile` y `docker-compose.yml` para el ambiente de pruebas — **Hecho** (verificado en CI con el workflow `docker.yml`) | Lineamientos 4.7 | P1 |
| BR-05 | Vista de solo lectura para usuarios Externos sobre los proyectos de su organización | Validación por rol | P2 |
| BR-06 | Subida directa a la API de archivos mayores de 4,5 MB (límite del proxy de Vercel) | Riesgo técnico | P2 |
| BR-07 | Reducir la deuda de mantenibilidad reportada por SonarCloud (252 *code smells*, sin bugs ni vulnerabilidades) | Análisis estático | P2 |
| BR-08 | Actualizar Next.js 16.4.4 → 16.4.6 (avisos moderados) | `npm audit` | P2 |
| BR-09 | Inicio de sesión único institucional (SSO) | Hoja de ruta | P2 |
