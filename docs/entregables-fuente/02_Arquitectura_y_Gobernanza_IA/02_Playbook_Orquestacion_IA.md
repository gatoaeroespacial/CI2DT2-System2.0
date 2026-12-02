---
titulo: Playbook de Orquestación de IA
subtitulo: Qué se delega a agentes, con qué herramienta y especificación, qué se verifica siempre y qué decide el equipo
version: 2.0
---
# 1. Propósito y alcance

Este playbook define cómo el equipo usa agentes de IA generativa durante todo el proyecto y cómo se integran componentes de IA dentro del producto. Se revisa en cada Sprint Planning y alimenta dos registros: el *Registro de orquestación de IA* (qué se delegó) y la *Bitácora de verificación* (qué se verificó, corrigió o descartó).

Aplica a dos ámbitos distintos:

| Ámbito | Herramientas | Datos que pueden usar |
|---|---|---|
| IA en el proceso de desarrollo | Agentes de codificación en el IDE y en la terminal (Claude Code; Antigravity), asistente de IA para borradores de documentación | Código del repositorio, especificaciones, datos sintéticos de la semilla |
| IA dentro del producto | Google Gemini (`gemini-3.5-flash`) vía API: asistente de consultas y agente de formulación | Solo la información autorizada para el rol del usuario; nunca secretos ni datos de auditoría |

# 2. Principios

1. **La especificación manda.** Toda tarea delegada parte de una historia con criterios de aceptación, del modelo de datos o de una regla del ciclo de vida. Si la especificación no está clara, primero se aclara y después se delega.
2. **Todo lo generado es borrador.** Ningún artefacto de un agente entra a `develop` o `main` sin revisión humana del diff y sin pasar las verificaciones automáticas.
3. **Datos sintéticos.** Los agentes trabajan con `backend/scripts/seed-pruebas.sql` (usuarios `@pruebas.ci2dt2.test`); los datos reales del CI²DT², los secretos (`APPSETTINGS_JSON`, `.env`) y los documentos privados nunca se pegan en una herramienta de IA.
4. **Las decisiones son humanas.** Arquitectura, alcance, permisos, priorización, interpretación de la validación y compromisos con el aliado no se delegan; la IA puede proponer alternativas.
5. **Ante la duda, no se delega.** Si no está claro si una tarea es delegable, se trata como no delegable hasta discutirlo en la retrospectiva.

# 3. Matriz de delegación

| Tarea | Herramienta o agente | Entrada (especificación o prompt) | Verificación humana obligatoria | Responsable |
|---|---|---|---|---|
| Endpoints, servicios y validadores del backend | Agente de codificación | HU con criterios, entidad del dominio, política de la matriz de permisos | Revisión del diff; `dotnet build -c Release`; `dotnet format`; pruebas de permisos y de la HU | Backend |
| Consultas Dapper (tablero, portal, listados) | Agente de codificación | Tablas del diccionario de datos, reglas de alcance y de zona horaria | Ejecución contra SQL Server real en pruebas de integración; SQL estático y parametrizado | Backend |
| Migraciones de EF Core | Agente de codificación | Cambio de modelo acordado | Revisión del script generado; `EsquemaTests` | Backend |
| Pantallas, formularios y validaciones del frontend | Agente de codificación | Contrato de la API (OpenAPI), flujo por rol, lineamientos responsive | `tsc --noEmit`, ESLint, Vitest y recorrido en navegador con cada rol | Frontend |
| Pruebas unitarias y de integración | Agente de codificación | Escenarios *Dado / Cuando / Entonces* de la especificación | Que cada prueba falle si se rompe la regla (sin *mocks* que oculten la lógica real); ejecución local y en CI | QA / equipo |
| Integración de Gemini en el producto | Agente de codificación + Google AI Studio | Contratos de `IAgenteFormulacionService` e `IGeneradorRespuestaAsistente`, esquema JSON esperado | Validación del JSON; 503 sin clave; respuesta como borrador editable; revisión de riesgos de inyección | Backend / IA |
| Corrección de hallazgos de análisis estático | Agente de codificación | Reporte de SonarCloud (regla, archivo y línea) | Que el comportamiento no cambie: pruebas completas y prueba manual de los flujos afectados | Equipo |
| Recorrido funcional por rol con capturas | Agente con navegador | Guion de procesos por rol | Las sesiones con credenciales las inicia un integrante; las conclusiones se revisan antes de publicar | QA / equipo |
| Borradores de documentación y entregables | Asistente de IA | Estructura real del repositorio, esquema exportado, OpenAPI y resultados de pruebas | Contrastar cada cifra, ruta y comando con el sistema real | Líder técnico |
| Decisiones de arquitectura y stack | **No delegable** | — | Decisión y justificación en el documento de arquitectura (ADR) | Todo el equipo |
| Priorización del backlog y alcance con el CI²DT² | **No delegable** | — | Acordado con los representantes del centro | Product Owner |
| Decisión de iterar, pivotar o continuar | **No delegable** | — | Basada en las métricas de validación | Todo el equipo |

# 4. Plantilla de prompt para delegar una tarea

Cada delegación sigue esta estructura, de modo que el resultado sea verificable:

```
Contexto: proyecto CI2DT2_SYSTEM, capa <Domain/Application/Infrastructure/Api/frontend>.
Historia: <HU-xx> — <texto> — Criterios: <CA-1…CA-n>.
Reglas que no se pueden romper: <estados permitidos, permisos, zona horaria, formato de errores 422>.
Datos: usar solo la semilla de pruebas; no inventar tablas ni endpoints.
Entregable: <archivos esperados> + pruebas que fallen si la regla se rompe.
Verificación: compilar, dotnet format, pruebas unitarias e integración, lint y tipos del frontend.
```

# 5. Qué se verifica siempre

| Tipo de artefacto | Verificaciones obligatorias |
|---|---|
| Código backend | Compilación Release sin errores; `dotnet format --verify-no-changes`; pruebas unitarias e integración contra SQL Server; revisión de autorización (rol y alcance); sin concatenación de SQL |
| Código frontend | `tsc --noEmit`; ESLint sin errores; Vitest; `next build`; recorrido en navegador por cada rol afectado |
| Pruebas | Que verifiquen la regla real (se comprobó que fallan al romperla) y no dependan de la hora del día |
| Componentes de IA del producto | JSON válido; degradación 503 sin clave; borrador editable; sin datos sensibles en el contexto; límite de longitud |
| Documentación | Cada comando, ruta, variable de entorno y cifra se comprobó contra el repositorio o el sistema desplegado |
| Seguridad | *Quality gate* de SonarCloud aprobado; ningún secreto en el diff |

# 6. Fronteras: lo que nunca se delega

- Arquitectura general y elección del stack y de los proveedores de despliegue.
- Diseño del modelo de datos y de la matriz de permisos.
- Alcance del MVP y priorización del backlog con el CI²DT².
- Interpretación de la validación con usuarios y decisión de iterar, pivotar o continuar.
- Compromisos de fechas, alcance o despliegue con la entidad aliada.
- Evaluación final de riesgos éticos, de privacidad y de seguridad antes de producción.
- Ingreso de contraseñas o credenciales reales en cualquier herramienta: las sesiones las inicia siempre una persona.

# 7. Protección de datos de la entidad aliada

- Los secretos viven solo en GitHub Environments (`APPSETTINGS_JSON`) y en variables de Vercel; el `.env` local está ignorado por Git.
- Para desarrollo, pruebas y demostraciones se usan exclusivamente los datos ficticios de la semilla.
- Mientras se use el plan gratuito de Google AI Studio (en el que Google puede usar los envíos para mejorar sus productos), está prohibido ingresar información confidencial o datos personales reales en el asistente o en el agente de formulación.
- Cualquier excepción requiere autorización expresa y escrita del CI²DT² y se registra en la bitácora.

# 8. Gestión de incidentes de orquestación

| Situación | Respuesta |
|---|---|
| Un artefacto generado introduce una vulnerabilidad (SQL inseguro, permiso omitido, dato privado en el portal) | Se descarta o revierte, se corrige manualmente, se agrega la prueba que lo detecta y se ajusta la plantilla de prompt |
| Un agente falla repetidamente en una regla compleja | Se suspende la delegación de ese punto y se implementa manualmente |
| Un servicio de IA del producto cambia o se retira | Se cambia la configuración (`Gemini:Modelo`), se verifica en el ambiente de pruebas y se registra |
| Las pruebas fallan por el entorno y no por el código | Se documenta la causa (p. ej. LocalDB o zona horaria) y se corrige la prueba o el entorno, nunca se desactiva la prueba |

Ejemplos reales de esta tabla están en el *Registro de orquestación* y en la *Bitácora de verificación*.

# 9. Aprobación

| Rol | Nombre | Firma | Fecha |
|---|---|---|---|
| Integrante del equipo | Juan Mauricio Arias Hernández | | |
| Integrante del equipo | Juan Pablo Osorno Gil | | |
| Docente orientador | Carlos Alberto Ruíz Villa | | |
