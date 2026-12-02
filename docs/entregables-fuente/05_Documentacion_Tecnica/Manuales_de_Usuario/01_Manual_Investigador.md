---
titulo: Manual de Usuario — Investigador
subtitulo: Formular propuestas con el asistente de IA, enviarlas a revisión y registrar hitos y avances de los proyectos
version: 1.0
---
# 1. Qué puede hacer el Investigador

El Investigador formula propuestas de proyecto, las envía a revisión y, cuando el proyecto se aprueba, registra el avance de su trabajo. Ve solamente los proyectos en los que participa.

| Tarea | Dónde |
|---|---|
| Ver mis proyectos y su avance | Menú **Proyectos** |
| Formular una propuesta con ayuda de la IA | **Proyectos → Asistente de formulación** |
| Crear una propuesta directamente | **Proyectos → Nueva propuesta** |
| Completar equipo, financiación, convocatorias y documentos | Ficha del proyecto, pestañas |
| Enviar la propuesta a revisión | Ficha del proyecto, **Enviar a revisión** |
| Definir y completar hitos | Ficha del proyecto, pestaña **Cronograma** |
| Registrar avances con evidencias | Ficha del proyecto, pestaña **Avances** |
| Validar avances de mi equipo (si soy IP) | Menú **Avances por validar** |
| Consultar alertas de hitos y notificaciones | Menú **Mis alertas** y la campana |
| Consultar convocatorias | Menú **Convocatorias** |

# 2. Ingreso al sistema

1. Abra https://ci-2-dt-2-system2-0.vercel.app y pulse **Iniciar sesión**.
2. Escriba su correo institucional y su contraseña. El Administrador le asigna la contraseña inicial.
3. La primera vez, lea y acepte la **política de tratamiento de datos personales**.

| Situación | Qué hacer |
|---|---|
| Olvidé la contraseña | En el inicio de sesión pulse **¿Olvidaste tu contraseña?**: llega un enlace al correo para crear una nueva |
| Cuenta bloqueada | Tras 5 intentos fallidos la cuenta se bloquea 15 minutos; espere o recupere la contraseña |
| La sesión expiró | Vuelva a iniciar sesión; la sesión se renueva sola mientras usa el sistema |

La **campana** de la parte superior muestra las notificaciones: propuestas devueltas o aprobadas, avances validados o rechazados y alertas de hitos. También llegan por correo.

# 3. Formular una propuesta con el asistente de IA

El asistente de formulación construye la propuesta conversando con usted. Sigue la plantilla de la convocatoria, redacta las secciones, arma un cronograma base y, al final, crea la propuesta en el sistema. Todo se guarda: puede salir y retomar cuando quiera.

## 3.1 Iniciar una formulación

1. Entre a **Proyectos → Asistente de formulación** y pulse **Nueva formulación**.
2. Complete lo que tenga (nada es obligatorio): título tentativo, programa, convocatoria del catálogo y la **plantilla** del documento técnico.
3. Escriba la idea del proyecto en pocas líneas y pulse **Empezar a formular**.

![Asistente de formulación: formulaciones guardadas y plantillas](../../img/manual/asistente-lista.jpg)

**Plantillas.** Si la convocatoria exige un formato (por ejemplo "Anexo 2. Documento técnico"), cárguelo en la sección **Plantillas de documento técnico** (PDF o DOCX). La IA identifica sus secciones, subsecciones, campos y tablas, y la plantilla queda disponible para todos.

## 3.2 Trabajar en el espacio de formulación

El espacio tiene tres zonas:

| Zona | Para qué sirve |
|---|---|
| **Barra de secciones** (izquierda) | Estructura del documento con el avance. El punto de color indica el estado: gris vacía, azul redactada por la IA, verde editada por usted |
| **Documento** (centro) | La sección seleccionada, con la guía de la plantilla ("Qué debe contener") y su contenido |
| **Asistente** (derecha) | La conversación. El asistente responde, pregunta lo que falta y escribe directamente en el borrador |

![Espacio de formulación: secciones, documento y conversación](../../img/manual/asistente-espacio.jpg)

Formas de avanzar:

1. **Conversar.** Escriba en el chat, por ejemplo "Redacta el problema y los objetivos", o use los botones de sugerencia. Cuando el asistente redacta o agrega una sección, aparece una etiqueta ("Redactó: Objetivos") que lleva a ella.
2. **Redactar una sección.** Seleccione la sección y pulse **Redactar con IA**; puede agregar indicaciones (enfoque, extensión, datos).
3. **Editar a mano.** Pulse **Editar texto**. El formato es Markdown: `**negrita**`, listas con guion y tablas con `|`.
4. **Ajustar la estructura.** Agregue secciones con **＋ Agregar sección**, cambie el nombre con **Renombrar**, el orden con ↑ ↓ y quite las que no apliquen con **Quitar**.

> El asistente no inventa cifras, montos ni nombres de entidades: los deja como **[Por confirmar: …]** para que usted los complete. Revise siempre el texto antes de formalizar.

En **⚙ Datos, convocatoria y plantilla** puede cambiar el título, el programa y la convocatoria, cargar los **términos de referencia** (el asistente los usará al redactar) o aplicar otra plantilla sin perder lo escrito. En **🎯 Evaluar frente a la convocatoria** la IA compara el borrador con los términos de referencia y propone mejoras por sección.

## 3.3 Cronograma base

En **🗓 Cronograma base** pulse **Generar con IA**. El asistente propone fases, actividades e hitos por mes con el avance esperado de cada hito. Puede editarlo y **Descargar Excel**. Es un borrador para que el Director dimensione la propuesta; no es el cronograma oficial.

![Cronograma base: fases e hitos por mes](../../img/manual/asistente-cronograma.jpg)

## 3.4 Formalizar la propuesta

Cuando la propuesta esté suficientemente madura, pulse **Formalizar propuesta**:

1. La IA lee el borrador y prellena título, resumen, tipo de proyecto, fechas, presupuesto y fuentes de financiación.
2. Revise y complete los datos. Los montos se escriben con separador de miles automático.
3. Deje marcados **Adjuntar el documento técnico** y **Adjuntar el cronograma base**.
4. Pulse **Crear propuesta**. Se crea el proyecto en estado **En elaboración** y el sistema lo lleva a su ficha.

# 4. Completar la propuesta y enviarla a revisión

También puede crear la propuesta sin el asistente con **Proyectos → Nueva propuesta**. En ambos casos se completa en la ficha del proyecto:

| Pestaña | Qué registrar |
|---|---|
| **General** | Título, resumen, tipo, fechas, moneda y presupuesto (botón **Editar propuesta**) |
| **Equipo** | Integrantes y su rol. El buscador muestra el programa de cada persona: ✓ si pertenece al programa del proyecto, ⚠ si es de otro |
| **Financiación** | Fuentes: tipo, aliado, aporte en efectivo o especie, monto y estado; el sistema calcula el total en pesos |
| **Convocatorias** | Postulaciones a convocatorias del catálogo |
| **Documentos** | Archivos PDF, DOCX o XLSX con su tipo; cada uno queda con huella de integridad |

La **lista de verificación** de la ficha indica lo que falta. Cuando todo esté en ✓, pulse **Enviar a revisión**: la propuesta pasa al Coordinador del programa.

![Lista de verificación completa antes de enviar](../../../informe-roles/img/inv-06-checklist-completo.jpg)

Si el Coordinador o el Director la **devuelven**, recibirá una notificación con las observaciones. Corrija la propuesta (solo se puede editar en "En elaboración" o "Devuelto") y vuelva a enviarla.

# 5. Seguimiento del proyecto en ejecución

## 5.1 Avance del proyecto

El **avance general** del proyecto es la proporción de hitos completados del cronograma. Cada hito tiene su propio avance, que sale de los avances validados que se le registran.

![Avance general calculado con los hitos completados](../../img/manual/ficha-avance-general.jpg)

## 5.2 Hitos

En la pestaña **Cronograma** se definen los hitos con tipo, fecha límite, responsable y días de alerta. Si la propuesta se formalizó con el asistente, tras la aprobación aparece el botón **Crear hitos desde el cronograma base**.

- **Marcar en curso** indica que empezó el trabajo del hito.
- **Completar** solo aparece cuando el hito tiene un avance **al 100 % validado** por el Coordinador o el Director. El avance validado queda como evidencia.
- Cambiar la fecha de un hito exige escribir la justificación; queda en el historial.

![Hitos con su avance; completar exige un avance al 100 % validado](../../img/manual/hitos-avance.jpg)

## 5.3 Registrar avances

1. En la pestaña **Avances** pulse **Registrar avance**.
2. Escriba el título, elija el **hito del cronograma** y el **avance del hito** (0 a 100 %). No puede ser menor que el último validado de ese hito.
3. Describa lo logrado y adjunte hasta 5 evidencias (PDF, DOCX, XLSX, CSV, JPG o PNG, máximo 20 MB cada una).
4. Pulse **Guardar avance**. Queda **Pendiente** y se notifica al Coordinador.

![Formulario de avance: cada avance pertenece a un hito](../../img/manual/avance-formulario.jpg)

Si el avance es **rechazado**, corríjalo con las observaciones recibidas y queda pendiente otra vez. Un avance validado ya no se puede modificar.

## 5.4 Validar avances de mi equipo (Investigador principal)

Si usted es el investigador principal (IP), en **Avances por validar** aparecen los avances de los integrantes de su proyecto para una primera validación. El IP no puede validar sus propios avances: esos los valida el Coordinador o el Director.

## 5.5 Alertas

**Mis alertas** muestra los hitos próximos a vencer, que vencen hoy o vencidos. El sistema avisa con la anticipación definida en cada hito y una sola vez por día.

![Alertas de hitos en la bandeja del Investigador](../../../informe-roles/img/inv-02-notificaciones-alertas.jpg)

# 6. Preguntas frecuentes

| Pregunta | Respuesta |
|---|---|
| ¿Por qué no puedo enviar la propuesta? | Falta algún requisito de la lista de verificación (fechas, presupuesto o una fuente de financiación) |
| ¿Por qué no puedo editar la propuesta? | Solo se edita en "En elaboración" o "Devuelto"; en revisión queda bloqueada |
| ¿Por qué no aparece "Completar" en un hito? | El hito necesita un avance al 100 % validado por el Coordinador o el Director |
| El asistente de IA dice "no configurado" o "límite de solicitudes" | El servicio de IA no está disponible en ese momento; espere un minuto o continúe editando a mano |
| ¿Se pierde la conversación con el asistente? | No: la formulación, la conversación y el cronograma base quedan guardados |
