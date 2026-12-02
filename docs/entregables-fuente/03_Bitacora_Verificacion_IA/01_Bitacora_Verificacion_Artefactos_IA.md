---
titulo: Bitácora de Verificación de Artefactos Generados por IA
subtitulo: Qué se generó con IA en cada incremento, qué se verificó y qué se corrigió o descartó
version: 2.0
---
# 1. Método de verificación

Cada artefacto generado por un agente de IA (código, pruebas, consultas, migraciones, documentación o conclusiones de un recorrido) se trató como **borrador** hasta superar tres filtros:

1. **Verificación automática:** compilación Release, `dotnet format`, pruebas unitarias e integración contra SQL Server real, ESLint, `tsc`, Vitest y SonarCloud.
2. **Revisión humana del diff:** reglas de negocio, autorización por rol y por recurso, consultas SQL, manejo de datos personales.
3. **Prueba funcional:** recorrido en navegador con el rol afectado, en el ambiente local o en el desplegado.

Un artefacto se **corrige** cuando falla un filtro y se ajusta, y se **descarta** cuando su enfoque se reemplaza por otro.

# 2. Registro por incremento funcional

| Incremento | Referencia | Qué se generó con IA | Qué se verificó | Qué se corrigió o descartó |
|---|---|---|---|---|
| 1 · Base y acceso seguro (Sprint 1) | `abea7d8` | Estructura de cuatro capas, entidades del ER v3, `AuthService`, control de intentos, matriz de permisos, pantallas de login | `AuthTests` (11), `UsuariosTests` (17), `PermisosTests` (17), `MatrizPermisosTests` (18); revisión del hash de contraseñas y de la cookie | **Descartado:** guardar el refresh token en `localStorage`; se reemplazó por cookie HttpOnly detrás del proxy de Next.js |
| 2 · Organización, propuestas y auditoría (Sprint 2) | `50ff985` | `ProgramasService`, `ProyectosService`, consultas con alcance, documentos con SHA-256, auditoría | `ProgramasAliadosTests`, `ProyectosTests`, `DocumentosAuditoriaTests`, `EsquemaTests` (70 tablas, sin cascada) | **Corregido:** conteos esperados del esquema y configuración de compilación de pruebas en CI (`64d613b`, `19a2d87`) |
| 3 · Asistente IA (Release 3) | `f366f7d` … `2e908c7` | Recuperador de conocimiento por rol y generador de respuestas con Gemini | `AsistenteRagTests` (12); pruebas manuales por rol | **Corregido:** errores del pipeline en dos intentos (`1c14865`, `2e908c7`) |
| 4 · Agente de formulación (Release 3) | `f526567` | Lectura de TDR, ideas, redacción por secciones, exportación .docx, estado del lienzo | `DocumentParserTests` (9), `formulacion-store.test.ts`, prueba manual | **Corregido:** interpretación de Markdown de los agentes (`62189fd`) |
| 5 · Flujo institucional y seguimiento (Sprints 3 y 4) | `b7df897` | Flujo de revisión, aprobación y ejecución; hitos, avances, alertas, notificaciones, tablero y portal | 121 unitarias y 100 de integración en ese momento; prueba manual por rol | **Corregido:** modelo de Gemini por defecto (`c30be51`): `gemini-2.5-flash` respondía 404 para cuentas nuevas |
| 6 · Validación interna por rol | `dfce778` | Recorrido funcional completo con capturas y redacción del informe por rol | Revisión de cada conclusión contra el código antes de publicarla | **Corregido en el informe:** la IA afirmó que la aprobación del Coordinador notificaba al IP; al leer el código se comprobó que solo notifica al Director y se corrigió el texto |
| 7 · Corrección de los 9 hallazgos | `dfce778` | Cambios en el asistente, avances, fechas, flujo, agente, 404 e historial de hitos | `HallazgosTests` (3 nuevas); 224 pruebas; recorrido en navegador | Ver tabla de la sección 3 |
| 8 · Zona horaria en SQL y pruebas | `5cf8a89` | Consultas de vigencia en hora de Colombia; pruebas alineadas | Ejecución a las 22:46 de Colombia (cuando UTC ya es el día siguiente), en verde | **Corregido:** el CI falló de noche porque las pruebas calculaban "hoy" en UTC y el sistema en hora de Colombia |
| 9 · Análisis estático | `8a581fb` | SQL estático parametrizado, regex con tiempo límite, TLS forzado, acción fijada por SHA, correcciones de bugs | *Quality gate* aprobado (0 vulnerabilidades, 0 bugs); 224 pruebas; verificación de las 8 columnas de orden y del alcance por rol en la API local | **Descartado:** suprimir avisos con `// NOSONAR`; se prefirió reescribir las consultas como SQL estático. **Descartado:** `AsSplitQuery()` en la capa Application (no disponible sin la dependencia relacional); se reemplazó por consultas separadas |
| 10 · Cierre del ciclo de vida | `029c227` | Transición a Finalizado con reglas, panel en la ficha y prueba de extremo a extremo | `CicloVidaProyectoTests`; recorrido completo en interfaz con CI2DT2-2026-009 por tres roles | **Corregido:** la lista de verificación no se refrescaba al registrar fuentes o documentos (bug detectado en el recorrido) |
| 11 · Evaluación frente a convocatorias | `2feb075` | Evaluación del borrador frente a requisitos de convocatorias | `ProyectosAsistenteEvaluacionTests` (2), `GeminiAgenteFormulacionTests` (2), CI | Ajuste visual del botón (`9d1b0cb`) |
| 12 · Entregables documentales | 30/11/2026 | Borradores de los entregables a partir de datos reales | Cada cifra contrastada: esquema exportado (70 tablas, 770 columnas), OpenAPI (86 rutas, 109 operaciones), resultados TRX (229 pruebas de backend) y Vitest (37) | **Corregido:** referencias a clases de prueba que no coincidían con el nombre del archivo (`AsistenteRagTests`); el antiguo `modelo_datos.md` decía 35 tablas y el esquema real tiene 70 |

# 3. Hallazgos del recorrido por rol y su corrección

Los nueve hallazgos se detectaron al verificar en el navegador el sistema construido con IA. Ninguno lo habían detectado las pruebas automáticas, lo que confirma el valor de la verificación funcional humana.

| N.º | Hallazgo | Causa encontrada | Corrección verificada |
|---|---|---|---|
| 1 | El asistente IA cortaba las respuestas y contaba mal los integrantes | Solo se leía la primera parte del texto de Gemini; el contexto tenía fragmentos sueltos | Unión de todas las partes; límite de 4.096 tokens con aviso; resumen exacto de integrantes por programa |
| 2 | El IP podía validar su propio avance | La bandeja no excluía al autor | El avance del IP pasa directo al Coordinador; prueba `HU20_el_IP_no_valida_su_propio_avance…` |
| 3 | La etiqueta "Validado" era ambigua | No se distinguía la validación del IP de la final | Etiqueta "Validado por el IP" y botón de validar solo para quien tiene pendiente el avance |
| 4 | Fechas en UTC (hito completado "mañana") | `DateOnly.FromDateTime(UtcNow)` en varios servicios | Helper `FechaLocal` y consultas en hora de Colombia |
| 5 | No se podía suspender ni reanudar un proyecto | Transición no implementada | Acciones del Director con justificación; prueba `El_Director_suspende_y_reanuda…` |
| 6 | Mensaje "no puede editarse" engañoso | El bloqueo aplica solo al IP | Mensaje "el IP no puede editarla" |
| 7 | El agente pegaba palabras y escribía secciones muy largas | Cada fragmento del streaming se recortaba con `Trim()`; eventos partidos se perdían | Sin recorte, búfer de eventos en el navegador y límites de extensión por sección |
| 8 | Página 404 en inglés | Página por defecto de Next.js | Página 404 en español en el sitio y en el portal |
| 9 | Sin historial de reprogramaciones de hitos | Solo quedaba en la notificación | Historial con fechas, responsable y justificación en el cronograma; prueba `HU17_el_cronograma_muestra_el_historial…` |

# 4. Hallazgos de SonarCloud y resolución

| Tipo | Regla | Cantidad | Resolución |
|---|---|---|---|
| Vulnerabilidad | S2077 · SQL formado con texto | 7 | Consultas estáticas con parámetros (`IN @lista`, banderas de alcance, orden con `CASE`) |
| Vulnerabilidad | S6444 · Regex sin tiempo límite | 9 | Tiempo límite de 1 segundo |
| Vulnerabilidad | S5332 · SMTP sin TLS forzado | 1 | TLS siempre activo; se eliminó la opción `UsarSsl` |
| Vulnerabilidad | S7637 · Acción sin SHA fijo | 1 | `simply-web-deploy` fijada a un commit |
| Vulnerabilidad | S6505 · Scripts de instalación en CI | 1 | `npm ci --ignore-scripts` |
| Bug | S8733, S3887, S9383, S6959, S2871, S1082 | 9 | Consultas separadas, diccionario de solo lectura, promesas con `void`, `reduce` con valor inicial, `sort` con comparador, teclado en el autocompletado |

Resultado: *quality gate* aprobado, 0 vulnerabilidades y 0 bugs. Quedan 252 *code smells* de mantenibilidad (complejidad cognitiva y literales duplicados) registrados en el backlog (BR-07).

# 5. Nuevas entradas

| Fecha | Incremento | Qué se generó con IA | Qué se verificó | Qué se corrigió o descartó | Responsable |
|---|---|---|---|---|---|
| [Fecha] | [Incremento] | [Artefacto] | [Pruebas y revisión] | [Corrección o descarte] | [Integrante] |
