# Informe de funcionamiento por rol — CI²DT²

**Ambiente evaluado:** producción de pruebas
- Frontend: Vercel, `https://ci-2-dt-2-system2-0.vercel.app`
- API: MonsterASP, `https://ci2dt2prueba.runasp.net`
- Base de datos: SQL Server de MonsterASP con la semilla de demostración.

**Fecha:** noviembre de 2026. Las pruebas se hicieron en varias sesiones; cada captura muestra la fecha del sistema.

**Método:** cada proceso se ejecutó desde el navegador con un usuario del rol correspondiente. Las capturas se tomaron en el momento de la acción. Los datos son los de la semilla de pruebas (`backend/scripts/seed-pruebas.sql`); los correos de esos usuarios son ficticios (`@pruebas.ci2dt2.test`).

> Limitación del navegador: en un mismo navegador solo puede haber una sesión activa por sitio, porque la cookie de sesión es compartida entre pestañas. Por eso los roles se evaluaron uno tras otro y no en simultáneo. Para tener varios roles a la vez se usan ventanas de incógnito o perfiles distintos.

---

## 1. Servicios del sistema (evidencia transversal)

### 1.1 Envío de correos (HU-23) — Brevo
Cada evento que genera una notificación (aval, aprobación, validación de avances, alertas de hitos, restablecimiento de contraseña) se registra en la bandeja de la plataforma y se envía por correo con Brevo. El registro de Brevo muestra **27 correos** de la semana, entre ellos los que se dispararon con las acciones de este informe ("Avance validado", "Proyecto CI2DT2-2026-005…").
- **Enviado:** Brevo entregó el mensaje.
- **Soft bounce:** el destinatario es un correo ficticio de la semilla; con correos reales el mensaje llega.

![Registro de correos en Brevo](img/sistema-01-brevo-correos.jpg)

### 1.2 Motor de alertas de hitos (HU-18) — cron-job.org
Todos los días a las 6:00 (hora de Colombia), cron-job.org llama a `POST /api/v1/jobs/alertas`, protegido con la clave `X-Api-Key`.
- El motor marca los hitos vencidos y avisa de los próximos al responsable, al IP y al Coordinador.
- Después despacha los correos pendientes.
- La captura muestra la **ejecución automática de hoy a las 6:00:08 con resultado Éxito**; la próxima es mañana a las 6:00.

![Ejecución automática del cron](img/sistema-02-cron-ejecucion-automatica.jpg)

---

## 2. Rol Director (`director@pruebas.ci2dt2.test`)

**Menú:** Asistente IA, Tablero del centro, Proyectos, Convocatorias, Avances por validar, Mis alertas, Programas, Aliados, Notificaciones. No ve "Usuarios": solo el Administrador gestiona cuentas (al intentar entrar responde "No tiene permisos para ver esta página").

### 2.1 Tablero del centro (HU-24)
Página de inicio del Director. Tiene filtro por año y muestra:
- **Tarjetas:** proyectos en ejecución (3), propuestas en trámite (5: 2 en elaboración, 2 en revisión, 1 devuelta), propuestas presentadas (4), tasa de aprobación (75 %: 3 seleccionadas de 4 con resultado) y monto gestionado ($1.010.000.000 COP).
- **Gráfico:** proyectos por estado y programa, en barras apiladas por color de estado.
- **Tablas:** hitos próximos (30 días), hitos vencidos y avances pendientes de validación por programa.

![Tablero: tarjetas](img/director-01-tablero.jpg)
![Tablero: barras por programa e hitos](img/director-02-tablero-graficos-hitos.jpg)
![Tablero: avances pendientes por programa](img/director-03-tablero-avances.jpg)

**Resultado:** ✅ Las cifras coinciden con los listados filtrados equivalentes (hay una prueba automática de conciliación).

### 2.2 Centro de notificaciones (HU-22)
La campana del encabezado muestra el número de notificaciones sin leer. La bandeja diferencia las no leídas (fondo verde) y permite "Solo no leídas" y "Marcar todas como leídas". Al abrir una notificación se va al proyecto relacionado y queda leída.

![Notificaciones del Director](img/director-04-notificaciones.jpg)

**Resultado:** ✅ El Director recibió "Propuesta CI2DT2-2026-005 pendiente de aval" (cuando el Coordinador la aprobó) y "Postulación seleccionada" (resultado de una convocatoria SGR).

### 2.3 Consulta de proyectos (HU-13)
El Director ve todos los proyectos del centro. Columnas: código, título, programa, IP, estado (etiqueta de color), % de avance (barra), fecha de fin y próximo hito. Tiene filtros por programa, estado, tipo, año e IP, búsqueda, orden por columna y paginación.

![Listado de proyectos](img/director-05-proyectos.jpg)

### 2.4 Aval institucional (HU-11)
La propuesta CI2DT2-2026-005 (Prótesis de mano 3D) llegó a la **etapa Director** después de que el Coordinador de Bioingeniería la aprobó. El panel del trámite ofrece "Otorgar aval (Presentado)" y "Devolver al IP"; devolver exige observaciones de al menos 20 caracteres.

![Propuesta en etapa Director](img/director-06-revision-etapa-director.jpg)

Al otorgar el aval, la propuesta pasa a **Presentado** y se notifica al IP y al Coordinador.

![Aval otorgado](img/director-07-aval-otorgado.jpg)

**Resultado:** ✅

### 2.5 Aprobación del proyecto (HU-12)
1. **Sin acto administrativo** (control de la regla): "Registrar aprobación" es rechazado con el mensaje "Para aprobar el proyecto adjunte primero el acto administrativo de aprobación en PDF".

   ![Aprobación rechazada sin acto](img/director-08-aprobacion-sin-acto.jpg)

2. **Repositorio documental (HU-21):** se cargaron el acto administrativo y el plan de trabajo en PDF. Cada documento queda con tipo, versión, autor, fecha y **huella SHA-256**, y se descarga con una URL firmada que dura 5 minutos.

   ![Documento cargado con SHA-256](img/director-09-documento-sha256.jpg)

3. **Con el acto:** el proyecto pasa a **Aprobado**, se crea su cronograma y se notifica al equipo. Aparece la sección "Inicio de la ejecución".

   ![Proyecto aprobado](img/director-10-aprobado.jpg)

4. **Inicio de ejecución:** con el plan de trabajo cargado y la fecha de inicio real, el proyecto pasa a **En ejecución**.

**Resultado:** ✅ La máquina de estados solo permite las transiciones definidas.

### 2.6 Historial de revisiones (HU-11 CA-7)
La pestaña Revisiones muestra la línea de tiempo de todas las decisiones, con etapa, estado resultante, fecha, responsable y observaciones: Aprueba (Coordinador), Avala, Aprobado e Inicia ejecución (Director).

![Historial de revisiones](img/director-11-historial-revisiones.jpg)

### 2.7 Validación de avances (HU-20)
- **Bandeja "Avances por validar":** tiene contador y filtros por proyecto y periodo. Cada avance indica con qué rol se validará; los ya validados por el IP aparecen marcados "Validado por el IP".

  ![Bandeja de avances por validar](img/director-12-avances-por-validar.jpg)

- **Validación:** al validar "Ensayos de fermentación" (30 %), sale del pendiente (el contador baja de 4 a 3) y el **porcentaje del proyecto se actualiza de 20 % a 30 %**. Rechazar exige observaciones.

  ![Avance validado](img/director-13-avance-validado.jpg)

**Resultado:** ✅

### 2.8 Ficha del proyecto en ejecución (HU-17, HU-19, HU-10)
- **Cronograma:** línea de tiempo de hitos con color por estado (completado, vencido, pendiente, en curso), responsable y días de alerta. Hay acciones de marcar en curso, completar y reprogramar; reprogramar exige justificación.

  ![Cronograma](img/director-14-cronograma.jpg)

- **Avances:** porcentaje, estado de validación e historial de validaciones; por ejemplo, un rechazo del IP con sus observaciones.

  ![Avances del proyecto](img/director-15-avances-proyecto.jpg)

- **Financiación:** fuentes por tipo (convocatoria, contrapartida, cofinanciación), aliado, aporte (efectivo o especie), monto en COP y estado, con totales por categoría.

  ![Financiación](img/director-16-financiacion.jpg)

### 2.9 Convocatorias (HU-15)
Catálogo con el estado calculado por fechas (Abierta, Próxima, Cerrada) y filtros por tipo, entidad y estado. El Director puede registrar y editar convocatorias y adjuntar los términos de referencia.

![Convocatorias](img/director-17-convocatorias.jpg)

### 2.10 Programas (HU-06, HU-07)
- **Datos y objetivos:** el Director edita los datos del programa y sus objetivos específicos, que se pueden reordenar con ↑↓ o arrastrando.

  ![Programa y objetivos](img/director-18-programa.jpg)

- **Integrantes:** pestañas Vigentes e Históricos; permite vincular investigadores o el Coordinador y retirarlos con fecha de fin. Más abajo están los aliados del programa.

  ![Integrantes del programa](img/director-19-integrantes-programa.jpg)

### 2.11 Asistente IA (Gemini)
A la pregunta "¿Qué proyectos están en ejecución y cuál es su porcentaje de avance?", el asistente respondió con datos reales y actualizados del sistema. Incluyó el proyecto de prótesis recién pasado a ejecución y el 30 % recién validado.

![Asistente IA](img/director-20-asistente-ia.jpg)

**Resultado:** ✅ Funciona con el modelo `gemini-3.5-flash`. Observación: la respuesta muestra el formato Markdown sin interpretar (asteriscos `**`).

### 2.12 Agente de formulación de proyectos (Gemini)
A partir de la idea "sistema de monitoreo de calidad del agua en acueductos rurales de Caldas con sensores IoT", el agente redactó la sección "Título del Proyecto" con opciones de título y metadatos para Minciencias, y se añadió al borrador. El lienzo muestra el avance del borrador (1 de 10 apartados) y permite descargarlo en .DOCX.

![Agente de formulación](img/director-21-agente-formulacion.jpg)

**Resultado:** ✅ Funciona. Observaciones:
- Algunas palabras aparecen pegadas ("tiemporeal", "rualesdel"), probablemente al unir los fragmentos de la respuesta en tiempo real.
- La sección de título resultó extensa (514 palabras).

---

## 3. Rol Administrador

**Menú:** Asistente IA, Tablero del centro, Proyectos, Convocatorias, Mis alertas, Programas, Aliados, **Usuarios** y Notificaciones. Es el único rol que gestiona cuentas. Además ve toda la información del centro con los mismos permisos de consulta del Director.

### 3.1 Recuperación de contraseña (HU-03) con correo real
El Administrador no recordaba su contraseña y la recuperó desde el propio sistema:
1. En el login pulsó "¿Olvidaste tu contraseña?" y escribió su correo. El sistema responde siempre con el mismo mensaje, exista o no la cuenta, para no revelar qué correos están registrados.

   ![Solicitud de restablecimiento](img/admin-01-recuperar-contrasena.jpg)

2. Brevo registró el correo "CI²DT² · Restablecer contraseña" como **Enviado** y luego **Entregado** al buzón institucional, en el mismo minuto de la solicitud.

   ![Correo de restablecimiento entregado (Brevo)](img/admin-02-brevo-restablecer.jpg)

3. El enlace del correo, válido por 30 minutos y de un solo uso, llevó a la página "Nueva contraseña". Con la contraseña nueva el Administrador inició sesión.

**Resultado:** ✅ El flujo completo funciona con un correo real; es la prueba de entrega más directa de Brevo.

### 3.2 Gestión de usuarios (HU-01, HU-02)
- **Listado:** nombre, correo, documento, roles y estado, con búsqueda por nombre, correo o documento y filtros por rol y estado. La cuenta del propio Administrador no tiene la acción "Desactivar", para que no pueda bloquearse a sí mismo.

  ![Listado de usuarios](img/admin-03-usuarios.jpg)

- **Filtro por estado:** "Inactivos" muestra solo las cuentas desactivadas; en la semilla, Pedro Ramírez Duque.

  ![Usuarios inactivos](img/admin-04-filtro-inactivos.jpg)

- **Edición:** datos personales y académicos (tipo y número de documento, cargo, dependencia, CvLAC, ORCID) y roles, con casillas que admiten varios roles a la vez.

  ![Edición de un usuario](img/admin-05-editar-usuario.jpg)

- **Asignar nueva contraseña:** el Administrador puede fijar una contraseña. La política se muestra en vivo: al menos 10 caracteres, una mayúscula, una minúscula y un número.

  ![Roles y asignación de contraseña](img/admin-06-roles-contrasena.jpg)

- **Nuevo usuario:** al enviar el formulario vacío, la validación marca los campos obligatorios (nombres, apellidos, correo y al menos un rol) sin llamar al servidor.

  ![Validación del formulario de nuevo usuario](img/admin-07-nuevo-usuario-validacion.jpg)

- **Activar y desactivar:** piden confirmación ("¿Desea activar a …?") y muestran el aviso "Usuario activado" o "Usuario desactivado". Un usuario inactivo no puede iniciar sesión y sus sesiones abiertas se invalidan. En la prueba se activó la cuenta de la semilla y luego se desactivó, para dejar la base como estaba.

  ![Usuario activado](img/admin-08-usuario-activado.jpg)
  ![Usuario desactivado](img/admin-09-usuario-desactivado.jpg)

**Resultado:** ✅

### 3.3 Tablero del centro (HU-24)
El Administrador ve el mismo tablero que el Director. Las cifras reflejan las acciones del rol Director en este informe:
- 4 proyectos en ejecución, antes 3, porque la prótesis pasó a ejecución.
- 4 propuestas en trámite, antes 5.
- Tasa de aprobación del 75 %.
- $1.010.000.000 COP gestionados.

![Tablero visto por el Administrador](img/admin-10-tablero.jpg)

**Resultado:** ✅ Los indicadores se actualizan al momento con los cambios de estado.

### 3.4 Aliados (HU-08)
Catálogo de entidades aliadas con nombre, tipo (empresa, entidad pública, cámara de comercio…), NIT, país, ciudad y correo. Permite buscar por nombre o NIT, crear, editar y eliminar; eliminar pide confirmación.

![Aliados](img/admin-11-aliados.jpg)

### 3.5 Programas (HU-06)
Lista los 5 programas con su Coordinador vigente y el número de integrantes vigentes. Al entrar en un programa se tiene la misma ficha de datos, objetivos e integrantes descrita para el Director (sección 2.10).

![Programas](img/admin-12-programas.jpg)

### 3.6 Proyectos y convocatorias
El Administrador consulta todos los proyectos con los mismos filtros que el Director y tiene acceso a "Nueva propuesta" y al "Asistente de Formulación IA". También ve el catálogo de convocatorias.

![Proyectos vistos por el Administrador](img/admin-14-proyectos.jpg)

### 3.7 Notificaciones
La bandeja del Administrador está vacía. Es lo esperado, porque el flujo de proyectos notifica al IP, al Coordinador y al Director, no al Administrador.

### 3.8 Asistente IA (Gemini)
Se preguntó "¿Cuántos investigadores tiene cada programa y quién es su coordinador?". El formato de la respuesta ya se ve bien (negritas y viñetas), pero el contenido falla en dos puntos:

![Asistente IA con el rol Administrador](img/admin-13-asistente-ia.jpg)

**Resultado:** ⚠️ Funciona, con hallazgos:
- **Respuesta cortada:** se detiene en "**Sistemas Computacionales y Bioinformática" y no menciona Ciudades Inteligentes.
- **Conteos que no coinciden** con la página Programas. Para Bioingeniería dice 1 investigador más 1 coordinador, cuando hay 3 integrantes vigentes. Para Inteligencia Artificial no muestra investigadores, cuando hay 4 integrantes.
- **No da los nombres de los coordinadores**, aunque se pidieron.

La consulta que el asistente usa sobre integrantes de programas devuelve datos incompletos, y la respuesta se corta al llegar al límite de longitud.

## 4. Rol Coordinador (`coord.ciudades@pruebas.ci2dt2.test`)

**Usuario:** Andrés Quintero Mejía, Coordinador del programa Ciudades Inteligentes, que además es Investigador.

**Menú:** Proyectos, Convocatorias, Avances por validar, Mis alertas, Programas, Aliados y Notificaciones. A diferencia del Director, **no tiene** Tablero del centro, Asistente IA ni Usuarios.

### 4.1 Proyectos de su programa (HU-13, alcance por programa)
El Coordinador solo ve los proyectos de **su** programa: 3 de Ciudades Inteligentes (uno suspendido, uno presentado y uno en elaboración). El filtro por programa ofrece todos los programas, pero el servidor limita los resultados al programa coordinado.

![Proyectos del Coordinador](img/coord-01-proyectos.jpg)

### 4.2 Avances por validar y alertas (HU-18, HU-20)
- **Avances por validar:** en este momento no tiene avances pendientes de su programa.

  ![Bandeja de avances del Coordinador](img/coord-02-avances-por-validar.jpg)

- **Mis alertas:** muestra los hitos vencidos o próximos de sus proyectos. Aquí aparece "Estudio de factibilidad" del proyecto CI2DT2-2025-005, **vencido** desde el 11/10/2026. Este listado lo mantiene el motor de alertas que ejecuta el cron cada día.

  ![Mis alertas del Coordinador](img/coord-03-mis-alertas.jpg)

### 4.3 Seguimiento de un proyecto suspendido (HU-17)
Desde la alerta se abre la ficha del proyecto CI2DT2-2025-005, en estado **Suspendido** y con 30 % de avance. Muestra los datos generales: tipo, fechas, presupuesto en USD con su tasa de cambio y equivalente en COP, y resumen. Debajo están las pestañas Equipo, Financiación, Convocatorias, Cronograma, Avances, Revisiones y Documentos.

![Ficha del proyecto suspendido](img/coord-04-ficha-suspendido.jpg)

En el cronograma, el hito vencido aparece marcado en rojo. Tiene las acciones Completar y Editar / reprogramar.

![Cronograma con hito vencido](img/coord-05-cronograma-vencido.jpg)

### 4.4 Reprogramación de hitos con justificación (HU-17 CA-4)
1. **Control de la regla:** al cambiar la fecha límite aparece el campo obligatorio "Justificación de la reprogramación". Si se intenta guardar sin escribirla, el sistema responde "Para cambiar la fecha límite escriba la justificación".

   ![Reprogramación sin justificación](img/coord-06-reprogramar-sin-justificacion.jpg)

2. **Con justificación:** el hito pasa al 15/12/2026, cambia de **Vencido** a **Pendiente** y aparece el aviso "Hito actualizado".

   ![Hito reprogramado](img/coord-07-hito-reprogramado.jpg)

3. **Efecto en el listado:** la columna "Próximo hito" del listado de proyectos ya muestra "15/12/2026 · Estudio de factibilidad".

   ![Próximo hito en el listado](img/coord-08-proximo-hito-listado.jpg)

4. **Notificación (HU-22):** la campana mostró 1 notificación nueva, "Hito reprogramado en CI2DT2-2025-005". El texto incluye la fecha anterior, la nueva y la justificación completa.

   ![Notificación de hito reprogramado](img/coord-09-notificacion-reprogramado.jpg)

**Resultado:** ✅ La regla se cumple, el cambio se refleja en todas las vistas y queda trazabilidad por notificación.

### 4.5 Postulaciones a convocatorias (HU-16)
En la propuesta presentada CI2DT2-2026-007, la pestaña Convocatorias registra su postulación a "Minciencias SGR - CTeI regional". Incluye:
- fecha de presentación, identificador externo y código MGA;
- monto solicitado ($800.000.000 COP);
- fase externa ("Viabilización OCAD") y resultado ("Seleccionada").

Permite editar, adjuntar el comprobante de radicación, eliminar y vincular la propuesta a otra convocatoria.

![Postulaciones de la propuesta](img/coord-10-postulaciones.jpg)

### 4.6 Su programa (HU-06, HU-07)
- **Datos y objetivos:** el Coordinador ve la descripción y los objetivos específicos de su programa en modo de solo lectura. La edición de los datos del programa corresponde al Director.

  ![Programa Ciudades Inteligentes](img/coord-11-programa.jpg)

- **Integrantes y aliados:** puede vincular investigadores con rol y fechas, retirarlos y asociar o quitar aliados del programa (CHEC y SwissContact).

  ![Integrantes y aliados del programa](img/coord-12-integrantes-aliados.jpg)

### 4.7 Convocatorias (HU-15)
El Coordinador también puede consultar y registrar convocatorias ("Nueva convocatoria"), con estado calculado por fechas: Abierta o Próxima.

![Convocatorias vistas por el Coordinador](img/coord-13-convocatorias.jpg)

### 4.8 Evidencia de correo: apertura y clic
Al volver al registro de Brevo después de estas pruebas, el correo de restablecimiento que recibió el Administrador muestra los eventos **Primera apertura** y **Clicado**. Confirman que el correo llegó a una bandeja real, se abrió y se usó su enlace.

![Brevo: apertura y clic del correo](img/sistema-03-brevo-apertura-clic.jpg)

### 4.9 Revisión de una propuesta (HU-11, etapa Coordinador)
Esta prueba se hizo después de que el Investigador enviara a revisión su propuesta (sección 5.4).
1. **Aviso:** al Coordinador le llega la notificación "Propuesta CI2DT2-2026-003 enviada a revisión" y el correo correspondiente, registrado en Brevo. Al abrir la notificación se va directo a la propuesta y la notificación queda leída.

   ![Notificación de propuesta en revisión](img/coord-14-notificacion-revision.jpg)

2. **Panel de decisión:** muestra la etapa actual (Coordinador), el campo de observaciones y las acciones "Aprobar y enviar al Director" y "Devolver al IP".

   ![Panel de decisión del Coordinador](img/coord-15-decision-revision.jpg)

3. **Control de la regla:** con una observación de menos de 20 caracteres ("Revisar presupuesto"), el botón "Devolver al IP" sigue deshabilitado.

   ![Devolver deshabilitado con observación corta](img/coord-16-devolver-deshabilitado.jpg)

4. **Aprobación:** al aprobar con observaciones aparece "Propuesta aprobada". La propuesta sigue **En revisión** pero pasa a la **etapa Director**. Se notifica al Director ("Propuesta CI2DT2-2026-003 pendiente de aval") con su correo; el IP no recibe aviso en este paso, solo cuando la propuesta se devuelve o se avala.

   ![Propuesta en etapa Director](img/coord-17-aprobada-etapa-director.jpg)

5. **Historial:** la pestaña Revisiones registra "Aprueba · etapa Coordinador → En revisión", con fecha, responsable y observaciones.

   ![Historial de la revisión](img/coord-19-revisiones.jpg)

**Resultado:** ✅ El flujo completo IP → Coordinador → Director funciona, con notificaciones y correos en cada paso. El paso del Director se documentó en la sección 2.4.

**Observación:** el aviso de la ficha dice "Mientras tanto no puede editarse", pero el Coordinador conserva el botón "Editar propuesta" y el guardado funciona ("Cambios guardados"). Por diseño, solo el IP queda bloqueado; el Director y el Coordinador pueden editar en cualquier estado. El mensaje debería decir que el bloqueo es para el IP.

![Edición permitida al Coordinador durante la revisión](img/coord-18-edicion-en-revision.jpg)

**Observaciones del rol Coordinador:**
- La pestaña Revisiones del proyecto suspendido está vacía, porque el estado Suspendido lo cargó la semilla directamente. Además, la ficha del proyecto no ofrece una acción para suspender o reanudar un proyecto: hoy ese estado no se puede gestionar desde la aplicación.
- La justificación de la reprogramación queda en la notificación, pero la ficha del hito no muestra un historial de reprogramaciones.

## 5. Rol Investigador (`inv.mateo@pruebas.ci2dt2.test`)

**Usuario:** Mateo Ospina Valencia, investigador del programa Inteligencia Artificial y de Ciudades Inteligentes, e IP de tres proyectos.

**Menú:** Proyectos, Convocatorias, Avances por validar, Mis alertas y Notificaciones. No tiene Programas, Aliados, Usuarios, Tablero ni Asistente IA.

### 5.1 Mis proyectos (HU-13, alcance por participación)
El Investigador solo ve los proyectos en los que participa: 5 proyectos, sea como IP o como miembro del equipo. Tiene acceso a "Nueva propuesta" y al "Asistente de Formulación IA".

![Proyectos del Investigador](img/inv-01-proyectos.jpg)

### 5.2 Notificaciones del motor de alertas (HU-18, HU-22)
La bandeja del Investigador es la mejor evidencia de que el motor de alertas corre a diario sin intervención. Para el hito "Sprint 3: tablero para operadores" (vencía el 17/11/2026) muestra tres avisos sucesivos:
- "Hito próximo a vencer" (11/11).
- "Hito vence hoy" (17/11 a las 06:00).
- "Hito vencido" (18/11 a las 06:00).

Los dos últimos coinciden con la hora del cron. Brevo registra los mismos avisos como correos ("Hito vencido en CI2DT2-2025-003", 18/11 a las 06:00) al IP y al Coordinador.

![Avisos del motor de alertas](img/inv-02-notificaciones-alertas.jpg)

"Mis alertas" consolida los hitos vencidos y próximos de sus proyectos, con responsable y enlace al proyecto.

![Mis alertas del Investigador](img/inv-03-mis-alertas.jpg)

### 5.3 Validación de avances como IP (HU-20, primer nivel)
- El IP tiene su propia bandeja "Avances por validar", que indica "Validará como: IP".

  ![Bandeja del IP](img/inv-04-avances-por-validar.jpg)

- Al validar "Prototipo del tablero" (55 %) con observaciones, aparece el aviso "Avance validado" y la bandeja queda en 0. La validación del IP es un **primer nivel**: el avance pasa a la bandeja del Coordinador del programa, y solo cuando el Coordinador o el Director lo validan se actualiza el porcentaje del proyecto, que sigue en 45 %.

  ![Avance validado por el IP](img/inv-05-avance-validado-ip.jpg)

### 5.4 Envío de una propuesta a revisión (HU-10, HU-11)
1. **Lista de verificación:** la propuesta CI2DT2-2026-003 (Ciudades Inteligentes) cumple los requisitos: datos básicos completos y al menos una fuente de financiación. Por eso el botón "Enviar a revisión" está activo.

   ![Lista de verificación completa](img/inv-06-checklist-completo.jpg)

2. **Envío:** la propuesta pasa a **En revisión, etapa Coordinador** y queda bloqueada para edición. El Coordinador del programa recibe la notificación y el correo "Propuesta CI2DT2-2026-003 enviada a revisión", registrado en Brevo a las 23:40.

   ![Propuesta enviada a revisión](img/inv-07-enviada-revision.jpg)

3. **Control de la regla:** la propuesta CI2DT2-2026-002 no tiene fechas ni fuente de financiación. La lista marca ambos requisitos como pendientes y el botón queda deshabilitado.

   ![Lista de verificación incompleta](img/inv-08-checklist-incompleto.jpg)

**Resultado:** ✅

### 5.5 Cronograma: completar un hito con evidencia (HU-17)
En el proyecto en ejecución CI2DT2-2025-003, el hito "Sprint 3" estaba **vencido**.

![Cronograma con Sprint 3 vencido](img/inv-09-cronograma.jpg)

"Completar" permite vincular un avance como evidencia; se eligió "Prototipo del tablero (55 %)".

![Completar hito con avance de evidencia](img/inv-10-completar-evidencia.jpg)

El hito queda **Completado** y muestra "1 avance(s) de evidencia".

![Hito completado](img/inv-11-hito-completado.jpg)

**Resultado:** ✅ Observación: la fecha registrada fue "Completado el 23/11/2026", cuando en Colombia todavía era el 22/11 (cerca de las 23:45). La fecha de finalización se toma en hora UTC y no en la hora local.

### 5.6 Registro de avances (HU-19)
- La pestaña Avances muestra el historial con porcentaje, estado y validaciones.

  ![Avances del proyecto](img/inv-12-avances-proyecto.jpg)

- **Control de la regla (CA-2):** al registrar un avance con 40 %, el sistema responde "El porcentaje acumulado no puede ser menor que el del último avance validado (55 %)".

  ![Regla del porcentaje acumulado](img/inv-13-regla-porcentaje.jpg)

- **Con 65 %:** aparece el aviso "Avance registrado: queda pendiente de validación". El formulario admite hasta 5 evidencias de 20 MB (PDF, DOCX, XLSX, CSV, JPG o PNG) y vincular el avance a un hito.

  ![Avance registrado](img/inv-14-avance-registrado.jpg)

### 5.7 Nueva propuesta y control de acceso
- **Nueva propuesta:** formulario con título, resumen, programa, tipo, fechas, moneda y presupuesto. La propuesta se crea "En elaboración" con el usuario como IP.

  ![Formulario de nueva propuesta](img/inv-16-nueva-propuesta.jpg)

- **Control de acceso:** si el Investigador entra a una página que no le corresponde, como el Tablero del centro, recibe "No tiene permisos para ver esta página". La API también rechaza la consulta.

  ![Acceso denegado](img/inv-17-sin-permiso.jpg)

### 5.8 Evidencia de correos del flujo
El registro de Brevo muestra en orden los correos generados por las acciones de esta sesión:
- "Propuesta CI2DT2-2026-003 enviada a revisión" (23:40), al Coordinador.
- "Hito reprogramado en CI2DT2-2025-005" (23:33), al Coordinador.

En ambos aparecen los eventos "Enviado" y "Soft bounce"; el soft bounce es esperado porque los correos de la semilla son ficticios.

![Brevo: correos del flujo](img/sistema-04-brevo-flujo.jpg)

**Observaciones del rol Investigador:**
- **Autovalidación del IP:** cuando el IP registra su propio avance, el avance aparece en su propia bandeja con "Validará como: IP". El autor puede así dar el primer nivel de validación a su propio trabajo. Conviene que, si el autor es el IP, el avance pase directo al Coordinador.

  ![Avance propio en la bandeja del IP](img/inv-15-autovalidacion.jpg)

- **Etiqueta "Validado" ambigua:** en la pestaña Avances, un avance validado solo por el IP ya aparece como "Validado", aunque sigue pendiente para el Coordinador y no ha cambiado el porcentaje del proyecto. La bandeja del Director sí lo distingue ("Validado por el IP"). Además, la regla del porcentaje mínimo toma ese 55 % como último validado, mientras el proyecto sigue en 45 %.

## 6. Rol Externo (`externo.chec@pruebas.ci2dt2.test`)

**Usuario:** Valentina Marín Zuluaga, contacto del aliado CHEC.

**Menú:** solo **Notificaciones**. Así lo define la matriz de permisos: el Externo recibe avisos, pero no consulta proyectos, convocatorias ni programas.

![Bandeja del Externo](img/ext-01-notificaciones.jpg)

**Control de acceso:** al intentar entrar a la lista de proyectos o a la ficha de un proyecto en el que su empresa es aliada (CI2DT2-2025-003, con CHEC), el sistema responde "No tiene permisos para ver esta página". La API devuelve 403.

![Acceso denegado al Externo](img/ext-02-sin-permiso.jpg)

**Resultado:** ✅ El rol cumple lo definido: solo notificaciones. **Observación:** con estos permisos el Externo no puede seguir los proyectos en los que su organización participa. Si se espera que lo haga, haría falta una vista de solo lectura de esos proyectos.

---

## 7. Visitante: portal público (HU-25 a HU-27)

Sin iniciar sesión, cualquier persona accede al portal institucional en la raíz del sitio.

### 7.1 Inicio
- **Cifras en vivo:** 4 proyectos en ejecución, 1 finalizado, 9 aliados y 5 programas. La cifra de ejecución ya incluye la prótesis que el Director pasó a ejecución en este informe.

  ![Portal: inicio](img/portal-01-inicio.jpg)

- **Programas:** tarjetas con la descripción, el número de proyectos públicos y el Coordinador. Ciudades Inteligentes muestra 0 proyectos públicos, porque sus proyectos están suspendidos, presentados o en revisión.

  ![Portal: programas](img/portal-02-programas.jpg)

- **Convocatorias abiertas:** cierre, monto máximo y enlace a los términos de referencia.

  ![Portal: convocatorias abiertas](img/portal-03-convocatorias.jpg)

### 7.2 Portafolio de proyectos
Lista solo los proyectos en estados públicos (Aprobado, En ejecución y Finalizado): 7 proyectos, con filtros por programa, estado y año, y barra de avance.

![Portal: portafolio](img/portal-04-portafolio.jpg)

La ficha pública muestra el código, el programa, el estado, las fechas, el avance, el resumen y el equipo con enlaces a CvLAC u ORCID. **No** muestra correos, presupuesto ni documentos.

![Portal: ficha pública](img/portal-05-ficha-proyecto.jpg)

**Control de visibilidad:** la URL pública de la propuesta CI2DT2-2026-003, que está en revisión, responde **404**.

![Portal: propuesta no pública](img/portal-06-propuesta-404.jpg)

### 7.3 Página de un programa
Muestra la descripción, los objetivos específicos, el Coordinador con su ORCID, los investigadores, los aliados (CHEC y Minciencias) y los proyectos públicos del programa.

![Portal: programa (1)](img/portal-07-programa.jpg)
![Portal: programa (2)](img/portal-08-programa-proyectos.jpg)

Esta página sirve para contrastar el hallazgo del Asistente IA (sección 3.8): aquí se ven el Coordinador y 3 investigadores en Inteligencia Artificial, mientras que el asistente no mostró investigadores para ese programa.

### 7.4 Política de tratamiento de datos (Ley 1581 de 2012)
Página pública enlazada desde el pie de página y desde el aviso de consentimiento que aparece al primer ingreso a la plataforma.

![Portal: política de datos](img/portal-09-politica-datos.jpg)

**Resultado:** ✅ **Observaciones:**
- La página 404 aparece en inglés ("This page could not be found"); conviene traducirla.
- La política de datos indica "Versión 1.0. El texto completo de la política institucional vigente debe incorporarse en esta página". Falta cargar el texto oficial de la Universidad.
- Las páginas públicas se regeneran cada 10 minutos, así que un cambio puede tardar hasta ese tiempo en verse en el portal.

---

## 8. Correos generados durante las pruebas (Brevo)

El registro final de Brevo confirma un correo por cada evento notificado en este informe:
- **Restablecer contraseña:** al Administrador, a su buzón institucional, con Entregado, Primera apertura y Clicado.
- **Hito reprogramado en CI2DT2-2025-005:** al Coordinador de Ciudades Inteligentes.
- **Propuesta CI2DT2-2026-003 enviada a revisión:** al Coordinador.
- **Nuevo avance en CI2DT2-2025-003:** al Coordinador de Inteligencia Artificial.
- **Propuesta CI2DT2-2026-003 pendiente de aval:** al Director.
- **Hito vencido / vence hoy:** enviados por el cron a las 06:00 al IP y al Coordinador.

![Brevo: avance y aval](img/sistema-05-brevo-avance-aval.jpg)

Los "Soft bounce" corresponden a los correos ficticios de la semilla (`@pruebas.ci2dt2.test`). Con correos reales, como el del Administrador, el mensaje se entrega.

---

## 9. Resumen de resultados

| Rol | Procesos probados | Resultado |
|---|---|---|
| Servicios | Correo (Brevo), motor de alertas (cron) | ✅ |
| Director | Tablero, aval, aprobación con acto, documentos, inicio de ejecución, validación de avances, programas, convocatorias, IA | ✅ con observaciones en IA |
| Administrador | Recuperación de contraseña, usuarios (crear, editar, roles, activar), tablero, aliados, programas, IA | ✅ con hallazgo en IA |
| Coordinador | Alcance por programa, alertas, reprogramación de hitos, postulaciones, programa, revisión de propuesta | ✅ con observaciones |
| Investigador | Alertas, validación como IP, envío a revisión, hitos, avances, nueva propuesta | ✅ con observaciones |
| Externo | Notificaciones y control de acceso | ✅ |
| Visitante | Portal, portafolio, ficha, programa, política de datos | ✅ con observaciones |

**Hallazgos para corregir, por prioridad:**
1. **Asistente IA:** respuestas cortadas y conteos de integrantes incompletos (Administrador). Revisar la consulta de integrantes de programas y el límite de longitud de la respuesta.
2. **Autovalidación del IP:** el IP puede validar en primer nivel su propio avance. Si el autor es el IP, el avance debería pasar directo al Coordinador.
3. **Etiqueta "Validado" ambigua** en la pestaña Avances cuando solo validó el IP. Mostrar "Validado por el IP".
4. **Fecha de finalización de hitos en UTC:** un hito completado la noche del 22/11 quedó con fecha 23/11.
5. **Suspender y reanudar proyectos:** no existe la acción en la aplicación.
6. **Mensaje "no puede editarse"** durante la revisión, aunque el Coordinador y el Director sí pueden editar. Aclarar que el bloqueo aplica al IP.
7. **Agente de formulación:** palabras pegadas en el texto generado y secciones muy extensas.
8. **Portal:** página 404 en inglés y texto oficial de la política de datos pendiente.
9. **Historial de reprogramaciones** de hitos no visible en la ficha; solo queda en la notificación.

**Datos modificados en el ambiente de pruebas durante el informe:**
- CI2DT2-2026-005 quedó en ejecución, con dos PDF de prueba.
- CI2DT2-2025-001 quedó en 30 %.
- Hay un borrador del agente de formulación a nombre del Director.
- Pedro Ramírez quedó inactivo de nuevo, como estaba.
- El hito de CI2DT2-2025-005 quedó reprogramado al 15/12/2026.
- En CI2DT2-2025-003:
  - "Prototipo del tablero" quedó validado por el IP;
  - el Sprint 3 quedó completado;
  - hay un avance nuevo del 65 % pendiente.
- CI2DT2-2026-003 quedó en revisión, etapa Director.
