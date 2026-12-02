---
titulo: Evidencia de Pruebas Automatizadas
subtitulo: Inventario, resultados de la ejecución del 30 de noviembre de 2026 y revisión del equipo
version: 2.0
---
# 1. Resumen

| Suite | Herramienta | Alcance | Pruebas | Resultado (30/11/2026) |
|---|---|---|---|---|
| Unitarias del backend | xUnit (`Ci2dt2.UnitTests`) | Reglas de dominio y aplicación, validadores, permisos, parser de documentos, RAG | 123 | 123 superadas |
| Integración del backend | xUnit (`Ci2dt2.IntegrationTests`) sobre API real y SQL Server | Endpoints, permisos, flujo, esquema, auditoría y ciclo de vida completo | 106 | 106 superadas |
| Frontend | Vitest | Esquemas Zod, permisos de menú por rol, estado del agente de formulación | 37 | 37 superadas |
| **Total** | | | **266** | **266 superadas, 0 fallidas** |

Las pruebas de integración levantan la API completa (`WebApplicationFactory`) contra una base SQL Server temporal que se crea y se elimina en cada ejecución: LocalDB en desarrollo y SQL Server 2022 en contenedor Docker en GitHub Actions. No usan *mocks* de la base de datos, de modo que verifican también las consultas SQL, las migraciones y los disparadores.

# 2. Ejecución de evidencia

Ejecución local del 30 de noviembre de 2026 (archivos TRX resumidos en `docs/entregables-fuente/_datos/resultado-pruebas-2026-11-30.txt`):

```
Ci2dt2.UnitTests        Superado: 123   Con error: 0   Inicio 23:00:20 (-05:00)
Ci2dt2.IntegrationTests Superado: 106   Con error: 0   Inicio 23:00:21 · Fin 23:01:54 (-05:00)
Vitest (frontend)       Test Files 3 passed · Tests 37 passed
```

Ejecuciones en GitHub Actions de los últimos incrementos:

| Pipeline | Ejecución | Commit | Resultado |
|---|---|---|---|
| Backend | #12 | `dfce778` | Falló: 2 pruebas de programas por fecha UTC (ver Bitácora, incremento 8) |
| Backend | #13 | `5cf8a89` | Superada y desplegada |
| Frontend | #12 · Backend #14 | `8a581fb` | Superadas y desplegadas |
| Frontend | #14 · Backend #15 | `029c227` | Superadas y desplegadas |

La ejecución #12 fallida se conserva como evidencia de que el CI detecta errores reales: la corrección se verificó ejecutando las pruebas a las 22:46 de Colombia, la condición exacta del fallo.

# 3. Inventario por clase de prueba

## Backend · pruebas unitarias

| Clase | Pruebas | Qué verifica |
|---|---|---|
| `AliadosReglasTests` | 9 | NIT, tipos y reglas de aliados |
| `AsistenteRagTests` | 12 | Recuperación de conocimiento por rol, exclusión de entidades sensibles y enmascarado de correos |
| `ControlIntentosLoginTests` | 5 | Bloqueo tras 5 fallos y reinicio del contador |
| `CriptografiaTests` | 1 | El token de refresco es aleatorio y se guarda solo como hash SHA-256 |
| `DocumentParserTests` | 9 | Lectura de PDF, DOCX y texto para el agente de formulación |
| `GeminiAgenteFormulacionTests` | 2 | Evaluación de alineación con una convocatoria y rechazo de documentos sobre el límite antes de llamar al proveedor |
| `MatrizPermisosTests` | 18 | Cada política de la matriz con sus roles |
| `PoliticaContrasenaTests` | 6 | Longitud, mayúscula, minúscula y número |
| `ProgramasReglasTests` | 3 | Reglas de programas y objetivos |
| `ProyectosReglasTests` | 20 | Código, conversión a COP, reglas de propuestas |
| `Sprint34ReglasTests` | 20 | Máquina de estados, convocatorias, hitos, avances, tasa de aprobación, slug y CSV |
| `UsuariosValidadoresTests` | 18 | Validadores de usuarios, ORCID y CvLAC |

## Backend · pruebas de integración

| Clase | Pruebas | Qué verifica |
|---|---|---|
| `AuthTests` | 11 | Login, cookie segura, bloqueo, auditoría de intentos, rotación y reutilización de tokens |
| `CicloVidaProyectoTests` | 1 | Ciclo completo por rol, de la formulación a la finalización y la publicación en el portal |
| `DocumentosAuditoriaTests` | 6 | Carga y descarga con SHA-256, permisos y auditoría inmutable |
| `EsquemaTests` | 9 | 70 tablas, claves foráneas sin cascada, catálogos semilla y disparadores |
| `HallazgosTests` | 3 | Autovalidación del IP, suspensión y reanudación, historial de reprogramaciones |
| `PermisosTests` | 17 | 403 por rol y 404 por recurso ajeno |
| `ProgramasAliadosTests` | 6 | Programas, coordinador único vigente, integrantes y aliados |
| `ProyectosAsistenteEvaluacionTests` | 2 | Evaluación frente a convocatorias y 503 sin clave de Gemini |
| `ProyectosTests` | 12 | Propuestas, equipo, financiación, listado con alcance, filtros, orden y paginación |
| `Sprint3Tests` | 14 | Envío, revisión, aval, aprobación, convocatorias, hitos, notificaciones, correo y política de datos |
| `Sprint4Tests` | 8 | Alertas, avances, adjuntos, tablero, portal y carga CSV |
| `UsuariosTests` | 17 | Gestión de usuarios, roles, estados y auditoría sin hash |

## Frontend · Vitest

| Archivo | Pruebas | Qué verifica |
|---|---|---|
| `esquemas.test.ts` | 20 | Esquemas Zod de formularios (contraseñas, propuestas, fechas, adjuntos) |
| `roles.test.ts` | 12 | Menú y rutas visibles por rol |
| `formulacion-store.test.ts` | 5 | Estado del lienzo del agente de formulación |

# 4. Cómo revisó el equipo las pruebas generadas con IA

| Criterio de revisión | Cómo se comprobó |
|---|---|
| Cada criterio de aceptación tiene al menos una prueba | Matriz de la especificación ejecutable (Parte II, sección 3) |
| La prueba verifica el resultado de la regla y no solo que el código se ejecute | Revisión de las aserciones: estado resultante, código HTTP, mensaje de error y registros en la base |
| No depende de la hora ni del orden de ejecución | Corrección del incremento 8: las pruebas calculan "hoy" en hora de Colombia |
| No usa *mocks* que oculten la lógica real | Las de integración usan la API y SQL Server reales |
| Cubre rechazos además del camino feliz | 403, 404, 400 y 422 verificados en cada módulo |

# 5. Pruebas funcionales de extremo a extremo

Los flujos críticos se verificaron además de forma manual en el navegador, con evidencia en capturas:

- **Recorrido por rol en el ambiente desplegado** (Vercel y MonsterASP): Director, Administrador, Coordinador, Investigador, Externo y Visitante, con 87 capturas (carpeta 04, *Evidencias de las sesiones*).
- **Ciclo de vida completo en la interfaz** (27/11/2026): la propuesta CI2DT2-2026-009 recorrió los 12 pasos, desde su creación hasta "Finalizado", con tres roles; incluyó el bloqueo del cierre con un hito abierto.

![Propuesta enviada a revisión por el Investigador (recorrido por rol)](../../informe-roles/img/inv-07-enviada-revision.jpg)

![Aprobación del Coordinador que pasa la propuesta a la etapa Director](../../informe-roles/img/coord-17-aprobada-etapa-director.jpg)

**Pendiente (BR-03):** automatizar estos recorridos con pruebas E2E en navegador (por ejemplo, Playwright) para que se ejecuten en el CI.
