---
titulo: Business Case y Valor Institucional
subtitulo: Problema, propuesta de valor, beneficios medibles y alternativas para el CI²DT² de la Universidad de Caldas
version: 2.0
---
# 1. Resumen ejecutivo

El CI²DT² gestiona sus programas y proyectos de investigación con herramientas dispersas (hojas de cálculo, correo y carpetas compartidas). Esto produce pérdida de trazabilidad entre la formulación y la ejecución, vencimientos de hitos que nadie advierte a tiempo, esfuerzo manual para consolidar informes y poca visibilidad externa de los resultados.

El MVP entregado es un sistema web que implementa **el ciclo de vida completo del proyecto** (formulación → revisión del Coordinador → aval del Director → aprobación con acto administrativo → ejecución con hitos y avances validados → finalización), con alertas automáticas, auditoría inmutable, portal público y dos componentes de IA (asistente de consultas y agente de formulación). Está desplegado y opera hoy a **costo cero en infraestructura**.

**Recomendación:** pasar a un piloto con proyectos reales (Horizonte 1) una vez el CI²DT² entregue el texto oficial de la política de datos y se roten las credenciales; luego migrar a infraestructura institucional (Horizonte 2).

# 2. Problema (situación sin el sistema)

| Síntoma | Consecuencia para el centro |
|---|---|
| S1. La información de cada proyecto está repartida entre archivos y correos | No hay una versión única y confiable del estado de los proyectos |
| S2. La revisión y el aval dependen de correos sin registro formal | No se sabe quién aprobó qué, cuándo ni con qué observaciones |
| S3. Los hitos y entregables se controlan manualmente | Riesgo de incumplir compromisos con financiadores (SGR, Minciencias, empresas) |
| S4. Consolidar indicadores para la Dirección toma horas de trabajo manual | Decisiones con información desactualizada |
| S5. Los resultados del centro no son visibles hacia afuera | Menor posicionamiento ante aliados y convocatorias |

# 3. Propuesta de valor

| Para | Que necesita | El sistema ofrece | A diferencia de |
|---|---|---|---|
| Dirección del CI²DT² | Control y visibilidad de todos los programas | Tablero del centro, aval y aprobación trazables, asistente de consultas con IA | Consolidar hojas de cálculo |
| Coordinadores de programa | Revisar propuestas y seguir la ejecución de su programa | Bandeja de revisión, alertas de hitos, validación de avances, reprogramación con justificación | Seguimiento por correo |
| Investigadores | Formular y reportar sin trámites duplicados | Lista de verificación de envío, agente de formulación con IA, registro de avances con evidencia | Formatos sueltos y reenvíos |
| Aliados y público | Conocer lo que hace el centro | Portal público con proyectos aprobados, en ejecución y finalizados | Información no publicada |
| Universidad (control interno) | Cumplimiento y auditoría | Reglas bloqueantes (sin acto no se aprueba; sin hitos completos no se finaliza; el IP no valida su propio avance) y `LogActividades` inmutable | Controles manuales |

# 4. Beneficios

## 4.1 Beneficios tangibles (medibles)

| Beneficio | Indicador | Línea base (estimada, por validar con el CI²DT²) | Meta con el sistema | Evidencia actual del MVP |
|---|---|---|---|---|
| Menos tiempo consolidando el estado de los proyectos | Horas por informe a la Dirección | 6–8 horas por consolidado mensual | Menos de 30 minutos (tablero en línea) | Tablero del centro operativo |
| Menos vencimientos no advertidos | Hitos vencidos sin aviso previo | Sin medición | 0 (aviso previo, el día y al vencer) | Motor de alertas diario en producción, sin duplicados |
| Ciclo de revisión más corto | Días entre envío y decisión del Coordinador | Sin medición | Medir en el piloto; meta inicial ≤ 5 días hábiles | Fechas en `ProyectoRevisiones` |
| Formulación más rápida | Horas para el primer borrador estructurado frente a los términos de referencia | 8–16 horas (estimación de investigadores) | Reducir al menos 30 % | Agente de formulación con análisis de TDR, redacción por sección y evaluación de alineación |
| Trazabilidad completa | % de cambios de estado con responsable, fecha y observaciones | Parcial | 100 % | Historial por proyecto y auditoría |

## 4.2 Beneficios intangibles

- Transparencia y rendición de cuentas ante la Universidad y los financiadores.
- Memoria institucional: el conocimiento del centro queda en una base consultable (incluso en lenguaje natural).
- Imagen y posicionamiento a través del portal público.
- Cultura de datos: decisiones de la Dirección basadas en indicadores actualizados.

# 5. Alternativas evaluadas

| Alternativa | Ventajas | Desventajas | Decisión |
|---|---|---|---|
| A. Seguir con hojas de cálculo y correo | Costo directo cero; conocido | No resuelve S1–S5; sin reglas ni auditoría | Descartada |
| B. Herramienta genérica de gestión de proyectos (Trello, Jira, Monday) | Rápida de adoptar | No modela el flujo institucional (aval, acto administrativo, convocatorias, fuentes en COP); costo por usuario; datos fuera de la Universidad | Descartada |
| C. Software comercial de gestión de investigación (CRIS) | Funcionalidad amplia | Licencias costosas; implantación larga; difícil de adaptar al flujo del centro | Descartada para esta etapa |
| **D. Sistema a la medida (MVP entregado)** | Modela el flujo exacto del CI²DT²; código propio; costo de operación bajo; IA integrada | Requiere mantenimiento y una entidad que lo opere | **Seleccionada** |

# 6. Escalamiento a otras unidades

La arquitectura y el modelo de datos (ER v3, 70 tablas) ya incluyen grupos de investigación, semilleros, eventos, formación y publicaciones. Por eso el sistema puede extenderse, sin rediseño, a:

1. Otros centros e institutos de investigación de la Universidad de Caldas (mismo flujo de aval y aprobación).
2. La Vicerrectoría de Investigaciones, como sistema de consolidación de varios centros.
3. Otras universidades o asociaciones con flujos similares, parametrizando estados, tipos de proyecto y catálogos.

El detalle de horizontes, costos y criterios de paso está en los documentos *Factibilidad económica y riesgos* y *Hoja de ruta de escalamiento*.

# 7. Supuestos y dependencias

| Supuesto o dependencia | Responsable |
|---|---|
| El CI²DT² entrega el texto oficial de la política de tratamiento de datos | Dirección del CI²DT² |
| El CI²DT² designa un administrador funcional del sistema | Dirección del CI²DT² |
| La Universidad provee o financia la infraestructura de producción en el Horizonte 2 | Universidad de Caldas (TI) |
| Las líneas base de la sección 4.1 se confirman en el piloto | Equipo + CI²DT² |
