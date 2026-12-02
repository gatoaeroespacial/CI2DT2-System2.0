---
titulo: Evidencias de las Sesiones de Validación
subtitulo: Índice de evidencias, capturas clave y plantillas de acta, consentimiento, encuesta y observación
version: 2.0
---
# 1. Índice de evidencias

| Evidencia | Tipo | Ubicación | Etapa |
|---|---|---|---|
| Informe de funcionamiento por rol (54 páginas, 87 capturas) | Capturas y descripción de 44 procesos | `04_Validacion/Evidencias/Informe_funcionamiento_por_rol.docx` | A |
| Capturas originales del recorrido | Imágenes JPG | `docs/informe-roles/img/` | A |
| Recorrido del ciclo de vida completo (CI2DT2-2026-009) | Descripción paso a paso | `docs/ciclo-vida-proyecto.md` | A2 |
| Registro de correos de Brevo | Capturas del registro de eventos | Informe por rol, secciones 1.1, 3.1, 4.8, 5.8 y 8 | A |
| Ejecuciones de cron-job.org | Captura del historial de ejecuciones | Informe por rol, sección 1.2 | A |
| Resultados de pruebas automáticas | Resumen de TRX y Vitest | `docs/entregables-fuente/_datos/resultado-pruebas-2026-11-30.txt` | A |
| Acta de la sesión con expertos | Plantilla (sección 3) | [Por completar tras la sesión] | B |
| Consentimientos firmados | Plantilla (sección 4) | [Por completar tras la sesión] | B |
| Encuestas SUS diligenciadas | Plantilla (sección 5) | [Por completar tras la sesión] | B |
| Hojas de observación | Plantilla (sección 6) | [Por completar tras la sesión] | B |

# 2. Capturas clave de la etapa A

![Correos transaccionales registrados en Brevo durante las pruebas](../../informe-roles/img/sistema-01-brevo-correos.jpg)

![Ejecución automática diaria del motor de alertas en cron-job.org](../../informe-roles/img/sistema-02-cron-ejecucion-automatica.jpg)

![Correo real de restablecimiento: enviado, entregado, abierto y con clic](../../informe-roles/img/sistema-03-brevo-apertura-clic.jpg)

![Aprobación rechazada sin el acto administrativo (regla del flujo)](../../informe-roles/img/director-08-aprobacion-sin-acto.jpg)

![Avisos del motor de alertas en la bandeja del Investigador](../../informe-roles/img/inv-02-notificaciones-alertas.jpg)

![Portal público: un proyecto no publicable responde 404](../../informe-roles/img/portal-06-propuesta-404.jpg)

---

# 3. Plantilla: acta de la sesión de validación

| Campo | Contenido |
|---|---|
| Fecha y hora | |
| Lugar o enlace | |
| Moderador | |
| Observador | |
| Participantes (nombre, cargo, rol en la prueba) | |
| Ambiente y versión probada (commit) | |
| Tareas aplicadas | T1 a T13 del protocolo (marcar las aplicadas) |
| Resultados principales | |
| Hallazgos priorizados | |
| Decisión acordada (iterar, pivotar o continuar) | |
| Compromisos y responsables | |
| Firmas | |

# 4. Plantilla: consentimiento informado

Yo, ______________________________, identificado(a) con ______________, acepto participar voluntariamente en la sesión de validación del sistema de información del CI²DT², desarrollado en el curso Proyecto Integrador II de la Universidad de Caldas.

Entiendo que:

1. El objetivo es evaluar el sistema, no a las personas que participan.
2. Usaré únicamente cuentas y datos ficticios; no ingresaré información real ni confidencial.
3. Mi participación es voluntaria y puedo retirarme en cualquier momento sin consecuencias.
4. Mis respuestas se reportarán de forma agregada y sin identificarme, conforme a la Ley 1581 de 2012.
5. [ ] Autorizo  [ ] No autorizo la grabación de la pantalla durante la sesión; la grabación se eliminará al terminar el curso.

Firma: ______________________  Fecha: ______________

# 5. Plantilla: cuestionario SUS

Marque de 1 (totalmente en desacuerdo) a 5 (totalmente de acuerdo).

| N.º | Afirmación | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 1 | Creo que me gustaría usar este sistema con frecuencia | | | | | |
| 2 | Encontré el sistema innecesariamente complejo | | | | | |
| 3 | Pensé que el sistema era fácil de usar | | | | | |
| 4 | Creo que necesitaría ayuda de una persona técnica para usarlo | | | | | |
| 5 | Las funciones del sistema están bien integradas | | | | | |
| 6 | Pensé que había demasiada inconsistencia en el sistema | | | | | |
| 7 | Imagino que la mayoría aprendería a usarlo muy rápido | | | | | |
| 8 | Encontré el sistema muy difícil de usar | | | | | |
| 9 | Me sentí muy seguro(a) usando el sistema | | | | | |
| 10 | Necesité aprender muchas cosas antes de poder usarlo | | | | | |

Preguntas adicionales (1 a 5): utilidad frente al proceso actual ___; confianza en la trazabilidad ___; confianza en el borrador del agente de IA ___.

# 6. Plantilla: hoja de observación por tarea

| Participante | Rol | Tarea | Inicio | Fin | ¿Completó sin ayuda? | Errores | Comentarios en voz alta |
|---|---|---|---|---|---|---|---|
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |
