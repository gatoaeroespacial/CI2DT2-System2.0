---
titulo: Autoevaluación y Coevaluación del Equipo
subtitulo: Criterios, instrumento por integrante, consolidado y evidencias objetivas de aporte
version: 2.0
---
# 1. Instrucciones

1. Cada integrante diligencia **en privado** su autoevaluación (sección 3) y una coevaluación por cada compañero (sección 4).
2. Escala de 1 a 5: 1 = muy por debajo de lo esperado; 3 = cumple lo esperado; 5 = sobresaliente.
3. Toda calificación de 2 o menos, o de 5, debe justificarse con un hecho concreto.
4. El consolidado (sección 5) lo arma el líder del equipo o el docente con el promedio de las coevaluaciones recibidas.
5. Las evidencias objetivas de la sección 6 sirven de referencia, no reemplazan el juicio del equipo: el aporte en análisis, validación, documentación o coordinación no siempre se refleja en commits.

# 2. Criterios

| Código | Criterio | Qué se observa |
|---|---|---|
| C1 | Compromiso y cumplimiento | Entregó sus tareas del sprint a tiempo y con la calidad acordada (DoD) |
| C2 | Calidad técnica | Su código, pruebas o documentos pasaron la verificación sin retrabajo significativo |
| C3 | Verificación de artefactos de IA | Revisó críticamente lo generado por IA, detectó errores y lo registró en la bitácora |
| C4 | Colaboración y comunicación | Participó en las ceremonias, ayudó a otros, comunicó bloqueos a tiempo |
| C5 | Relación con el aliado | Aportó al entendimiento del CI²DT² y a la validación |
| C6 | Iniciativa y aprendizaje | Propuso mejoras, investigó soluciones, aprendió tecnologías nuevas |

# 3. Autoevaluación (una por integrante)

| Campo | Respuesta |
|---|---|
| Nombre | [Por completar] |
| Rol principal en el equipo | [Por completar] |
| C1 a C6 (1–5) | C1 ___ C2 ___ C3 ___ C4 ___ C5 ___ C6 ___ |
| Mis tres aportes más importantes (con evidencia: commit, documento, sesión) | 1. 2. 3. |
| Una decisión en la que me equivoqué y qué aprendí | |
| Qué haría distinto en el siguiente proyecto | |
| Uso que hice de la IA y cómo verifiqué sus resultados | |

# 4. Coevaluación (una por cada compañero evaluado)

| Evaluado | C1 | C2 | C3 | C4 | C5 | C6 | Promedio | Justificación (hechos concretos) |
|---|---|---|---|---|---|---|---|---|
| Juan Mauricio Arias Hernández | | | | | | | | |
| Juan Pablo Osorno Gil | | | | | | | | |

# 5. Consolidado del equipo

| Integrante | Rol | Autoevaluación (promedio) | Coevaluación recibida (promedio) | Diferencia | Observaciones del docente |
|---|---|---|---|---|---|
| Juan Mauricio Arias Hernández | | | | | |
| Juan Pablo Osorno Gil | | | | | |

Una diferencia mayor a 1 punto entre auto y coevaluación se conversa con el docente.

# 6. Evidencias objetivas de aporte

| Fuente | Dato | Cómo consultarlo |
|---|---|---|
| Commits por autor | `gatoaeroespacial` y `Juan Mauricio Arias Hernandez` (Juan Mauricio Arias Hernández): 34 · `jpOsorno` (Juan Pablo Osorno Gil): 22 · bot: 1 (todas las ramas, al 01/12/2026; los commits de hoy incluyen el trabajo hecho con el agente de IA) | `git shortlog -sn --all` |
| Registro de orquestación de IA | Tareas delegadas y verificadas por sprint | Carpeta 02, *Registro de orquestación IA* |
| Bitácora de verificación | Hallazgos detectados en artefactos de IA | Carpeta 03 |
| Validación por rol | Responsables de las sesiones y de las correcciones | Carpeta 04 |
| Pull requests y revisiones | Revisiones hechas a compañeros | GitHub del repositorio |

# 7. Reflexión del equipo

| Pregunta | Respuesta del equipo |
|---|---|
| ¿Qué funcionó bien en la forma de trabajar? | [Por completar. Sugerencias: especificación con escenarios verificables antes de delegar a la IA; pruebas de integración contra SQL Server real; recorridos por rol con capturas] |
| ¿Qué no funcionó? | [Por completar. Sugerencias: validación con usuarios reales tardía; dependencias de entorno (LocalDB, zona horaria) que hicieron fallar pruebas] |
| ¿Qué aprendimos sobre trabajar con agentes de IA? | [Por completar] |
| Compromiso para el siguiente proyecto | [Por completar] |
