---
titulo: Hoja de Ruta de Escalamiento
subtitulo: Horizontes del MVP más allá del curso, entregables, criterios de paso y métricas de seguimiento
version: 2.0
---
# 1. Visión

Convertir el MVP en el sistema de gestión de la investigación del CI²DT² y, después, en una plataforma replicable para otros centros de la Universidad de Caldas, manteniendo los principios del MVP: trazabilidad completa, reglas institucionales en el sistema, datos protegidos e IA que asiste sin decidir.

![Hoja de ruta de escalamiento (meses desde el cierre del curso)](../img/hoja-ruta.png)

# 2. Punto de partida (cierre del curso)

| Componente | Estado |
|---|---|
| Ciclo de vida del proyecto (formulación a finalización) | Completo y probado de punta a punta |
| Roles Administrador, Director, Coordinador, Investigador, Externo y portal público | Operativos |
| Alertas, correos y auditoría | En producción |
| Asistente RAG y agente de formulación | Operativos con Gemini gratuito |
| Pendientes del backlog reajustado | Política de datos oficial, vista de solo lectura para Externos, pruebas E2E automatizadas (BR-03), carga directa de archivos grandes, métricas RAG |

# 3. Horizontes

## Horizonte 0 — Preparación (mes 0 a 1)

| Entregable | Criterio de terminado |
|---|---|
| Sesión de validación con usuarios y expertos (etapa B) | Actas, SUS y backlog ajustado |
| Texto oficial de la política de datos publicado en el portal | Aprobado por el CI²DT² |
| Rotación de todas las credenciales | Registro de rotación |
| Actualización de Next.js | CI en verde |

## Horizonte 1 — Piloto con proyectos reales (meses 1 a 2)

| Entregable | Criterio de terminado |
|---|---|
| Carga inicial de los proyectos activos por CSV (HU-14) | Proyectos del centro registrados y revisados por cada Coordinador |
| Brevo y cron-job.org con el remitente institucional | Correos entregados desde el dominio del centro |
| Capacitación por rol | Todos los usuarios inician sesión y completan una tarea de su rol |
| Ajustes de usabilidad de la etapa B | Hallazgos priorizados cerrados |

**Criterio de paso a H2:** ≥ 80 % de los proyectos activos registrados y con seguimiento semanal en la plataforma durante 4 semanas; SUS ≥ 68.

## Horizonte 2 — Producción institucional (meses 2 a 6)

| Entregable | Criterio de terminado |
|---|---|
| Despliegue con los contenedores ya disponibles (`docker-compose.yml`) en el servidor institucional | La pila completa levanta con un comando en ese servidor |
| Despliegue en infraestructura de la Universidad o servicios de pago (escenario B o C) | Disponibilidad ≥ 99 % mensual |
| Gemini de pago o IA con acuerdo institucional | Sin uso de datos para entrenamiento |
| Carga directa de archivos grandes a la API | Archivos de 50 MB sin error |
| Pruebas E2E automatizadas en CI (BR-03) | Flujo crítico por rol cubierto |
| Respaldo automatizado de base y archivos, con prueba de restauración | Restauración documentada en menos de 1 hora |

**Criterio de paso a H3:** operación estable 3 meses sin incidentes críticos; transferencia técnica a un responsable de la Universidad.

## Horizonte 3 — Integración y analítica (meses 6 a 12)

| Entregable | Criterio de terminado |
|---|---|
| Inicio de sesión único institucional (Microsoft o Google) | Los usuarios entran con su cuenta de la Universidad |
| Informes exportables para SGR y Minciencias | Informe generado sin edición manual |
| Analítica histórica (tasas de aprobación, cumplimiento de hitos, ejecución presupuestal) | Tablero aprobado por la Dirección |
| Mejoras del RAG: recuperación semántica y fuentes visibles en la respuesta | Precisión@8 ≥ 0,8 en el conjunto de evaluación |
| Módulos ya modelados: semilleros, eventos, publicaciones, propiedad intelectual | Según prioridad del CI²DT² |

## Horizonte 4 — Réplica (más de 12 meses)

| Entregable | Criterio de terminado |
|---|---|
| Parametrización por centro (estados, tipos, catálogos, programas) | Un segundo centro de la Universidad en operación |
| Vista consolidada para la Vicerrectoría de Investigaciones | Indicadores de varios centros en un tablero |

# 4. Métricas de seguimiento del escalamiento

| Métrica | Meta H1 | Meta H2 | Meta H3 |
|---|---|---|---|
| Proyectos activos gestionados en la plataforma | ≥ 80 % | 100 % | 100 % |
| Usuarios activos semanales / usuarios con cuenta | ≥ 60 % | ≥ 70 % | ≥ 80 % |
| Hitos vencidos sin aviso previo | 0 | 0 | 0 |
| Días medios de envío a decisión del Coordinador | Línea base | −20 % | −30 % |
| Disponibilidad mensual | Mejor esfuerzo | ≥ 99 % | ≥ 99,5 % |
| SUS | ≥ 68 | ≥ 72 | ≥ 75 |

# 5. Gobierno del escalamiento

| Rol | Responsabilidad |
|---|---|
| Dirección del CI²DT² | Patrocinio, prioridades y aprobación de cada paso de horizonte |
| Administrador funcional del CI²DT² | Usuarios, catálogos, soporte de primer nivel |
| Equipo técnico (TI de la Universidad o nuevo equipo de práctica) | Despliegue, mantenimiento y evolución, según las Notas de mantenimiento y el Playbook de IA |
| Comité de seguimiento (trimestral) | Revisa las métricas de la sección 4 y decide si se avanza de horizonte |
