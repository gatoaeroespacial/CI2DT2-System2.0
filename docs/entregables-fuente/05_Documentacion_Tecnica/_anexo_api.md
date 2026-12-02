---
titulo: Anexo B. Catálogo de la API REST
subtitulo: Endpoints de la versión 1 generados desde el documento OpenAPI
version: 2.0
---
# Origen y uso
La API expone **86 rutas y 109 operaciones** bajo `/api/v1`. Este catálogo se generó desde el documento OpenAPI que publica la propia API (`GET /openapi/v1.json`, interfaz interactiva en `/swagger`) y la columna de acceso se leyó de las políticas declaradas en `backend/src/Ci2dt2.Api/Endpoints`. Las políticas aplican la matriz de roles; además, `AccesoRecursos` limita el alcance por programa o proyecto (un Coordinador solo actúa sobre su programa; un investigador, sobre sus proyectos) y responde 404 cuando el recurso existe pero no le pertenece.

Convenciones: autenticación con `Authorization: Bearer <JWT>`; errores de validación 400 con detalle por campo; errores de regla de negocio 422 con `{ "error": "…" }`; 403 por rol y 404 por alcance; fechas en ISO 8601.

# Proyectos
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/v1/proyectos` | Listado con filtros, búsqueda, orden y paginación según el alcance del rol | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos` | Registra una propuesta en estado "En elaboración" con código automático | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/proyectos/mios` | Mis proyectos: vinculaciones vigentes e históricas | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/proyectos/programa/{programaId}` | Proyectos del programa (Coordinador de ese programa, Director o Administrador) | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/proyectos/{id}` | Ficha del proyecto: general, convocatorias, cronograma, avances y revisiones | Admin, Director, Coordinador, Investigador |
| PUT | `/api/v1/proyectos/{id}` | Edita la propuesta (IP solo en "En elaboración" o "Devuelto") | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/{id}/aprobacion` | Registra el resultado de la postulación: Aprobado (con acto administrativo) o No aprobado | Admin, Director |
| GET | `/api/v1/proyectos/{id}/avances` | Avances del proyecto con adjuntos e historial de validaciones | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/{id}/avances` | Registra un avance (queda Pendiente); el IdCliente evita duplicados | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/{id}/enviar-revision` | El IP envía la propuesta a revisión (etapa Coordinador) si cumple los requisitos | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/{id}/finalizacion` | Finaliza un proyecto en ejecución (hitos completados y sin avances pendientes), con observaciones | Admin, Director |
| GET | `/api/v1/proyectos/{id}/fuentes` | Fuentes de financiamiento con totales en COP y diferencia frente al presupuesto | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/{id}/fuentes` | Registra una fuente de financiamiento o contrapartida | Admin, Director, Coordinador, Investigador |
| DELETE | `/api/v1/proyectos/{id}/fuentes/{fuenteId}` | Elimina una fuente de financiamiento (borrado lógico) | Admin, Director, Coordinador, Investigador |
| PUT | `/api/v1/proyectos/{id}/fuentes/{fuenteId}` | Actualiza una fuente de financiamiento | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/proyectos/{id}/hitos` | Hitos del cronograma ordenados por fecha límite | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/{id}/hitos` | Agrega un hito con tipo, fecha límite, responsable y días de alerta | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/{id}/iniciar-ejecucion` | Pasa el proyecto aprobado a En ejecución con la fecha de inicio y el plan de trabajo | Admin, Director |
| GET | `/api/v1/proyectos/{id}/integrantes` | Equipo del proyecto con enlaces a CvLAC y ORCID | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/{id}/integrantes` | Agrega un integrante; con rol IP cambia el IP (solo Coordinador o Director) | Admin, Director, Coordinador, Investigador |
| PUT | `/api/v1/proyectos/{id}/integrantes/{integranteId}` | Actualiza fechas del integrante; el retiro se registra con la fecha de fin | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/proyectos/{id}/postulaciones` | Postulaciones del proyecto a convocatorias | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/{id}/postulaciones` | Vincula la propuesta a una convocatoria | Admin, Director, Coordinador, Investigador |
| DELETE | `/api/v1/proyectos/{id}/postulaciones/{postulacionId}` | Elimina una postulación (borrado lógico) | Admin, Director, Coordinador, Investigador |
| PUT | `/api/v1/proyectos/{id}/postulaciones/{postulacionId}` | Actualiza la radicación externa, la fase y el resultado de la postulación | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/{id}/reanudacion` | Reanuda la ejecución de un proyecto suspendido, con observaciones | Admin, Director |
| POST | `/api/v1/proyectos/{id}/revisiones` | Decisión de revisión: Aprueba o Devuelve (Coordinador), Avala o Devuelve (Director) | Admin, Director, Coordinador |
| POST | `/api/v1/proyectos/{id}/suspension` | Suspende un proyecto en ejecución, con justificación | Admin, Director |

# Proyectos - Asistente IA
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/v1/proyectos/asistente/analizar-tdr` | Analiza el TDR y genera un resumen ejecutivo junto con 3 ideas de proyectos alineadas | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/asistente/auditar-borrador` | Evalúa un borrador existente e identifica secciones completas, incompletas y faltantes | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/proyectos/asistente/borradores` | Lista los borradores de proyectos formulados por el usuario o accesibles por su rol | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/asistente/borradores` | Crea un nuevo borrador de proyecto con sus secciones modulares vacías | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/proyectos/asistente/borradores/{id}` | Obtiene el estado completo del borrador: lienzo con secciones y chat | Admin, Director, Coordinador, Investigador |
| PUT | `/api/v1/proyectos/asistente/borradores/{id}/convocatoria` | Actualiza la metadata del TDR analizado asociada al borrador | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/proyectos/asistente/borradores/{id}/exportar-docx` | Exporta el borrador consolidado en formato DOCX con membrete institucional | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/asistente/borradores/{id}/mensajes` | Agrega un mensaje al historial del borrador | Admin, Director, Coordinador, Investigador |
| PUT | `/api/v1/proyectos/asistente/borradores/{id}/secciones/{codigoSeccion}` | Actualiza el contenido o estado de una sección específica del borrador | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/proyectos/asistente/convocatorias/{convocatoriaId}/documentos-tdr` | Lista los PDF/DOCX adjuntos a una convocatoria para evaluación del proyecto | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/asistente/documentos/extraer` | Extrae el texto y métricas de un archivo TDR o borrador (PDF/DOCX, máx. 25 MB) | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/asistente/evaluar-alineacion` | Compara evidencia del proyecto con criterios extraídos del TDR | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/asistente/proponer-mejora-seccion` | Genera una vista previa de mejora para una sección, sin modificar el borrador | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/proyectos/asistente/redactar-seccion` | Genera en streaming SSE el borrador argumentativo de una sección del proyecto | Admin, Director, Coordinador, Investigador |

# Programas
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/v1/programas` | Programas del centro con su Coordinador vigente | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/programas/{id}` | Detalle del programa con objetivos (en orden) y aliados | Admin, Director, Coordinador, Investigador |
| PUT | `/api/v1/programas/{id}` | Edita el nombre y la descripción del programa | Admin, Director |
| GET | `/api/v1/programas/{id}/adscritos` | Usuarios con adscripción vigente al programa (candidatos a Investigador Principal) | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/programas/{id}/integrantes` | Integrantes vigentes e históricos del programa | Admin, Director, Coordinador |
| POST | `/api/v1/programas/{id}/integrantes` | Vincula un Coordinador (Admin/Director) o un Investigador (también el Coordinador del programa) | Admin, Director, Coordinador |
| PUT | `/api/v1/programas/{id}/integrantes/{integranteId}` | Actualiza las fechas de la vinculación; el retiro se registra con la fecha de fin | Admin, Director, Coordinador |
| GET | `/api/v1/programas/{id}/objetivos` | Objetivos específicos en su orden | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/programas/{id}/objetivos` | Agrega un objetivo al final de la lista | Admin, Director |
| PUT | `/api/v1/programas/{id}/objetivos/orden` | Guarda el nuevo orden de los objetivos (arrastrar y soltar) | Admin, Director |
| DELETE | `/api/v1/programas/{id}/objetivos/{objetivoId}` | Elimina un objetivo (borrado lógico) | Admin, Director |
| PUT | `/api/v1/programas/{id}/objetivos/{objetivoId}` | Edita un objetivo | Admin, Director |

# Usuarios
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/v1/usuarios` | Lista paginada (20 por página) con búsqueda y filtros por rol y estado | Admin |
| POST | `/api/v1/usuarios` | Crea un usuario con su contraseña inicial | Admin |
| GET | `/api/v1/usuarios/buscar` | Busca usuarios activos por nombre, correo o documento (máximo 10) | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/usuarios/{id}` | Detalle de un usuario | Admin |
| PUT | `/api/v1/usuarios/{id}` | Actualiza los datos de un usuario | Admin |
| PUT | `/api/v1/usuarios/{id}/contrasena` | Asigna una nueva contraseña y revoca todas las sesiones del usuario | Admin |
| PATCH | `/api/v1/usuarios/{id}/estado` | Activa o desactiva un usuario (desactivar revoca sus sesiones) | Admin |
| PUT | `/api/v1/usuarios/{id}/roles` | Reemplaza los roles de un usuario | Admin |

# Aliados
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/v1/aliados` | Lista paginada de aliados con búsqueda por nombre o NIT | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/aliados` | Registra un aliado (NIT único; obligatorio con dígito de verificación si es colombiano) | Admin, Director, Coordinador |
| DELETE | `/api/v1/aliados/{id}` | Elimina un aliado (borrado lógico) | Admin, Director, Coordinador |
| GET | `/api/v1/aliados/{id}` | Detalle de un aliado | Admin, Director, Coordinador, Investigador |
| PUT | `/api/v1/aliados/{id}` | Actualiza un aliado | Admin, Director, Coordinador |
| PUT | `/api/v1/programas/{id}/aliados` | Reemplaza los aliados asociados al programa | Admin, Director, Coordinador |

# Autenticación
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/v1/auth/forgot-password` | Envía al correo un enlace para restablecer la contraseña (30 minutos, un solo uso) | Público |
| POST | `/api/v1/auth/login` | Inicia sesión con correo y contraseña | Público |
| POST | `/api/v1/auth/logout` | Cierra la sesión y revoca el token de refresco actual | Público |
| POST | `/api/v1/auth/refresh` | Renueva la sesión con el token de refresco (cookie) y lo rota | Público |
| POST | `/api/v1/auth/reset-password` | Define la nueva contraseña con el enlace recibido y revoca todas las sesiones | Público |
| GET | `/api/v1/auth/reset-password/validar` | Indica si el enlace de restablecimiento sigue vigente y sin usar | Público |

# Avances
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/v1/avances/adjuntos/archivo` | Descarga el adjunto con el token de la URL firmada | Público |
| GET | `/api/v1/avances/adjuntos/{id}/descarga` | URL firmada (5 minutos) para descargar un adjunto | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/avances/pendientes` | Bandeja "Avances por validar" con contador, filtrable por proyecto y periodo (AAAA-MM) | Director, Coordinador, Investigador |
| PUT | `/api/v1/avances/{id}` | El autor corrige el avance (vuelve a "Pendiente") | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/avances/{id}/adjuntos` | Adjunta una evidencia al avance (hasta 5, máx. 20 MB: PDF, DOCX, XLSX, CSV, JPG o PNG) | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/avances/{id}/validaciones` | Valida o rechaza (con observaciones) un avance | Director, Coordinador, Investigador |

# Portal público
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/v1/publico/programas` | Programas de investigación con su URL amigable | Público |
| GET | `/api/v1/publico/programas/{slug}` | Detalle público del programa: objetivos, equipo, aliados y proyectos públicos | Público |
| GET | `/api/v1/publico/proyectos` | Portafolio público (solo Aprobado, En ejecución y Finalizado), paginado | Público |
| GET | `/api/v1/publico/proyectos/{codigo}` | Detalle público de un proyecto por su código | Público |
| GET | `/api/v1/publico/resumen` | Cifras del centro, programas y convocatorias abiertas | Público |

# Convocatorias
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/v1/convocatorias` | Convocatorias con estado calculado por fechas (Próxima, Abierta, Cerrada) y filtros | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/convocatorias` | Registra una convocatoria | Admin, Director, Coordinador |
| DELETE | `/api/v1/convocatorias/{id}` | Elimina una convocatoria sin postulaciones (borrado lógico) | Admin, Director, Coordinador |
| GET | `/api/v1/convocatorias/{id}` | Detalle de la convocatoria | Admin, Director, Coordinador, Investigador |
| PUT | `/api/v1/convocatorias/{id}` | Actualiza una convocatoria | Admin, Director, Coordinador |

# Documentos
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/v1/documentos` | Documentos de una entidad (Proyecto, Convocatoria, PropuestaConvocatoria o Avance) | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/documentos` | Carga un documento (máx. 25 MB; PDF, DOCX, XLSX, PPTX, JPG, PNG o ZIP) y calcula su SHA-256 | Admin, Director, Coordinador, Investigador |
| GET | `/api/v1/documentos/archivo` | Descarga el archivo con el token de la URL firmada | Público |
| GET | `/api/v1/documentos/{id}/descarga` | Genera una URL firmada de descarga válida por 5 minutos | Admin, Director, Coordinador, Investigador |

# Notificaciones
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/v1/notificaciones/leer-todas` | Marca todas mis notificaciones como leídas | Todos los roles |
| GET | `/api/v1/notificaciones/mias` | Mis notificaciones (paginadas) y el número de no leídas | Todos los roles |
| GET | `/api/v1/notificaciones/no-leidas` | Contador de notificaciones no leídas (campana) | Todos los roles |
| POST | `/api/v1/notificaciones/{id}/leer` | Marca una notificación como leída | Todos los roles |

# Hitos
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| PUT | `/api/v1/hitos/{id}` | Actualiza o reprograma un hito (cambiar la fecha exige justificación) | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/hitos/{id}/completar` | Completa el hito con la fecha del día y, opcionalmente, un avance como evidencia | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/hitos/{id}/iniciar` | El responsable marca el hito "En curso" | Admin, Director, Coordinador, Investigador |

# Alertas
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/v1/alertas/pendientes` | Mis alertas: hitos próximos (30 días) y vencidos de mis proyectos | Admin, Director, Coordinador, Investigador |
| POST | `/api/v1/jobs/alertas` | Ejecuta el motor de alertas de hitos y el despacho de correos (protegido con X-Api-Key) | Clave X-Api-Key |

# Tablero
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/v1/dashboard/centro` | Tablero del Director: tarjetas, proyectos por estado y programa, hitos y avances pendientes | Admin, Director |
| GET | `/api/v1/dashboard/hitos-proximos` | Hitos próximos (30 días) y vencidos del centro | Admin, Director |

# Protección de datos
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/v1/consentimientos` | Registra la aceptación de la política de tratamiento de datos vigente | Autenticado |
| GET | `/api/v1/consentimientos/estado` | Política de datos vigente y si el usuario ya la aceptó | Autenticado |

# Catálogos
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/v1/catalogos` | Programas, tipos de proyecto, estados, tipos de documento y tipos de aliado | Autenticado |

# Asistente
| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/v1/asistente/consultas` | Responde en lenguaje natural con recuperación de conocimiento según el rol | Admin, Director |
