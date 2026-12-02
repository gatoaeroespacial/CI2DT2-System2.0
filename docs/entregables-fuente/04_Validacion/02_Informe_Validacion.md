---
titulo: Informe de Validación
subtitulo: Resultados de la validación funcional por rol, del ciclo de vida completo y métricas de producto y de uso
version: 2.0
---
# 1. Resumen ejecutivo

La validación del MVP se organizó en dos etapas:

| Etapa | Qué se hizo | Estado |
|---|---|---|
| A. Validación funcional por rol | Recorrido completo de los procesos de los seis roles en el ambiente desplegado (Vercel y MonsterASP), con evidencia en capturas, correos reales y registros de los servicios | **Ejecutada** (12 al 24 de noviembre de 2026) |
| A2. Ciclo de vida completo | Una propuesta nueva recorrió los 12 pasos de la formulación a la finalización con tres roles | **Ejecutada** (27 de noviembre de 2026) |
| B. Sesión con usuarios y expertos del CI²DT² | Protocolo de 13 tareas con participantes reales, SUS y entrevista | **Pendiente**: [Por completar: fecha y participantes] |

**Resultado de la etapa A:** 44 procesos verificados en seis roles. Todos se completaron funcionalmente y se encontraron 9 hallazgos que no bloqueaban el flujo; los 9 se corrigieron y verificaron, 3 de ellos con pruebas automáticas nuevas. El ciclo de vida completo (A2) terminó en "Finalizado" y reveló un bug de la interfaz que también se corrigió.

> Limitación declarada: la etapa A la ejecutó el equipo con cuentas de prueba, no usuarios reales del centro. Verifica que el sistema hace lo que la especificación dice, pero no mide usabilidad ni el ajuste al procedimiento real; eso corresponde a la etapa B.

# 2. Datos de las sesiones

| Campo | Etapa A (validación por rol) | Etapa B (usuarios y expertos) |
|---|---|---|
| Fecha | 12 – 24 de noviembre de 2026 | [Por completar] |
| Modalidad | Navegador sobre el ambiente desplegado | [Presencial o virtual] |
| Participantes | Equipo de desarrollo con un agente de IA para el recorrido; las sesiones las inició un integrante | [Nombres y cargos de los representantes del CI²DT²] |
| Ambiente | Frontend Vercel + API MonsterASP | Igual |
| Datos | Semilla de pruebas (14 proyectos en todos los estados, usuarios por rol) | Igual |
| Evidencia | Informe por rol con 87 capturas; registros de Brevo y cron-job.org | [Actas, encuestas, capturas, consentimientos] |

# 3. Resultados de la validación funcional por rol (etapa A)

| Rol | Procesos verificados | Completados | Con observaciones | Ejemplos |
|---|---|---|---|---|
| Servicios del sistema | 2 | 2 | 0 | Correo por Brevo; alerta diaria por cron |
| Director | 12 | 12 | 2 | Tablero, aval, aprobación con acto y SHA-256, inicio de ejecución, validación de avances, asistente y agente IA |
| Administrador | 8 | 8 | 1 | Recuperación de contraseña con correo real, gestión de usuarios, tablero, aliados |
| Coordinador | 9 | 9 | 2 | Alcance por programa, alertas, reprogramación con justificación, revisión de propuestas |
| Investigador | 8 | 8 | 3 | Envío con lista de verificación, hitos con evidencia, avances con regla del porcentaje |
| Externo | 1 | 1 | 1 | Solo notificaciones; 403 en el resto |
| Visitante | 4 | 4 | 2 | Portal, portafolio, ficha pública, 404 de proyecto no publicable |
| **Total** | **44** | **44 (100 %)** | **11** | |

Las once observaciones corresponden a los 9 hallazgos técnicos (sección 5) y a 2 decisiones abiertas: el texto oficial de la política de datos y la vista de solo lectura para Externos.

![Aval institucional otorgado por el Director (etapa A)](../../informe-roles/img/director-07-aval-otorgado.jpg)

![Reprogramación de un hito con justificación obligatoria (etapa A)](../../informe-roles/img/coord-07-hito-reprogramado.jpg)

# 4. Resultado del ciclo de vida completo (etapa A2)

Propuesta **CI2DT2-2026-009** ("Plataforma de semaforización inteligente"), recorrida en la interfaz el 27 de noviembre de 2026:

| Paso | Rol | Resultado |
|---|---|---|
| 1. Crear la propuesta | Investigador | En elaboración con código asignado |
| 2. Registrar una fuente y enviar a revisión | Investigador | En revisión, etapa Coordinador; el Coordinador recibe notificación |
| 3. Aprobar | Coordinador | Etapa Director |
| 4. Avalar | Director | Presentado |
| 5. Adjuntar el acto y registrar la aprobación | Director | Aprobado y cronograma creado |
| 6. Adjuntar el plan e iniciar la ejecución | Director | En ejecución |
| 7. Crear el hito y registrar el avance del 100 % | Investigador | Avance Pendiente; el IP no puede validarlo |
| 8. Validar el avance | Coordinador | Proyecto al 100 % |
| 9. Intentar finalizar con el hito abierto | Director | Bloqueado: "complete primero los hitos del cronograma (1 sin completar)" |
| 10. Completar el hito con evidencia | Investigador | Completado |
| 11. Finalizar | Director | Finalizado, con historial completo |
| 12. Consultar el portal | Visitante | Publicado como Finalizado |

Hallazgo de esta etapa: la lista de verificación no se actualizaba al registrar la fuente de financiación (había que recargar). Se corrigió en el mismo incremento.

# 5. Hallazgos y su tratamiento

| N.º | Hallazgo | Severidad | Estado |
|---|---|---|---|
| 1 | El asistente IA cortaba respuestas y contaba mal los integrantes | Media | Corregido y verificado |
| 2 | El IP podía validar su propio avance | Alta (control interno) | Corregido; prueba automática |
| 3 | Etiqueta "Validado" ambigua | Baja | Corregido |
| 4 | Fechas en UTC | Media | Corregido; pruebas alineadas |
| 5 | No existía suspender ni reanudar | Media | Corregido; prueba automática |
| 6 | Mensaje de edición engañoso | Baja | Corregido |
| 7 | Palabras pegadas y secciones largas en el agente | Media | Corregido |
| 8 | Página 404 en inglés | Baja | Corregido |
| 9 | Sin historial de reprogramaciones | Media | Corregido; prueba automática |
| 10 | No existía la finalización de proyectos | Alta (flujo incompleto) | Corregido; prueba de ciclo completo |
| 11 | La lista de verificación no se refrescaba | Baja | Corregido |
| 12 | Falta el texto oficial de la política de datos | Media (cumplimiento) | Abierto: depende del CI²DT² |
| 13 | El Externo no ve los proyectos de su organización | Por decidir | Abierto: decisión del CI²DT² |

# 6. Métricas de producto

| Métrica | Resultado | Fuente |
|---|---|---|
| Procesos de la especificación completados en la validación por rol | 44 de 44 (100 %) | Informe por rol |
| Criterios de aceptación verificados | 21 de 21 escenarios: 20 con prueba automática y 1 (borrador de IA editable) con revisión y prueba manual | Especificación, Parte II |
| Pruebas automáticas en verde | 266 de 266 (123 unitarias, 106 de integración, 37 del frontend) | Ejecución del 30/11/2026 |
| Vulnerabilidades y bugs en análisis estático | 0 y 0 (*quality gate* aprobado) | SonarCloud, commit `8a581fb` |
| Hallazgos corregidos | 11 de 13 (los 2 abiertos dependen del CI²DT²) | Sección 5 |
| Tiempo para corregir los hallazgos del recorrido | 2 días (22 al 24 de noviembre) | Historial de Git |

# 7. Métricas de uso observadas

| Métrica | Valor observado | Fuente |
|---|---|---|
| Eventos de correo registrados en una semana de pruebas | 30 eventos (envíos, entregas, aperturas, clics y rebotes de las cuentas ficticias), 16 al 23 de noviembre | Registro de Brevo |
| Entrega a buzón real | Restablecimiento de contraseña: Enviado, Entregado, Primera apertura y Clic en 3 minutos | Registro de Brevo |
| Ejecuciones del motor de alertas | Diaria a las 06:00 con resultado "Éxito" | cron-job.org |
| Avisos de un mismo hito sin duplicar | "Próximo" (11/11), "vence hoy" (17/11) y "vencido" (18/11), uno por día | Bandeja del Investigador |
| Tareas del protocolo completadas por usuarios reales | [Por completar tras la etapa B] | Hoja de observación |
| Puntaje SUS promedio | [Por completar tras la etapa B] | Encuesta SUS |
| Tiempo medio por tarea crítica | [Por completar tras la etapa B] | Hoja de observación |
| Utilidad percibida frente al proceso actual (1–5) | [Por completar tras la etapa B] | Entrevista |

# 8. Resultados de la sesión con usuarios y expertos (etapa B)

[Por completar después de la sesión, con base en el protocolo:]

| Tarea | Participantes | Éxito sin ayuda | Tiempo medio | Errores promedio | Observaciones |
|---|---|---|---|---|---|
| T1 – Crear y enviar una propuesta | | | | | |
| T4 – Revisar y devolver | | | | | |
| T7 – Avalar | | | | | |
| T8 – Aprobar e iniciar ejecución | | | | | |
| T10 – Finalizar | | | | | |
| T12 – Agente de formulación | | | | | |

**Comentarios cualitativos principales:** [Por completar]

# 9. Conclusión

La etapa A demuestra que el MVP implementa el ciclo de vida acordado de punta a punta, con sus reglas institucionales, trazabilidad e integraciones funcionando en el ambiente desplegado. La decisión de iterar, pivotar o continuar y el backlog reajustado están en el documento *Decisión trazable y backlog reajustado*; esa decisión se confirma con los resultados de la etapa B.
