---
titulo: Manual de Usuario — Director del CI²DT²
subtitulo: Avalar y aprobar proyectos, dirigir su ejecución y cierre, y consultar el estado del centro
version: 1.0
---
# 1. Qué puede hacer el Director

El Director toma las decisiones institucionales del ciclo de vida: otorga el aval, registra la aprobación con el acto administrativo, inicia, suspende, reanuda y finaliza la ejecución. Además ve todos los proyectos del centro, el tablero de indicadores y el asistente de IA.

| Tarea | Dónde |
|---|---|
| Indicadores del centro | Menú **Tablero del centro** |
| Consultas en lenguaje natural | Menú **Asistente IA** |
| Todos los proyectos | Menú **Proyectos** |
| Aval, aprobación, inicio, suspensión y cierre | Ficha del proyecto, panel de acciones |
| Validar avances | Menú **Avances por validar** |
| Programas, coordinadores, aliados y convocatorias | Menús **Programas**, **Aliados** y **Convocatorias** |
| Hitos próximos y vencidos | Menú **Mis alertas** |

# 2. Ingreso al sistema

Ingrese en https://ci-2-dt-2-system2-0.vercel.app con su correo y contraseña. La primera vez acepte la política de tratamiento de datos. Si olvida la contraseña use **¿Olvidaste tu contraseña?**; tras 5 intentos fallidos la cuenta se bloquea 15 minutos. La **campana** avisa de las propuestas que llegan a su etapa y de los avances por validar.

# 3. Tablero del centro

El tablero muestra los proyectos por estado y programa, el presupuesto, los hitos próximos y vencidos y los avances pendientes. Se puede filtrar por año.

![Tablero del centro](../../../informe-roles/img/director-01-tablero.jpg)

# 4. Ciclo de vida: las decisiones del Director

| Paso | Estado anterior | Acción en la ficha | Requisito | Estado nuevo |
|---|---|---|---|---|
| 1. Aval | En revisión, etapa Director | **Otorgar aval (Presentado)** | Haber revisado la propuesta | Presentado |
| 2. Resultado | Presentado | **Registrar aprobación** o **No aprobado** | Para aprobar: el "Acto administrativo de aprobación" en PDF cargado en Documentos | Aprobado (se crea el cronograma) o No aprobado |
| 3. Inicio | Aprobado | **Iniciar ejecución** con la fecha de inicio real | "Plan de trabajo" en Documentos; los retos empresariales, además, 3 hitos Sprint y 1 MVP | En ejecución |
| 4. Suspender / reanudar | En ejecución / Suspendido | **Suspender** o **Reanudar** | Motivo de al menos 20 caracteres | Suspendido / En ejecución |
| 5. Finalizar | En ejecución | **Finalizar proyecto** | Todos los hitos completados, sin avances pendientes y observaciones de cierre | Finalizado |

También puede **Devolver al IP** una propuesta en su etapa, con observaciones.

## 4.1 Otorgar el aval

1. Abra la propuesta (llega con la notificación cuando el Coordinador la aprueba).
2. Revise la información, el documento técnico y el **cronograma base**, si la propuesta se formuló con el asistente. El cronograma base muestra en Excel las fases, los hitos y el avance esperado, para dimensionar el proyecto.
3. Pulse **Otorgar aval (Presentado)**.

![Aval otorgado por el Director](../../../informe-roles/img/director-07-aval-otorgado.jpg)

## 4.2 Registrar la aprobación

1. En **Documentos** cargue el acto administrativo con el tipo "Acto administrativo de aprobación". El sistema guarda su huella SHA-256.
2. En el panel **Resultado de la postulación** revise el presupuesto solicitado. Si el aprobado es distinto, escríbalo: el campo pone los separadores de miles y muestra el valor en pesos (COP) antes de confirmar.
3. Pulse **Registrar aprobación**. Si falta el acto administrativo, el sistema no lo permite.

![Sin acto administrativo la aprobación se rechaza](../../../informe-roles/img/director-08-aprobacion-sin-acto.jpg)

Al aprobar se crea el cronograma oficial. Si la propuesta tiene cronograma base, en la pestaña **Cronograma** aparece **Crear hitos desde el cronograma base**: crea los hitos con fechas contadas desde el inicio del proyecto.

## 4.3 Finalizar

El cierre exige que todos los hitos estén completados y que no queden avances pendientes. Si falta algo, el sistema indica qué. Escriba las observaciones de cierre y pulse **Finalizar proyecto**; el proyecto queda publicado como Finalizado en el portal.

# 5. Validar avances

En **Avances por validar** aparecen los avances pendientes de todos los proyectos. **Validar** o **Rechazar** (con observaciones). El avance de cada hito sale de los avances validados, y un hito se completa cuando tiene un avance al 100 % validado.

![Avance validado por el Director](../../../informe-roles/img/director-13-avance-validado.jpg)

# 6. Asistente IA y asistente de formulación

- **Asistente IA** responde preguntas sobre programas, proyectos, convocatorias y aliados con la información del centro. No revela datos personales.
- **Asistente de formulación** (en Proyectos) está disponible también para el Director; funciona como se describe en el *Manual del Investigador*.
- El Director puede **crear y formalizar propuestas en cualquier programa** sin estar vinculado a él: queda como investigador principal. Si designa a otra persona como investigador principal, esta debe estar adscrita al programa.

![Asistente IA del Director](../../../informe-roles/img/director-20-asistente-ia.jpg)

# 7. Programas, aliados y convocatorias

En **Programas** el Director crea y edita programas, define sus objetivos y asigna o cambia al Coordinador. El buscador de usuarios muestra el programa de cada persona (✓ del mismo programa, ⚠ de otro). En **Aliados** y **Convocatorias** registra las entidades y las convocatorias del catálogo.

# 8. Preguntas frecuentes

| Pregunta | Respuesta |
|---|---|
| No aparece "Registrar aprobación" | La propuesta debe estar en "Presentado" (después del aval) |
| No me deja iniciar la ejecución | Falta el "Plan de trabajo" en Documentos o, en retos empresariales, los hitos Sprint y MVP |
| No me deja finalizar | Hay hitos sin completar o avances pendientes de validar |
| El avance del proyecto no sube al validar un avance | El avance del proyecto se calcula con los hitos completados; el hito se completa con un avance al 100 % validado |
