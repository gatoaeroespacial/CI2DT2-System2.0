---
titulo: Protocolo de Prueba con Usuarios y Expertos
subtitulo: Diseño de la sesión de validación del MVP con roles reales del CI²DT²
version: 2.0
---
# 1. Objetivo

Comprobar, con personas que ejercen los roles reales del CI²DT², que el MVP permite completar los procesos críticos del ciclo de vida de un proyecto sin ayuda del equipo, medir su eficacia, eficiencia y satisfacción, y recoger los ajustes necesarios para decidir si se itera, se pivota o se continúa.

**Preguntas de validación:**

1. ¿Pueden los usuarios completar sin ayuda las tareas críticas de su rol?
2. ¿El flujo institucional del sistema coincide con el procedimiento real del centro?
3. ¿La trazabilidad (revisiones, auditoría, documentos) es suficiente para la Dirección?
4. ¿Los componentes de IA aportan valor sin poner en riesgo la información?

# 2. Participantes

| Perfil | Rol en el sistema | Cantidad objetivo | Criterio de inclusión |
|---|---|---|---|
| Director o delegado de la Dirección del CI²DT² | Director | 1 | Aprueba o avala proyectos en el centro |
| Coordinadores de programa | Coordinador | 2 | Coordinan un programa vigente |
| Investigadores con proyectos activos | Investigador | 2 o 3 | Han formulado o ejecutado al menos un proyecto |
| Personal administrativo | Administrador | 1 | Gestiona información o usuarios del centro |
| Experto externo en gestión de proyectos (opcional) | Visitante y revisión general | 1 | Experiencia en gestión de I+D+i |

Total esperado: entre 6 y 8 personas, suficientes para detectar la mayoría de problemas de usabilidad en una prueba cualitativa.

# 3. Ambiente y preparación

- **Ambiente:** frontend `https://ci-2-dt-2-system2-0.vercel.app` y API `https://ci2dt2prueba.runasp.net`, con la semilla de pruebas recién cargada.
- **Cuentas:** usuarios de la semilla (`@pruebas.ci2dt2.test`, contraseña entregada en la sesión); ningún participante usa datos reales.
- **Material:** un PDF de prueba para el acto administrativo y otro para el plan de trabajo; formulario de consentimiento; encuesta SUS; hoja de observación.
- **Equipo:** un moderador (lee las tareas y no ayuda), un observador (toma tiempos y notas) y, si se graba, un responsable de la grabación.
- **Antes de empezar:** verificar `/health` de la API, que el cron y el correo estén activos y que cada cuenta inicie sesión.

# 4. Procedimiento (75 minutos por sesión)

| Momento | Duración | Actividad |
|---|---|---|
| Bienvenida y consentimiento | 5 min | Explicar el objetivo, firmar el consentimiento (grabación opcional) |
| Contexto | 5 min | Presentar el MVP sin enseñar a usarlo |
| Tareas por rol | 45 min | El participante resuelve las tareas en voz alta; el moderador no ayuda salvo bloqueo de más de 3 minutos |
| Encuesta SUS | 5 min | Cuestionario de 10 ítems |
| Entrevista | 15 min | Preguntas abiertas sobre utilidad, confianza, IA y procedimiento |

# 5. Tareas por rol

| ID | Rol | Tarea | Criterio de éxito | Tiempo objetivo |
|---|---|---|---|---|
| T1 | Investigador | Crear una propuesta, registrar una fuente de financiación y enviarla a revisión | Queda "En revisión, etapa Coordinador" | 8 min |
| T2 | Investigador | Corregir una propuesta devuelta (CI2DT2-2026-006) y reenviarla | Vuelve a revisión | 4 min |
| T3 | Investigador | Registrar un avance con evidencia y completar un hito | Avance Pendiente e hito Completado | 5 min |
| T4 | Coordinador | Revisar una propuesta desde la notificación y devolverla con observaciones | Queda Devuelto con las observaciones | 4 min |
| T5 | Coordinador | Validar un avance pendiente de su programa | El porcentaje del proyecto se actualiza | 3 min |
| T6 | Coordinador | Reprogramar un hito vencido con justificación | Hito con nueva fecha e historial | 3 min |
| T7 | Director | Avalar una propuesta en etapa Director | Queda Presentado | 2 min |
| T8 | Director | Aprobar un proyecto adjuntando el acto e iniciar su ejecución | Queda En ejecución con cronograma | 6 min |
| T9 | Director | Interpretar el tablero: ¿cuántos proyectos hay en ejecución y qué hitos vencen? | Respuesta correcta | 3 min |
| T10 | Director | Finalizar un proyecto con hitos cerrados | Queda Finalizado y aparece en el portal | 3 min |
| T11 | Administrador | Crear un usuario con su rol y desactivar otro | Usuario creado; el desactivado no entra | 4 min |
| T12 | Investigador | Usar el agente de formulación con un TDR de ejemplo y revisar el borrador | Borrador generado y editado | 8 min |
| T13 | Visitante | Encontrar en el portal los proyectos de un programa y una convocatoria abierta | Los encuentra sin sesión | 3 min |

# 6. Métricas

| Dimensión | Métrica | Cómo se mide | Meta |
|---|---|---|---|
| Eficacia | Tasa de éxito por tarea | Tareas completadas sin ayuda / intentadas | ≥ 90 % en tareas críticas (T1, T4, T7, T8, T10) |
| Eficiencia | Tiempo por tarea | Cronómetro del observador | ≤ tiempo objetivo en el 80 % de los intentos |
| Errores | Errores por tarea | Acciones equivocadas o callejones sin salida | ≤ 1 en promedio |
| Satisfacción | System Usability Scale (SUS) | Cuestionario estándar de 10 ítems, puntaje 0–100 | ≥ 70 (aceptable) |
| Valor percibido | Utilidad frente al proceso actual | Escala de 1 a 5 en la entrevista | ≥ 4 |
| Confianza | Confianza en la trazabilidad y en la IA | Escala de 1 a 5 | ≥ 4 en trazabilidad; registrar comentarios sobre IA |
| Uso del sistema | Eventos durante la sesión | Notificaciones, correos (Brevo) y auditoría generados | Registrar |

**Cálculo del SUS:** para los ítems impares se resta 1 a la respuesta; para los pares, se resta la respuesta de 5; se suman los diez valores y se multiplica por 2,5.

# 7. Instrumentos

- Consentimiento informado, acta de sesión, cuestionario SUS y hoja de observación: plantillas en *Evidencias de las sesiones* (carpeta 04).
- Preguntas de la entrevista:
  1. ¿Qué parte del proceso actual del centro reemplazaría este sistema y qué no?
  2. ¿Hay algún paso del flujo que no coincida con lo que hacen hoy?
  3. ¿Qué información necesita la Dirección que el tablero no muestra?
  4. ¿Confiaría en el borrador del agente de formulación? ¿Qué revisaría siempre?
  5. ¿Qué tres cambios haría antes de usarlo con proyectos reales?

# 8. Criterios de decisión

| Resultado | Decisión |
|---|---|
| Éxito ≥ 90 % en tareas críticas, SUS ≥ 70 y sin hallazgos bloqueantes | **Continuar:** pasar al piloto con proyectos reales (Horizonte 1) |
| Éxito entre 70 % y 90 % o SUS entre 50 y 70, con hallazgos corregibles | **Iterar:** corregir los hallazgos priorizados y repetir las tareas afectadas |
| Éxito menor al 70 %, SUS menor a 50 o desajuste del flujo con el procedimiento real | **Pivotar:** revisar el alcance y el flujo con la Dirección |

# 9. Consideraciones éticas

- Participación voluntaria, con derecho a retirarse en cualquier momento.
- Solo datos ficticios; no se registran datos personales de los participantes más allá de su nombre y rol en el acta.
- La grabación de pantalla es opcional y se elimina al terminar el curso.
- Los resultados se reportan agregados por rol, sin identificar a las personas.
