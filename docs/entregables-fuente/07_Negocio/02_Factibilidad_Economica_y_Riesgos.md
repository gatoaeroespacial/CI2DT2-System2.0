---
titulo: Factibilidad Económica y Riesgos Pendientes
subtitulo: Costos de operación por escenario, valoración del desarrollo, beneficio estimado y matriz de riesgos
version: 2.0
---
# 1. Enfoque

La factibilidad se analiza en tres escenarios de operación. Los precios de servicios externos son **referencias aproximadas en dólares (noviembre de 2026)** que deben confirmarse al contratar; los beneficios usan supuestos marcados como tales, que se validarán en el piloto.

# 2. Escenario A — Piloto actual (en operación)

Tabla: Costos del escenario A

| Servicio | Proveedor y plan | Capacidad relevante | Costo mensual |
|---|---|---|---|
| API .NET 10 y SQL Server | MonsterASP, plan gratuito | Cuota de disco limitada; la aplicación se recicla por inactividad | USD 0 |
| Frontend Next.js | Vercel Hobby | Vista previa por pull request; límite de tamaño de carga en el proxy | USD 0 |
| Correo transaccional | Brevo Free | 300 correos al día | USD 0 |
| Programador de alertas | cron-job.org | Ejecución diaria 06:00 (hora de Colombia) | USD 0 |
| IA generativa | Google AI Studio, cuota gratuita | Límites por minuto y por día; el proveedor puede usar los datos | USD 0 |
| CI/CD y calidad | GitHub Actions y SonarCloud | Suficiente para el repositorio | USD 0 |
| **Total** | | | **USD 0 / mes** |

**Limitación:** apto para piloto con datos ficticios o no confidenciales. No es apto para datos reales confidenciales por la cláusula de uso de datos de la IA gratuita y la ausencia de acuerdos de nivel de servicio.

# 3. Escenario B — Producción en servicios administrados de pago

Tabla: Costos estimados del escenario B

| Rubro | Alternativa | Costo mensual estimado |
|---|---|---|
| API y base de datos | Plan de pago de hosting .NET con SQL Server y copias automáticas | USD 10 – 30 |
| Frontend | Vercel Pro (un miembro) | USD 20 |
| Correo | Brevo Starter | USD 10 – 25 |
| IA | Gemini de pago por uso (sin uso de datos para entrenamiento), volumen de un centro | USD 10 – 30 |
| Dominio y certificados | Subdominio de la Universidad | USD 0 |
| **Total infraestructura** | | **USD 50 – 105 / mes (≈ USD 600 – 1.260 / año)** |

# 4. Escenario C — Infraestructura institucional de la Universidad

| Rubro | Alternativa | Costo incremental |
|---|---|---|
| API, base de datos y frontend | Servidor o máquina virtual de la Universidad (Windows/IIS o Linux con los contenedores ya disponibles: `docker-compose.yml`) y licencia de SQL Server institucional | Marginal si la Universidad ya dispone de capacidad: [Por completar con TI de la Universidad] |
| Correo | SMTP institucional | USD 0 |
| IA | Gemini de pago o servicio de IA con acuerdo institucional | USD 10 – 30 / mes |
| Soporte | Bolsa de horas de mantenimiento (sección 6) | Ver sección 6 |

# 5. Valoración del desarrollo realizado

El MVP se construyó en el curso Proyecto Integrador II. Para dimensionar su valor se estima lo que habría costado desarrollarlo de forma comercial.

| Concepto | Supuesto | Valor |
|---|---|---|
| Esfuerzo del equipo | [Por completar: N integrantes × horas semanales × 16 semanas] | [Por completar] horas |
| Tarifa de referencia de un desarrollador junior en Colombia | COP 40.000 por hora (supuesto) | — |
| **Valor de reposición estimado** | Horas × tarifa | [Por completar] |
| Alcance entregado | 86 rutas de API, 70 tablas, 266 pruebas automáticas, ciclo de vida completo, portal público, 2 componentes de IA, CI/CD | — |

# 6. Costos de mantenimiento

| Actividad | Horas al mes (estimadas) | Costo mensual con tarifa de COP 40.000/h |
|---|---|---|
| Operación diaria (revisión de salud, alertas, correos) | 2 | COP 80.000 |
| Copias de seguridad y prueba de restauración | 2 | COP 80.000 |
| Actualizaciones de seguridad y dependencias | 4 | COP 160.000 |
| Soporte a usuarios y ajustes menores | 6 | COP 240.000 |
| **Total** | **14** | **COP 560.000 / mes** |

# 7. Beneficio estimado y retorno

Supuestos por validar en el piloto con el CI²DT²:

| Supuesto | Valor |
|---|---|
| Proyectos activos o en formulación por año | 30 |
| Horas ahorradas en consolidar informes para la Dirección | 6 horas al mes |
| Horas ahorradas en seguimiento de hitos y avances por proyecto activo | 1 hora al mes × 15 proyectos en ejecución |
| Horas ahorradas en formulación por propuesta con el agente | 4 horas × 15 propuestas al año |
| Valor de la hora del personal (investigadores y coordinación) | COP 60.000 (supuesto) |

| Concepto | Horas al año | Valor anual |
|---|---|---|
| Consolidación de informes | 72 | COP 4.320.000 |
| Seguimiento de hitos y avances | 180 | COP 10.800.000 |
| Formulación asistida | 60 | COP 3.600.000 |
| **Beneficio anual estimado** | **312** | **COP 18.720.000** |

| Escenario | Costo anual (infraestructura + mantenimiento) | Beneficio anual estimado | Relación beneficio/costo |
|---|---|---|---|
| A (piloto) | COP 6.720.000 (solo mantenimiento) | COP 18.720.000 | 2,8 |
| B (servicios de pago, ≈ USD 1.260/año a COP 4.000/USD) | COP 11.760.000 | COP 18.720.000 | 1,6 |
| C (institucional, solo IA de pago) | ≈ COP 8.160.000 | COP 18.720.000 | 2,3 |

> Interpretación: aun con supuestos conservadores, el beneficio en horas recuperadas supera el costo de operación en los tres escenarios. Los beneficios no monetarios (cumplimiento, trazabilidad, reducción del riesgo de perder financiación por incumplimiento de hitos) no están incluidos y probablemente son los de mayor valor. **Estos cálculos se recalcularán con las líneas base reales que mida el piloto.**

# 8. Riesgos pendientes

Tabla: Matriz de riesgos pendientes

| N.º | Riesgo | Probabilidad | Impacto | Mitigación | Responsable |
|---|---|---|---|---|---|
| R1 | Reciclaje por inactividad y cuota de disco del hosting gratuito | Alta | Alto | cron-job.org mantiene las alertas; migrar a escenario B o C en el Horizonte 2 | Equipo técnico |
| R2 | Uso de datos por el proveedor en la IA gratuita | Media | Alto | Regla de cero datos confidenciales en el piloto; Gemini de pago antes de usar TDR o propuestas reales | Dirección + equipo |
| R3 | Falta el texto oficial de la política de datos | Alta | Alto | Bloquea el uso con datos reales; solicitarlo formalmente al CI²DT² | Dirección del CI²DT² |
| R4 | Credenciales expuestas durante el desarrollo | Media | Alto | Rotación antes del piloto (Notas de mantenimiento) | Equipo técnico |
| R5 | Límite de tamaño de carga a través del proxy de Vercel | Media | Medio | Carga directa a la API con CORS para archivos grandes | Equipo técnico |
| R6 | Baja adopción o resistencia al cambio | Media | Alto | Capacitación por rol (guía rápida), carga inicial asistida por CSV (HU-14), acompañamiento en el piloto | CI²DT² + equipo |
| R7 | Continuidad: el equipo del curso termina | Alta | Alto | Documentación técnica completa, transferencia a TI de la Universidad o a un nuevo equipo de práctica | Universidad + CI²DT² |
| R8 | Cambio de precios o retiro del modelo de IA | Media | Medio | Modelo configurable; la IA es opcional y el resto del sistema funciona sin ella | Equipo técnico |
| R9 | Validación con usuarios reales aún pendiente (etapa B) | Alta | Medio | Ejecutar el protocolo antes del piloto y ajustar el backlog | Equipo + CI²DT² |
| R10 | Vulnerabilidad moderada en la versión de Next.js | Baja | Medio | Actualizar en el primer mantenimiento | Equipo técnico |

# 9. Conclusión de factibilidad

| Dimensión | Conclusión |
|---|---|
| Técnica | **Factible**: el MVP funciona de punta a punta en producción, con 266 pruebas en verde y análisis estático limpio |
| Económica | **Factible**: costo de operación bajo frente al beneficio estimado; la inversión principal (desarrollo) ya está hecha |
| Operativa | **Condicionada**: requiere un responsable funcional en el CI²DT² y un plan de continuidad técnica (R7) |
| Legal | **Condicionada**: requiere la política de datos oficial (R3) y una IA de pago antes de procesar información confidencial (R2) |
