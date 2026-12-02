---
titulo: Project Charter y Especificación Ejecutable v1
subtitulo: Contrato de reto, problema, stakeholders, alcance y criterios de aceptación ejecutables
version: 2.0
---
# Parte I · Project Charter (contrato de reto)

## 1. Ficha del proyecto

| Campo | Detalle |
|---|---|
| Nombre del proyecto | Sistema de información para la gestión de proyectos del CI²DT² (CI2DT2_SYSTEM) |
| Entidad aliada | Centro de Investigación, Innovación, Desarrollo y Transferencia de Tecnología (CI²DT²) — Universidad de Caldas |
| Representante del aliado | [Por completar: nombre y cargo del enlace en el CI²DT²] |
| Equipo de desarrollo | Equipo 12: Juan Mauricio Arias Hernández y Juan Pablo Osorno Gil. En el repositorio participan las cuentas `gatoaeroespacial` y `jpOsorno`. |
| Docente orientador | Carlos Alberto Ruíz Villa |
| Vigencia | Agosto – diciembre de 2026 (16 semanas, Proyecto Integrador II) |
| Repositorio | GitHub `gatoaeroespacial/CI2DT2-System2.0` (ramas `develop` → Pruebas y `main` → Producción) |
| Ambiente de pruebas | Frontend `https://ci-2-dt-2-system2-0.vercel.app` · API `https://ci2dt2prueba.runasp.net` (`/swagger`, `/health`) |
| Estado al cierre | MVP construido, desplegado y validado internamente por rol; pendiente sesión formal con expertos del CI²DT² |

## 2. Problema y hallazgo de Proyecto Integrador I

**Hallazgo validado en Proyecto Integrador I:** [Por completar con el texto oficial del hallazgo de PI I].

**Problema operativo que aborda el reto.** El CI²DT² articula cinco programas estratégicos (Biotecnología y Agroindustria; Bioingeniería; Inteligencia Artificial, Modelado y Simulación; Sistemas Computacionales y Bioinformática; y Ciudades Inteligentes), en los que se formulan y ejecutan proyectos de I+D+i, retos empresariales, consultorías y tesis con aliados externos (p. ej. CHEC, UAM, Minciencias). La gestión previa presenta cinco síntomas, que son la base de la trazabilidad del backlog:

| Código | Síntoma del problema | Consecuencia para el centro |
|---|---|---|
| S1 | Información dispersa entre correos, hojas de cálculo y documentos sueltos | No hay una fuente única de verdad de propuestas, equipos y presupuestos |
| S2 | Revisión y aval institucional sin registro formal | No queda trazabilidad de quién aprobó o devolvió una propuesta ni con qué observaciones |
| S3 | Seguimiento de hitos y avances manual | Vencimientos que se detectan tarde frente a SGR, Minciencias y aliados |
| S4 | Consolidación manual de indicadores para la Dirección | Esfuerzo elevado y cifras desactualizadas para decidir |
| S5 | Baja visibilidad externa de los resultados | La comunidad y los aliados no conocen el portafolio vigente del centro |

## 3. Objetivos

**Objetivo general.** Implementar y validar un Producto Mínimo Viable (MVP) web desplegable que gestione el ciclo de vida completo de los proyectos del CI²DT², con trazabilidad auditable, portal público y asistencia de IA generativa bajo verificación humana.

**Objetivos específicos.**

1. Centralizar la formulación, el equipo, la financiación y las postulaciones de cada propuesta (S1).
2. Formalizar el flujo institucional de revisión del Coordinador, aval y aprobación del Director con historial de decisiones (S2).
3. Controlar la ejecución con cronograma de hitos, validación de avances en dos niveles, repositorio documental íntegro y alertas automáticas diarias (S3).
4. Ofrecer a la Dirección un tablero con indicadores calculados en vivo (S4).
5. Publicar automáticamente en un portal público los proyectos aprobados, en ejecución y finalizados (S5).
6. Integrar un asistente de consultas y un agente de formulación con Google Gemini, con controles de privacidad y revisión humana.

## 4. Stakeholders

| Stakeholder | Interés principal | Rol en el sistema | Participación en el proyecto |
|---|---|---|---|
| Dirección del CI²DT² | Control del portafolio, aval y aprobación, indicadores | Director | Valida el alcance y la priorización; participa en la validación |
| Coordinadores de los 5 programas | Revisión de propuestas y seguimiento de su programa | Coordinador | Expertos de validación de los flujos de revisión y seguimiento |
| Investigadores (IP y co-investigadores) | Formular, enviar y reportar avances con menos esfuerzo | Investigador | Usuarios finales principales; validan formulación y avances |
| Administración del sistema | Gestión de cuentas, roles y catálogos | Administrador | Opera el sistema y la carga inicial |
| Aliados externos (CHEC, UAM, …) | Recibir avisos de los proyectos en que participan | Externo | Usuarios con acceso restringido a notificaciones |
| Comunidad y entidades financiadoras | Conocer el portafolio y las convocatorias abiertas | Visitante | Consumidores del portal público |
| Universidad de Caldas (TI y jurídica) | Seguridad, datos personales (Ley 1581 de 2012), infraestructura | — | Aprueban el paso a producción institucional |
| Docente orientador y panel evaluador | Calidad del proceso y de la evidencia | — | Evalúan los entregables del curso |

## 5. Alcance acordado

**Dentro del alcance (in-scope):**

- Plataforma web autenticada con control de acceso por rol (Administrador, Director, Coordinador, Investigador y Externo) y por recurso (programa o proyecto), más el portal público para visitantes.
- Ciclo de vida completo con nueve estados: En elaboración → En revisión (etapa Coordinador → etapa Director) → Presentado → Aprobado → En ejecución → Finalizado, además de Devuelto, No aprobado y Suspendido.
- Programas, objetivos, integrantes y aliados; propuestas con equipo, fuentes de financiamiento y postulaciones a convocatorias (SGR con MGA, nacionales e internacionales).
- Cronograma de hitos con reprogramación justificada; avances con evidencias y validación en dos niveles.
- Repositorio documental versionado con huella SHA-256 y descarga mediante URL firmada de 5 minutos.
- Motor de alertas diario (06:00, hora de Colombia), bandeja de notificaciones y correo transaccional con reintentos (Brevo).
- Tablero del Director, auditoría inmutable de cambios y accesos, y aceptación obligatoria de la política de datos.
- Carga inicial masiva desde plantilla CSV por línea de comandos (todo o nada).
- Asistente IA de consultas (Administrador y Director) y agente de formulación: análisis de TDR, ideas, redacción por secciones, evaluación frente a convocatorias y exportación a .docx.

**Fuera del alcance (out-of-scope):**

- Aplicación móvil nativa (el diseño es responsive).
- Integración transaccional con sistemas financieros o ERP de la Universidad.
- Firma electrónica certificada por un tercero (se sustituye por auditoría y huella SHA-256).
- Inicio de sesión único institucional (SSO), previsto en la hoja de ruta.
- Módulos de formación, eventos, semilleros y producción académica: su modelo de datos existe (ER v3) pero no tienen pantallas en el MVP.

## 6. Restricciones y supuestos

- Infraestructura del piloto en capa gratuita: MonsterASP, Vercel, Brevo, cron-job.org y Google AI Studio (costo de USD 0 al mes).
- Ningún dato personal real ni confidencial del CI²DT² se envía a servicios de IA mientras se use el plan gratuito de Gemini; las pruebas usan datos sintéticos (`backend/scripts/seed-pruebas.sql`).
- Cumplimiento de la Ley 1581 de 2012: aceptación de la política de tratamiento de datos en el primer ingreso; el portal nunca muestra correos, teléfonos, presupuestos ni documentos.
- Zona horaria de negocio America/Bogota (UTC−5) para fechas de calendario, vigencias y alertas.

## 7. Criterios de éxito medibles

| N.º | Criterio | Meta | Evidencia | Estado |
|---|---|---|---|---|
| 1 | Ciclo de vida completo verificado por pruebas automáticas | 100 % de las transiciones | `CicloVidaProyectoTests`, `Sprint3Tests`, `HallazgosTests` | Cumplido |
| 2 | Batería de pruebas en verde en cada cambio | 0 fallas en CI | 123 unitarias, 106 de integración y 37 del frontend (30/11/2026) | Cumplido |
| 3 | Trazabilidad | 100 % de escrituras, accesos denegados e inicios de sesión en `LogActividades` | `DocumentosAuditoriaTests`, `AuthTests` | Cumplido |
| 4 | Seguridad estática | 0 vulnerabilidades y 0 bugs en SonarCloud; *quality gate* aprobado | Análisis del commit `8a581fb` | Cumplido |
| 5 | Alertas automáticas | Ejecución diaria a las 06:00 con notificación y correo | Registro de cron-job.org y de Brevo | Cumplido |
| 6 | Validación con usuarios expertos del CI²DT² | ≥ 90 % de tareas críticas completadas; SUS ≥ 70 | Protocolo de la carpeta 04 | Pendiente de sesión formal |

## 8. Firmas de aprobación

| Parte | Nombre y cargo | Firma | Fecha |
|---|---|---|---|
| Entidad aliada (CI²DT²) | [Por completar] | | |
| Equipo de proyecto | Juan Mauricio Arias Hernández | | |
| Equipo de proyecto | Juan Pablo Osorno Gil | | |
| Docente orientador | Carlos Alberto Ruíz Villa | | |

---

# Parte II · Especificación ejecutable v1

La especificación es la fuente de verdad del comportamiento del sistema. Cada criterio se expresa como escenario *Dado / Cuando / Entonces* y se enlaza con la prueba automática que lo verifica. Si una regla cambia, se cambia primero aquí, luego la prueba y por último el código.

## 1. Actores y alcance de acceso

| Rol | Puede hacer | Restricciones clave |
|---|---|---|
| Administrador | Usuarios y roles; programas y aliados; aval, aprobación, inicio, suspensión y cierre de proyectos; tablero; asistente IA | No valida avances |
| Director | Tablero; revisión en ambas etapas; aval; aprobación con acto administrativo; inicio, suspensión, reanudación y cierre; validación final de avances; asistente IA | Aprueba solo con el PDF del acto; finaliza solo con hitos y avances cerrados |
| Coordinador | Revisión de propuestas de su programa; integrantes y aliados de su programa; convocatorias; validación final de avances de su programa; hitos | Solo actúa sobre su programa; no avala |
| Investigador (IP o co-investigador) | Formular propuestas en sus programas; enviar a revisión; hitos y avances; agente de formulación | Pierde la edición al enviar; no valida sus propios avances; no finaliza proyectos |
| Externo | Bandeja de notificaciones | Cualquier otra ruta responde 403 |
| Visitante | Portal: inicio, programas, convocatorias abiertas y portafolio | Proyectos no publicables responden 404; nunca ve correos, presupuestos ni documentos |

## 2. Ciclo de vida del proyecto

![Máquina de estados del proyecto con transiciones y responsables](../img/estados.png)

Solo se permiten las transiciones del diagrama (`MaquinaEstadosProyecto`); cualquier otra responde 422 "Transición de estado no permitida".

## 3. Criterios de aceptación ejecutables

Tabla: Escenarios de aceptación y prueba automática que los verifica

| ID | Dado | Cuando | Entonces | Prueba |
|---|---|---|---|---|
| A1 | un usuario activo | escribe 5 contraseñas erradas seguidas | la cuenta se bloquea 15 minutos y queda en la auditoría | `AuthTests.HU01_CA4_cinco_intentos_fallidos_bloquean_la_cuenta_15_minutos` |
| A2 | un usuario en su primer ingreso | inicia sesión | debe aceptar la política de datos vigente antes de usar la plataforma | `Sprint3Tests.Consentimiento_de_la_politica_de_datos_vigente` |
| A3 | un correo registrado o no | pide restablecer la contraseña | recibe siempre el mismo mensaje; si existe, el enlace dura 30 minutos y sirve una vez | `Sprint3Tests.HU03_restablecer_contrasena_un_solo_uso_y_respuesta_identica` |
| A4 | un usuario desactivado | intenta entrar o usa un token vigente | se rechaza y sus sesiones quedan revocadas | `UsuariosTests.CA3_desactivar_impide_el_login_y_revoca_los_tokens_de_inmediato` |
| B1 | un investigador adscrito a un programa | guarda una propuesta | recibe el código `CI2DT2-AAAA-NNN` consecutivo y queda En elaboración | `ProyectosTests.HU08_los_codigos_son_consecutivos_y_unicos` |
| B2 | una propuesta con datos básicos, fuentes o documentos pendientes | el IP intenta enviarla | "Enviar a revisión" se bloquea y se listan los pendientes | `Sprint3Tests.HU11_CA6_con_requisitos_incompletos_no_se_puede_enviar_y_se_listan_los_pendientes` |
| B3 | una propuesta en revisión | el Coordinador la devuelve con menos de 20 caracteres | se rechaza; con 20 o más pasa a Devuelto y notifica al IP | `Sprint3Tests.HU11_flujo_completo_envio_devolucion_reenvio_aprobacion_y_aval` |
| B4 | una propuesta de otro programa | un Coordinador ajeno intenta revisarla | responde 403 | `Sprint3Tests.HU11_un_coordinador_de_otro_programa_no_puede_revisar` |
| C1 | un proyecto Presentado | el Director registra la aprobación sin el acto administrativo en PDF | se rechaza; con el acto pasa a Aprobado y se crea el cronograma | `Sprint3Tests.HU12_aprobacion_exige_acto_administrativo_crea_cronograma_e_inicio_exige_plan` |
| C2 | un reto empresarial Aprobado | se inicia la ejecución sin 3 hitos Sprint y 1 MVP | el sistema indica exactamente qué falta | `Sprint3Tests.HU17_CA3_un_reto_empresarial_sin_los_hitos_fijos_no_inicia_ejecucion` |
| C3 | una postulación SGR | se registra sin código MGA o con monto mayor al máximo | se rechaza con el motivo | `Sprint3Tests.HU16_sgr_exige_mga_monto_maximo_y_seleccionada_notifica_al_director` |
| D1 | un proyecto En ejecución | se registra un avance con porcentaje menor al último validado | se rechaza antes de guardar | `Sprint4Tests.HU19_HU20_registro_idempotente_validacion_y_rechazo_con_correccion` |
| D2 | un avance registrado por el propio IP | el IP intenta validarlo | se rechaza y el avance pasa directo al Coordinador | `HallazgosTests.HU20_el_IP_no_valida_su_propio_avance_y_pasa_directo_al_Coordinador` |
| D3 | un hito con fecha límite | se cambia la fecha | exige justificación, queda en el historial y notifica al Coordinador | `HallazgosTests.HU17_el_cronograma_muestra_el_historial_de_reprogramaciones` |
| D4 | un hito próximo o vencido | corre el motor de alertas | notifica al responsable, al IP y al Coordinador sin duplicar avisos el mismo día | `Sprint4Tests.HU18_alerta_proxima_idempotente_y_vencido_notifica_al_coordinador` |
| D5 | un proyecto En ejecución | el Director lo suspende o reanuda con justificación | cambia de estado, queda en Revisiones y notifica al equipo | `HallazgosTests.El_Director_suspende_y_reanuda_un_proyecto_en_ejecucion_con_justificacion` |
| D6 | un proyecto con hitos abiertos o avances pendientes | el Director intenta finalizarlo | se bloquea; con todo cerrado pasa a Finalizado y se publica | `CicloVidaProyectoTests.Ciclo_completo_de_la_formulacion_a_la_finalizacion` |
| E1 | el portal público | un visitante consulta un proyecto En elaboración | responde 404 y nunca expone correos ni presupuestos | `Sprint4Tests.HU27_solo_se_publican_proyectos_aprobados_en_ejecucion_o_finalizados` |
| E2 | el tablero del Director | se comparan sus cifras con el listado filtrado | coinciden | `Sprint4Tests.HU24_tablero_solo_director_y_admin_y_concilia_con_el_listado` |
| F1 | un ambiente sin clave de Gemini | se usa el asistente o el agente | responde 503 controlado sin afectar el resto del sistema | `ProyectosAsistenteEvaluacionTests`, `AsistenteRagTests` |
| F2 | un borrador generado por el agente | el investigador lo recibe | es editable y nunca se radica sin acción humana | Revisión de código y prueba manual (carpeta 03) |

## 4. Requisitos no funcionales

| Atributo | Requisito | Cómo se cumple |
|---|---|---|
| Seguridad | HTTPS, JWT con refresh token, RBAC, contraseñas con hash, validación de entradas, sin secretos en el código | HSTS; refresh token en cookie HttpOnly, Secure y SameSite=Strict; `PasswordHasher` de ASP.NET Core Identity (PBKDF2); FluentValidation y Zod; GitHub Environments |
| Trazabilidad | Toda escritura, cambio de estado, acceso denegado e inicio de sesión queda registrado | `LogActividades` inmutable con valores anteriores y nuevos |
| Integridad documental | Los archivos no se alteran sin detección | Almacenamiento fuera de `wwwroot` con huella SHA-256 y URL firmada |
| Disponibilidad del núcleo | Las fallas de servicios externos no detienen la operación | Gemini responde 503 controlado; correos en cola con reintentos |
| Zona horaria | Fechas de calendario en hora de Colombia | `FechaLocal.Hoy` y consultas con `DATEADD(HOUR, -5, SYSUTCDATETIME())` |
| Calidad | Compilación sin errores, formato y análisis estático | `dotnet format`, ESLint, `tsc --noEmit`, SonarCloud con *quality gate* aprobado |
| Usabilidad y accesibilidad | Interfaz responsive en español, mensajes claros | Tailwind CSS mobile-first; avisos con Sonner; página 404 en español |
