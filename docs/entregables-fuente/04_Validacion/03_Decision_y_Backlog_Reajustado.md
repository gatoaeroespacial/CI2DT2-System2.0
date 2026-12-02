---
titulo: Decisión Trazable y Backlog Reajustado
subtitulo: Decisión de iterar, pivotar o continuar a partir de la evidencia de validación
version: 2.0
---
# 1. Decisión

| Campo | Contenido |
|---|---|
| Decisión | **Iterar** sobre el MVP y luego **continuar** al piloto con proyectos reales |
| Fecha | 30 de noviembre de 2026 (propuesta del equipo) |
| Quién decide | El equipo, con confirmación del CI²DT² tras la sesión con usuarios y expertos |
| Estado | Propuesta del equipo; [Por completar: confirmación del CI²DT² y fecha] |

# 2. Evidencia que sustenta la decisión

| Evidencia | Qué indica | Hacia qué decisión apunta |
|---|---|---|
| 44 de 44 procesos completados en la validación por rol | El alcance funcional acordado está implementado | Continuar |
| Ciclo de vida completo recorrido hasta "Finalizado" | El flujo institucional funciona de punta a punta | Continuar |
| 13 hallazgos, 11 corregidos en el mismo ciclo | Había ajustes necesarios, ninguno exigió cambiar el enfoque | Iterar, no pivotar |
| 2 hallazgos abiertos que dependen del CI²DT² | Faltan decisiones del aliado (política de datos, rol Externo) | Iterar |
| Sesión con usuarios reales pendiente | No se ha medido la usabilidad ni el ajuste al procedimiento real | Iterar antes del piloto |
| 266 pruebas en verde y *quality gate* aprobado | Base técnica estable para seguir construyendo | Continuar |

**Por qué no pivotar.** Ninguna evidencia indica que el problema esté mal planteado ni que el flujo del sistema contradiga el procedimiento del centro: los hallazgos fueron de detalle (mensajes, fechas, reglas de validación) y se resolvieron sin cambiar la arquitectura ni el alcance. Si la sesión con expertos revela un desajuste importante del flujo, se reevaluará con los criterios del protocolo.

# 3. Criterio para confirmar la decisión tras la etapa B

| Si la sesión con usuarios muestra… | La decisión pasa a… |
|---|---|
| Éxito ≥ 90 % en tareas críticas y SUS ≥ 70 | **Continuar**: iniciar el Horizonte 1 de la hoja de ruta |
| Éxito entre 70 % y 90 % o SUS entre 50 y 70 | **Iterar de nuevo** sobre los hallazgos priorizados |
| Éxito menor al 70 % o el flujo no coincide con el procedimiento real | **Pivotar** el alcance del flujo con la Dirección |

# 4. Backlog reajustado

| Prioridad | ID | Ítem | Origen | Responsable | Horizonte |
|---|---|---|---|---|---|
| P0 | BR-01 | Ejecutar la sesión de validación con usuarios y expertos del CI²DT² | Lineamientos y protocolo | Equipo + CI²DT² | Inmediato |
| P0 | BR-02 | Publicar el texto oficial de la política de tratamiento de datos | Hallazgo 12 | CI²DT² (texto) + equipo (publicación) | Inmediato |
| P0 | BR-10 | Configurar en producción Brevo, cron-job.org y Gemini con las cuentas del centro | Operación | Equipo técnico | Inmediato |
| P1 | BR-03 | Pruebas E2E automatizadas en navegador de los flujos críticos | Lineamientos | Equipo | Siguiente iteración |
| P1 | BR-04 | `Dockerfile` y `docker-compose.yml` para el ambiente de pruebas | Lineamientos | Equipo | Siguiente iteración |
| P1 | BR-11 | Carga inicial de los proyectos reales con la plantilla CSV (HU-14) | Hoja de ruta | Equipo + CI²DT² | Horizonte 1 |
| P1 | — | Ajustes derivados de la sesión con expertos | Etapa B | [Por completar] | Siguiente iteración |
| P2 | BR-05 | Vista de solo lectura para Externos | Hallazgo 13 (si el CI²DT² lo aprueba) | Equipo | Horizonte 2 |
| P2 | BR-06 | Subida directa de archivos mayores de 4,5 MB a la API | Riesgo técnico | Equipo | Horizonte 2 |
| P2 | BR-07 | Reducir la deuda de mantenibilidad de SonarCloud | Análisis estático | Equipo | Horizonte 2 |
| P2 | BR-08 | Actualizar Next.js a la versión con los avisos de seguridad corregidos | `npm audit` | Equipo | Siguiente iteración |
| P2 | BR-09 | Inicio de sesión único institucional | Hoja de ruta | Equipo + TI de la Universidad | Horizonte 3 |

# 5. Trazabilidad de la decisión

| Paso | Registro |
|---|---|
| Evidencia recogida | Informe de validación (secciones 3 a 7) y *Evidencias de las sesiones* |
| Hallazgos priorizados | Sección 5 del informe y bitácora de verificación |
| Correcciones aplicadas | Commits `dfce778`, `5cf8a89`, `8a581fb` y `029c227` |
| Decisión propuesta | Este documento, 30/11/2026 |
| Confirmación del aliado | [Por completar: acta de la sesión de la etapa B] |
