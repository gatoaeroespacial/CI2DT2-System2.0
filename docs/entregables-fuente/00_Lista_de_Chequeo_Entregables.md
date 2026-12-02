---
titulo: Lista de Chequeo de Entregables
subtitulo: Verificación de la sección 10 de los Lineamientos Generales PI v4 — Equipo 12, Sistema de información del CI²DT²
version: 2.0
indice: no
---
# Datos de la entrega

| Campo | Valor |
|---|---|
| Proyecto | Sistema de gestión de proyectos del CI²DT² |
| Entidad aliada | CI²DT² — Universidad de Caldas |
| Equipo | Equipo 12: Juan Mauricio Arias Hernández y Juan Pablo Osorno Gil |
| Docente | Carlos Alberto Ruíz Villa |
| Sustentación | 2 de diciembre de 2026, 10:15 a. m. |
| MVP desplegado | https://ci-2-dt-2-system2-0.vercel.app (frontend) · https://ci2dt2prueba.runasp.net/health (API) |
| Código fuente | `CI2DT2_codigo_fuente.zip` en la carpeta del grupo y repositorio GitHub `gatoaeroespacial/CI2DT2-System2.0` |

Estados: **Cumple** · **Parcial** (implementado, con una brecha declarada) · **Pendiente** · **No aplica** (opcional no incluido en el alcance acordado).

# 1. Documentación

| Ítem de los lineamientos | Estado | Evidencia (carpeta / archivo) |
|---|---|---|
| Contrato de reto y Project Charter firmado con la empresa aliada | Parcial: firmas pendientes | 01 · `01_Project_Charter_y_Especificacion_Ejecutable` (sección 8, firmas) |
| Especificación ejecutable v1 y backlog priorizado | Cumple | 01 · Especificación (21 escenarios *Dado / Cuando / Entonces*), `02_Product_Backlog`, `03_Sprint_Backlog_y_DoD` |
| Documento de arquitectura con diagramas | Cumple | 02 · `01_Documento_de_Arquitectura` (componentes, flujo de datos, despliegue, estados, capas) |
| Playbook de orquestación de IA | Cumple | 02 · `02_Playbook_Orquestacion_IA` y `03_Registro_Orquestacion_IA` |
| Bitácora de verificación de artefactos generados por IA | Cumple | 03 · `01_Bitacora_Verificacion_Artefactos_IA` y `02_Evidencia_Pruebas_Automatizadas` |
| Informe de validación con la empresa aliada | Parcial: validación funcional por rol hecha; sesión con usuarios del CI²DT² pendiente | 04 · Protocolo, informe, decisión, evidencias y `Evidencias/Informe_funcionamiento_por_rol` |
| Documentación técnica del MVP (instalación, modelo de datos, API) | Cumple | 05 · Modelo y diccionario, guía de instalación y despliegue, documentación de la API, notas de mantenimiento y manuales de usuario por rol (`Manuales_de_Usuario`) |
| Informe de gobernanza ética y responsable de IA | Cumple | 06 · `01_Informe_Gobernanza_Etica_IA` |
| Business case y hoja de ruta de escalamiento | Cumple | 07 · Business case, factibilidad y riesgos, hoja de ruta |

# 2. Backend

| Ítem | Estado | Evidencia |
|---|---|---|
| Arquitectura limpia o hexagonal implementada | Cumple | `backend/src`: Domain, Application, Infrastructure y Api |
| Autenticación y autorización funcionales | Cumple | JWT + token de refresco HttpOnly; 17 políticas por rol; pruebas `AuthTests`, `PermisosTests` |
| CRUD de las entidades definidas en la especificación | Cumple | API con más de 100 operaciones (catálogo en 05 · Documentación de la API) |
| Componente de IA orquestado e integrado | Cumple | Asistente de consultas (RAG) y asistente de formulación con plantillas, conversación y cronograma base (Gemini) |
| Logging estructurado y manejo centralizado de errores | Cumple | Serilog en JSON; manejador central de excepciones; auditoría `LogActividades` |
| Pruebas automatizadas del backend | Cumple | 123 unitarias + 108 de integración contra SQL Server real, en CI |

# 3. Frontend

| Ítem | Estado | Evidencia |
|---|---|---|
| Interfaz con TypeScript, responsive | Cumple | Next.js 16 + React 19 + TypeScript; capturas por rol |
| Formularios con validación | Cumple | React Hook Form + Zod; montos con separador de miles; 41 pruebas Vitest |
| Visualizaciones de datos correspondientes al reto | Cumple | Tablero del centro, avance por hitos, diagrama del cronograma base, portal público |
| Pruebas E2E de los flujos críticos | Parcial | Ciclo de vida completo probado de punta a punta por API (`CicloVidaProyectoTests`) y recorrido manual documentado; falta automatizarlo en navegador |

# 4. Base de datos

| Ítem | Estado | Evidencia |
|---|---|---|
| Motor elegido configurado y justificado en el documento de arquitectura | Cumple | SQL Server; justificación en 02 · Arquitectura |
| Migraciones versionadas | Cumple | 4 migraciones de EF Core en `backend/src/Ci2dt2.Infrastructure/Persistence/Migrations` |
| Datos de prueba (seeders) | Cumple | `DatosSemilla.cs` y `backend/scripts/seed-pruebas.sql` |
| Índices para consultas frecuentes | Cumple | Más de 200 índices (05 · Diccionario de datos) |

# 5. Automatización (si aplica)

| Ítem | Estado | Evidencia |
|---|---|---|
| Flujos de n8n u otra herramienta documentados y versionados | Cumple | Motor de alertas de hitos y cola de correos en la API, disparados a diario por cron-job.org; documentados en 02 · Arquitectura y `docs/servicios-externos.md` |

# 6. Seguridad

| Ítem | Estado | Evidencia |
|---|---|---|
| HTTPS en el ambiente de despliegue de pruebas | Cumple | Vercel y MonsterASP con HTTPS; HSTS en la API |
| Validación de inputs y protección contra XSS, CSRF, SQL Injection | Cumple | FluentValidation y Zod; cookie `SameSite=Strict`; consultas parametrizadas; SonarCloud sin vulnerabilidades |
| Gestión segura de secretos (.env, no versionados) | Cumple | Secretos de GitHub y Vercel; `.env` en `.gitignore` |

# 7. DevOps

| Ítem | Estado | Evidencia |
|---|---|---|
| Dockerfile y Docker Compose funcionales | Cumple | `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`; workflow `Docker` los construye, levanta la pila e inicia sesión (`docs/docker.md`) |
| CI/CD básico configurado | Cumple | GitHub Actions `Backend`, `Frontend` y `Docker`; despliegue automático a MonsterASP y Vercel |
| Healthcheck endpoints | Cumple | `/health` con verificación de la base de datos |

# 8. Componentes opcionales (si aplica)

| Ítem | Estado | Evidencia |
|---|---|---|
| Aplicación móvil funcional | No aplica | Fuera del alcance acordado (web responsive) |
| Chatbot integrado | Cumple | Asistente de IA para Director y Administrador, y conversación del asistente de formulación |
| Gemelo digital o simulación | No aplica | Fuera del alcance acordado |
| Integración con IoT | No aplica | Fuera del alcance acordado |

# 9. Presentación final

| Ítem | Estado | Evidencia |
|---|---|---|
| Video demostración | Pendiente de grabar | Guion en 08 · `02_Guion_Video_Demostracion` |
| Presentación para la demo empresarial | Cumple | 08 · `01_Presentacion_Demo.pptx` |
| Demo en vivo funcional | Cumple | MVP desplegado (enlaces arriba) |
| Repositorio Git completo con README | Cumple | GitHub y `CI2DT2_codigo_fuente.zip` |
| MVP desplegado y accesible en ambiente de pruebas | Cumple | https://ci-2-dt-2-system2-0.vercel.app |
| Autoevaluación y coevaluación de equipo | Pendiente de diligenciar | 08 · `04_Autoevaluacion_y_Coevaluacion` |

# 10. Entregables por semana (sección 7 de los lineamientos)

| Semana | Entregables | Carpeta |
|---|---|---|
| 2 | Especificación ejecutable v1, Project Charter, repositorio Git, Product Backlog | 01 |
| 4 | Arquitectura inicial, Playbook de IA, modelo de datos preliminar, estructura backend y frontend | 02 y 05 |
| 6 | Autenticación y autorización, primer incremento, primeros registros de la bitácora | 03 |
| 8 | Integración backend–frontend, componente de IA verificable | 02 (registro) y 03 |
| 10 | Validación con el aliado, informe con métricas, backlog reajustado | 04 |
| 12 | MVP desplegado (Docker) y documentación técnica | 05 |
| 13 | Informe de gobernanza ética y responsable de IA | 06 |
| 14 | Business case y hoja de ruta | 07 |
| 16 | Demo, portafolio, repositorio completo, autoevaluación y coevaluación | 08 |
