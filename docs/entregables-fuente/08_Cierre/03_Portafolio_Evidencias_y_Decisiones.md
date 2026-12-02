---
titulo: Portafolio de Evidencias y Decisiones
subtitulo: Trazabilidad contra la lista de chequeo de los lineamientos, decisiones tomadas, cronología y lecciones aprendidas
version: 2.0
---
# 1. Identificación

| Campo | Valor |
|---|---|
| Proyecto | Sistema de información del CI²DT² (gestión del ciclo de vida de programas y proyectos de investigación) |
| Organización aliada | Centro de Investigación, Innovación, Desarrollo y Transferencia de Tecnología (CI²DT²), Universidad de Caldas |
| Curso | Proyecto Integrador II |
| Equipo | Equipo 12: Juan Mauricio Arias Hernández y Juan Pablo Osorno Gil |
| Docente | Carlos Alberto Ruíz Villa |
| Sustentación | 2 de diciembre de 2026, 10:15 a. m. |
| Repositorio | GitHub, ramas `develop` (Pruebas) y `main` (Producción) |
| MVP desplegado | Frontend `https://ci-2-dt-2-system2-0.vercel.app` · API `https://ci2dt2prueba.runasp.net` (`/health`) |
| Periodo | 7 de octubre al 30 de noviembre de 2026 |

# 2. Trazabilidad contra la lista de chequeo (sección 10 de los lineamientos)

Estados: **Cumple** · **Parcial** (implementado con una brecha declarada) · **Pendiente**.

## 2.1 Documentación

| Ítem | Estado | Evidencia |
|---|---|---|
| Contrato de reto y Project Charter firmado | Parcial (falta firma) | 01 · *Project Charter y especificación ejecutable* |
| Especificación ejecutable v1 y backlog priorizado | Cumple | 01 · Especificación (21 escenarios), *Product Backlog*, *Sprint Backlog y DoD* |
| Documento de arquitectura con diagramas | Cumple | 02 · *Documento de arquitectura* (componentes, flujo de datos, despliegue, estados, capas) |
| Playbook de orquestación de IA | Cumple | 02 · *Playbook* y *Registro de orquestación* |
| Bitácora de verificación de artefactos de IA | Cumple | 03 · *Bitácora* y *Evidencia de pruebas automatizadas* |
| Informe de validación con la empresa aliada | Parcial (etapa B pendiente) | 04 · Protocolo, informe, decisión y evidencias |
| Documentación técnica (instalación, modelo de datos, API) | Cumple | 05 · Modelo y diccionario, guía de instalación, API, mantenimiento |
| Informe de gobernanza ética y responsable de IA | Cumple | 06 · *Informe de gobernanza, ética y sostenibilidad* |
| Business case y hoja de ruta de escalamiento | Cumple | 07 · Business case, factibilidad y riesgos, hoja de ruta |

## 2.2 Producto

| Área | Ítem | Estado | Evidencia |
|---|---|---|---|
| Backend | Arquitectura limpia | Cumple | Proyectos Domain, Application, Infrastructure y Api |
| Backend | Autenticación y autorización | Cumple | JWT + refresco HttpOnly; 17 políticas; `AuthTests`, `PermisosTests`, `MatrizPermisosTests` |
| Backend | CRUD de las entidades de la especificación | Cumple | 86 rutas, 109 operaciones (catálogo de la API) |
| Backend | Componente de IA integrado | Cumple | Asistente RAG y agente de formulación con Gemini |
| Backend | Logging estructurado y errores centralizados | Cumple | Serilog JSON; `ManejadorExcepciones` |
| Backend | Pruebas automatizadas | Cumple | 123 unitarias + 106 de integración contra SQL Server real |
| Frontend | TypeScript y responsive | Cumple | Next.js 16 + TypeScript; capturas en varios tamaños en el informe por rol |
| Frontend | Formularios con validación | Cumple | React Hook Form + Zod; 37 pruebas Vitest |
| Frontend | Visualizaciones de datos | Cumple | Tablero del centro y del programa; portal público |
| Frontend | Pruebas E2E de flujos críticos | **Parcial** | Ciclo de vida completo cubierto por `CicloVidaProyectoTests` (API) y recorrido manual documentado; E2E en navegador automatizado pendiente (BR-03) |
| Base de datos | Motor elegido y justificado | Cumple | SQL Server; justificación en el documento de arquitectura |
| Base de datos | Migraciones versionadas | Cumple | 2 migraciones de EF Core |
| Base de datos | Datos de prueba (seeders) | Cumple | `DatosSemilla.cs` y `seed-pruebas.sql` |
| Base de datos | Índices para consultas frecuentes | Cumple | 202 índices además de las claves primarias |
| Automatización | Flujos documentados y versionados | Cumple | Motor de alertas y cola de correos en la API, disparados por cron-job.org; documentados en la arquitectura y en `docs/servicios-externos.md` |
| Seguridad | HTTPS en el ambiente de pruebas | Cumple | HTTPS y HSTS en MonsterASP y Vercel |
| Seguridad | Validación de entradas; XSS, CSRF, inyección SQL | Cumple | FluentValidation y Zod; React escapa el contenido y el Markdown se muestra sin HTML crudo; cookie de refresco `SameSite=Strict` y token de acceso en encabezado; EF Core y Dapper parametrizados; SonarCloud sin vulnerabilidades |
| Seguridad | Gestión segura de secretos | Cumple | Secretos de GitHub y Vercel, `.env` fuera de Git (rotación recomendada antes del piloto) |
| DevOps | Dockerfile y Docker Compose | Cumple | `backend/Dockerfile`, `frontend/Dockerfile` y `docker-compose.yml` (SQL Server + API + frontend); el workflow `docker.yml` los construye, levanta la pila, carga la semilla e inicia sesión |
| DevOps | CI/CD básico | Cumple | `backend.yml`, `frontend.yml`, Vercel y SonarCloud |
| DevOps | Healthcheck | Cumple | `/health` con verificación de la base |
| Opcional | Chatbot integrado | Cumple | Asistente RAG para Administrador y Director |

## 2.3 Presentación final

| Ítem | Estado | Evidencia |
|---|---|---|
| Video de demostración | Pendiente de grabar | 08 · *Guion del video* |
| Presentación para la demo empresarial | Cumple | 08 · *Presentación de la demo* (.pptx) |
| Demo en vivo funcional | Cumple | Ambiente de producción operativo; ciclo de vida probado el 27/11/2026 |
| Repositorio Git completo con README | Cumple | `README.md`, `docs/` |
| MVP desplegado y accesible | Cumple | URLs de la sección 1 |
| Autoevaluación y coevaluación | Pendiente de diligenciar | 08 · *Autoevaluación y coevaluación* |

# 3. Decisiones clave

Tabla: Decisiones tomadas durante el proyecto

| N.º | Decisión | Alternativas consideradas | Razón | Consecuencia |
|---|---|---|---|---|
| D1 | Clean Architecture con Minimal APIs en .NET 10 | MVC por capas; monolito sin capas | Reglas del ciclo de vida aisladas y probables sin la web | 123 pruebas unitarias de reglas |
| D2 | SQL Server | Supabase (PostgreSQL) | Integridad relacional, disparadores de inmutabilidad, hosting gratuito con SQL Server, estándar institucional | Auditoría y firmas inmutables en la base |
| D3 | EF Core para comandos y Dapper para consultas | Solo EF Core | Transacciones y auditoría automática en escritura; consultas de tablero y portal rápidas | Interceptor de auditoría + consultas SQL revisadas |
| D4 | Proxy de Next.js para `/api/v1/*` | Llamar la API directamente desde el navegador | Cookie HttpOnly de refresco en el mismo dominio; evita bloqueos entre dominios | Límite de tamaño de carga del proxy (riesgo R5) |
| D5 | Fecha de negocio en hora de Colombia (`FechaLocal.Hoy`) | Usar UTC | Las alertas y vigencias fallaban de noche | Pruebas estables a cualquier hora |
| D6 | Motor de alertas disparado por cron-job.org | Solo tarea en segundo plano | El hosting gratuito detiene la aplicación por inactividad | Alertas diarias confiables a costo cero |
| D7 | IA que asiste y no decide; degradación 503 | IA que aprueba o puntúa automáticamente | Responsabilidad institucional y riesgo de sesgo | Borradores editables; decisiones humanas registradas |
| D8 | RAG léxico sobre la base, sin embeddings | Base vectorial (ChromaDB) | Simplicidad, costo cero, datos ya estructurados | Limitación con sinónimos (mejora en H3) |
| D9 | 404 para recursos fuera del alcance | 403 | No revelar la existencia de proyectos ajenos | Pruebas de alcance por rol |
| D10 | Agregar suspender, reanudar y finalizar | Dejar el ciclo hasta "En ejecución" | Hallazgos de la validación por rol | Ciclo de vida completo probado de punta a punta |
| D11 | No actualizar Next.js en este ciclo | Actualizar de inmediato | Vulnerabilidad moderada, no crítica; evitar riesgo antes de la entrega | Queda en el mantenimiento inmediato |
| D12 | Decisión tras la validación: iterar y luego continuar | Pivotar | El flujo resolvió S1–S5; los hallazgos fueron de ajuste | Backlog reajustado (carpeta 04) |

# 4. Cronología

| Fecha | Hito | Evidencia |
|---|---|---|
| 07/10/2026 | Sprint 1: arranque, acceso seguro y usuarios | Commit "Sprint 1: arranque y acceso seguro" |
| 09/10/2026 | Datos de prueba y guía rápida | `seed-pruebas.sql`, `docs/guia-rapida.md` |
| 18/10/2026 | Sprint 2: programas, aliados, proyectos, documentos y auditoría | Historial de Git |
| 11/11/2026 | Sprints 3 y 4: flujo institucional, seguimiento, notificaciones, tablero y portal; luego asistente y agente de IA | Registro de orquestación |
| 12–24/11/2026 | Validación funcional por rol: 44 procesos, 87 capturas | Informe por rol |
| 22–24/11/2026 | Corrección de los hallazgos | Commits `dfce778`, `5cf8a89` |
| 26/11/2026 | Análisis estático: SonarCloud sin vulnerabilidades ni bugs | Commit `8a581fb` |
| 27/11/2026 | Finalización de proyectos y prueba del ciclo de vida completo | Commit `029c227`, `docs/ciclo-vida-proyecto.md` |
| 30/11/2026 | 266 pruebas en verde; paquete de entregables v2.0 | Resultado de pruebas; esta carpeta |

# 5. Indicadores finales del producto

| Indicador | Valor |
|---|---|
| Escenarios de aceptación verificados | 21 de 21 |
| Procesos validados por rol | 44 de 44 |
| Pruebas automáticas | 266 (123 unitarias, 106 de integración, 37 del frontend), todas en verde |
| Vulnerabilidades y bugs en SonarCloud | 0 y 0 |
| Tablas / índices / migraciones | 70 / 202 / 2 |
| Rutas y operaciones de la API | 86 / 109 |
| Hallazgos de la validación corregidos | 11 de 13 (2 dependen del CI²DT²) |
| Costo mensual de infraestructura del piloto | USD 0 |

# 6. Lecciones aprendidas

| Lección | Aplicación futura |
|---|---|
| Una especificación con escenarios *Dado / Cuando / Entonces* hace verificable lo que genera la IA | Escribir el escenario y su prueba antes de delegar |
| Las pruebas de integración contra la base real detectaron errores que los *mocks* habrían ocultado (zona horaria, alcance, cascadas) | Mantener SQL Server real en CI |
| Recorrer el sistema por rol, con capturas, encontró 13 hallazgos que las pruebas no cubrían | Hacer recorridos por rol en cada incremento, no solo al final |
| Las cifras de la documentación generada con IA deben contrastarse con el sistema | Generar los anexos desde el esquema y el OpenAPI reales |
| La validación con usuarios reales debe planearse desde el inicio | Agendar la sesión con el aliado en el sprint 2 |

# 7. Pendientes para la entrega final

| Pendiente | Responsable |
|---|---|
| Firmas del Project Charter, el Playbook y el Informe de gobernanza | Equipo + CI²DT² + docente |
| Sesión de validación con usuarios y expertos (etapa B) y su informe | Equipo + CI²DT² |
| Grabar y publicar el video | Equipo |
| Diligenciar la autoevaluación y la coevaluación | Cada integrante |
