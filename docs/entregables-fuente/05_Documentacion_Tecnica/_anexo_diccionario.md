---
titulo: Anexo A. Diccionario de datos
subtitulo: Tablas, columnas, tipos, claves e índices de la base SQL Server
version: 2.0
---
# Origen y alcance
Este anexo se generó automáticamente a partir del esquema real de la base de datos (catálogo `sys.tables`, `sys.columns`, `sys.indexes` y `sys.foreign_key_columns`) después de aplicar las migraciones `20261017191454_Inicial`, `20261031032559_AgregarBorradoresProyecto`. El script que lo produce es `docs/entregables-fuente/_datos/generar_md_datos.py`; al cambiar el modelo basta con volver a exportar el esquema y ejecutar el script.

| Indicador | Valor |
|---|---|
| Tablas | 70 |
| Columnas | 770 |
| Columnas con clave foránea | 196 |
| Índices (sin contar las claves primarias) | 202 |
| Migraciones aplicadas | 2 |

Convenciones comunes a casi todas las tablas (heredadas de `EntidadAuditable`): `Activo` (borrado lógico), `CreadoEn`, `CreadoPorId`, `ActualizadoEn` y `ActualizadoPorId`, que llena automáticamente el interceptor `ColumnasAuditoriaInterceptor`. Ninguna clave foránea borra en cascada; `LogActividades` y `DocumentoFirmas` son inmutables (disparador que impide UPDATE y DELETE).

Los módulos marcados como *reservado* forman parte del modelo ER v3 acordado con el CI²DT², pero el MVP aún no tiene pantallas para ellos; quedan disponibles para la hoja de ruta.

# Tablas por módulo
## Seguridad y acceso
| Tabla | Propósito | Columnas |
|---|---|---|
| `Usuarios` | Personas que usan la plataforma: datos personales, CvLAC, ORCID, aliado (externos), estado y hash de contraseña. | 19 |
| `Roles` | Catálogo de roles (Admin, Director, Coordinador, Investigador, Externo y roles reservados). | 7 |
| `UsuarioRoles` | Relación N:N entre usuarios y roles. | 6 |
| `RefreshTokens` | Tokens de renovación de sesión (solo se guarda su hash), con expiración y revocación. | 10 |
| `ConsentimientosDatos` | Aceptación de la política de tratamiento de datos por usuario y versión (P17). | 9 |
| `PoliticasTratamientoDatos` | Versiones de la política de tratamiento de datos y su URL. | 10 |
| `PreferenciasNotificacion` | Preferencias de canal de notificación por usuario (reservado). | 9 |
| `Visitas` | Registro de visitas al portal (reservado). | 18 |

## Organización
| Tabla | Propósito | Columnas |
|---|---|---|
| `Programas` | Los 5 programas estratégicos del CI²DT². | 7 |
| `ObjetivosEspecificos` | Objetivos específicos ordenables de cada programa (HU-06). | 8 |
| `ProgramaIntegrantes` | Vinculación de usuarios a programas con rol (Coordinador o Investigador) y vigencia por fechas. | 10 |
| `ProgramaAliados` | Aliados asociados a cada programa (HU-07). | 6 |
| `GruposInvestigacion` | Grupos de investigación asociables a proyectos. | 9 |

## Entorno empresarial
| Tabla | Propósito | Columnas |
|---|---|---|
| `Aliados` | Entidades aliadas (empresas, entidades públicas, universidades) con NIT, país y contacto. | 13 |
| `TiposAliado` | Catálogo de tipos de aliado. | 6 |

## Proyectos y flujo institucional
| Tabla | Propósito | Columnas |
|---|---|---|
| `Proyectos` | Entidad central: código, título, programa, tipo, estado, IP, fechas, moneda, presupuesto y porcentaje de avance. | 19 |
| `EstadosProyecto` | Catálogo de los 9 estados del ciclo de vida, con marca de estado final. | 8 |
| `TiposProyecto` | I+D+i, Reto empresarial, Consultoría y Tesis; marca si exige hitos fijos. | 7 |
| `ProyectoIntegrantes` | Equipo del proyecto con rol (IP, Co-investigador…) y vigencia. | 10 |
| `ProyectoAliados` | Aliados del proyecto. | 9 |
| `ProyectoAntecedentes` | Presentaciones anteriores del proyecto. | 13 |
| `ProyectoRevisiones` | Historial del flujo: etapa, decisión, estado anterior y nuevo, revisor y observaciones (HU-11, HU-12). | 13 |
| `ProyectoGrupos` | Grupos de investigación del proyecto. | 6 |
| `ProyectoProductos` | Productos esperados u obtenidos (reservado). | 13 |
| `ProyectoCierres` | Datos de cierre del proyecto (reservado). | 13 |
| `FuentesFinanciamiento` | Fuentes de financiación y contrapartidas: tipo, aporte, moneda, monto, equivalente en COP y estado (HU-10). | 14 |

## Convocatorias y postulaciones
| Tabla | Propósito | Columnas |
|---|---|---|
| `Convocatorias` | Catálogo de convocatorias con fechas de apertura y cierre, entidad, montos y términos de referencia (HU-15). | 15 |
| `TiposConvocatoria` | Catálogo de tipos de convocatoria (SGR, Minciencias, interna, internacional…). | 6 |
| `PropuestasConvocatoria` | Postulación de un proyecto a una convocatoria: radicación, id externo, MGA, fase y resultado (HU-16). | 19 |

## Cronograma y seguimiento
| Tabla | Propósito | Columnas |
|---|---|---|
| `Cronogramas` | Cronograma del proyecto, creado al aprobarlo. | 9 |
| `Hitos` | Hitos con tipo, fecha límite, responsable, días de alerta, estado y fecha de completado (HU-17). | 14 |
| `TiposHito` | Entregable, Informe, Reunión, Pago, Sprint y MVP. | 6 |
| `Avances` | Avances con porcentaje acumulado, descripción, hito relacionado y estado de validación (HU-19). | 18 |
| `AvancesAdjuntos` | Evidencias de los avances (archivo, tamaño, tipo y huella). | 8 |
| `AvanceValidaciones` | Validaciones y rechazos de avances por nivel (IP, Coordinador, Director) con observaciones (HU-20). | 13 |

## Documentos y auditoría
| Tabla | Propósito | Columnas |
|---|---|---|
| `Documentos` | Repositorio documental versionado con huella SHA-256 y entidad dueña (HU-21). | 15 |
| `TiposDocumento` | Catálogo de tipos de documento (acto administrativo, plan de trabajo, MGA, carta de compromiso…). | 6 |
| `DocumentoFirmas` | Registro de firmas de documentos (inmutable). | 8 |
| `LogActividades` | Auditoría inmutable de escrituras, accesos denegados e inicios de sesión con valores anteriores y nuevos (HU-28). | 12 |
| `ReportesGenerados` | Reportes generados (reservado). | 11 |

## Notificaciones
| Tabla | Propósito | Columnas |
|---|---|---|
| `Notificaciones` | Bandeja por usuario con referencia al recurso, lectura y estado del envío por correo con reintentos (HU-22, HU-23). | 18 |

## Asistente IA y agente de formulación
| Tabla | Propósito | Columnas |
|---|---|---|
| `FuentesConocimiento` | Fuentes de conocimiento del asistente (reservado; el índice se construye desde la base en memoria). | 15 |
| `BorradoresProyecto` | Borradores del agente de formulación por usuario: idea, convocatoria y metadatos del TDR. | 13 |
| `BorradorProyectoSecciones` | Secciones redactadas del borrador con estado y observaciones de la IA. | 12 |
| `BorradorProyectoMensajes` | Conversación del agente de formulación por borrador. | 8 |

## Formación, eventos y semilleros (reservado)
| Tabla | Propósito | Columnas |
|---|---|---|
| `Formaciones` | — | 23 |
| `TiposFormacion` | — | 6 |
| `Modalidades` | — | 6 |
| `FormacionDocentes` | — | 7 |
| `FormacionSesiones` | — | 11 |
| `Inscripciones` | — | 14 |
| `Asistencias` | — | 8 |
| `Calificaciones` | — | 10 |
| `Certificados` | — | 15 |
| `Eventos` | — | 16 |
| `TiposEvento` | — | 7 |
| `EventoAsistentes` | — | 13 |
| `Semilleros` | — | 8 |
| `SemilleroIntegrantes` | — | 13 |
| `TiposIntegranteSemillero` | — | 6 |

## Producción académica e indicadores (reservado)
| Tabla | Propósito | Columnas |
|---|---|---|
| `Publicaciones` | — | 13 |
| `TiposPublicacion` | — | 6 |
| `PublicacionAutores` | — | 7 |
| `PropiedadIntelectual` | — | 16 |
| `PropiedadIntelectualAutores` | — | 8 |
| `TrabajosGrado` | — | 15 |
| `TrabajoGradoJurados` | — | 9 |
| `Sustentaciones` | — | 11 |
| `Indicadores` | — | 13 |
| `IndicadorMediciones` | — | 11 |

# Detalle por tabla
## Usuarios
Personas que usan la plataforma: datos personales, CvLAC, ORCID, aliado (externos), estado y hash de contraseña.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Email` | nvarchar(150) | No |  |  |
| `PasswordHash` | nvarchar(200) | Sí |  |  |
| `Nombres` | nvarchar(100) | No |  |  |
| `Apellidos` | nvarchar(100) | No |  |  |
| `TipoDocumento` | nvarchar(10) | Sí |  |  |
| `NumeroDocumento` | nvarchar(30) | Sí |  |  |
| `Telefono` | nvarchar(30) | Sí |  |  |
| `Cargo` | nvarchar(100) | Sí |  |  |
| `Dependencia` | nvarchar(150) | Sí |  |  |
| `AliadoId` | int | Sí | FK | Aliados |
| `CvLacUrl` | nvarchar(300) | Sí |  |  |
| `Orcid` | nvarchar(30) | Sí |  |  |
| `ExpoPushToken` | nvarchar(200) | Sí |  |  |
| `TieneAcceso` | bit | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Usuarios_AliadoId` (AliadoId); `IX_Usuarios_CreadoPorId` (CreadoPorId); `IX_Usuarios_Email` (Email) único.

## Roles
Catálogo de roles (Admin, Director, Coordinador, Investigador, Externo y roles reservados).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(50) | No |  |  |
| `Descripcion` | nvarchar(200) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Roles_CreadoPorId` (CreadoPorId); `IX_Roles_Nombre` (Nombre) único.

## UsuarioRoles
Relación N:N entre usuarios y roles.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `UsuarioId` | int | No | PK | Usuarios |
| `RolId` | int | No | PK | Roles |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_UsuarioRoles_CreadoPorId` (CreadoPorId); `IX_UsuarioRoles_RolId` (RolId).

## RefreshTokens
Tokens de renovación de sesión (solo se guarda su hash), con expiración y revocación.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `UsuarioId` | int | No | FK | Usuarios |
| `TokenHash` | nvarchar(200) | No |  |  |
| `ExpiraEn` | datetime2 | No |  |  |
| `RevocadoEn` | datetime2 | Sí |  |  |
| `IpOrigen` | nvarchar(45) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_RefreshTokens_CreadoPorId` (CreadoPorId); `IX_RefreshTokens_TokenHash` (TokenHash) único; `IX_RefreshTokens_UsuarioId` (UsuarioId).

## ConsentimientosDatos
Aceptación de la política de tratamiento de datos por usuario y versión (P17).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | bigint | No | PK |  |
| `PoliticaId` | int | No | FK | PoliticasTratamientoDatos |
| `UsuarioId` | int | Sí | FK | Usuarios |
| `Correo` | nvarchar(150) | Sí |  |  |
| `Contexto` | nvarchar(20) | No |  |  |
| `Aceptado` | bit | No |  |  |
| `FechaAceptacion` | datetime2 | No |  |  |
| `IpOrigen` | nvarchar(45) | Sí |  |  |
| `HashEvidencia` | char | Sí |  |  |

Índices: `IX_ConsentimientosDatos_PoliticaId` (PoliticaId); `IX_ConsentimientosDatos_UsuarioId` (UsuarioId).

## PoliticasTratamientoDatos
Versiones de la política de tratamiento de datos y su URL.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Version` | nvarchar(10) | No |  |  |
| `TextoUrl` | nvarchar(400) | No |  |  |
| `HashTexto` | char | Sí |  |  |
| `VigenteDesde` | date | No |  |  |
| `VigenteHasta` | date | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_PoliticasTratamientoDatos_CreadoPorId` (CreadoPorId).

## PreferenciasNotificacion
Preferencias de canal de notificación por usuario (reservado).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `UsuarioId` | int | No | FK | Usuarios |
| `Tipo` | nvarchar(40) | No |  |  |
| `RecibirEmail` | bit | No |  |  |
| `RecibirPush` | bit | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_PreferenciasNotificacion_CreadoPorId` (CreadoPorId); `IX_PreferenciasNotificacion_UsuarioId` (UsuarioId).

## Visitas
Registro de visitas al portal (reservado).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ConsentimientoId` | bigint | No | FK | ConsentimientosDatos |
| `UsuarioId` | int | Sí | FK | Usuarios |
| `RegistradaPorId` | int | Sí | FK | Usuarios |
| `Identificacion` | nvarchar(30) | No |  |  |
| `NombreCompleto` | nvarchar(200) | No |  |  |
| `Correo` | nvarchar(150) | Sí |  |  |
| `Celular` | nvarchar(30) | Sí |  |  |
| `Dependencia` | nvarchar(150) | Sí |  |  |
| `Cargo` | nvarchar(100) | Sí |  |  |
| `MotivoVisita` | nvarchar(300) | No |  |  |
| `FechaHoraEntrada` | datetime2 | No |  |  |
| `FechaHoraSalida` | datetime2 | Sí |  |  |
| `MinutosPermanencia` | int | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Visitas_ConsentimientoId` (ConsentimientoId); `IX_Visitas_CreadoPorId` (CreadoPorId); `IX_Visitas_FechaHoraEntrada` (FechaHoraEntrada); `IX_Visitas_RegistradaPorId` (RegistradaPorId); `IX_Visitas_UsuarioId` (UsuarioId).

## Programas
Los 5 programas estratégicos del CI²DT².
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(150) | No |  |  |
| `Descripcion` | nvarchar(max) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Programas_CreadoPorId` (CreadoPorId).

## ObjetivosEspecificos
Objetivos específicos ordenables de cada programa (HU-06).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProgramaId` | int | No | FK | Programas |
| `Descripcion` | nvarchar(max) | Sí |  |  |
| `Orden` | int | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_ObjetivosEspecificos_CreadoPorId` (CreadoPorId); `IX_ObjetivosEspecificos_ProgramaId` (ProgramaId).

## ProgramaIntegrantes
Vinculación de usuarios a programas con rol (Coordinador o Investigador) y vigencia por fechas.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProgramaId` | int | No | FK | Programas |
| `UsuarioId` | int | No | FK | Usuarios |
| `RolEnPrograma` | nvarchar(30) | No |  |  |
| `FechaInicio` | date | Sí |  |  |
| `FechaFin` | date | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_ProgramaIntegrantes_CreadoPorId` (CreadoPorId); `IX_ProgramaIntegrantes_ProgramaId` (ProgramaId); `IX_ProgramaIntegrantes_UsuarioId` (UsuarioId).

## ProgramaAliados
Aliados asociados a cada programa (HU-07).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `ProgramaId` | int | No | PK | Programas |
| `AliadoId` | int | No | PK | Aliados |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_ProgramaAliados_AliadoId` (AliadoId); `IX_ProgramaAliados_CreadoPorId` (CreadoPorId).

## GruposInvestigacion
Grupos de investigación asociables a proyectos.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProgramaId` | int | No | FK | Programas |
| `Nombre` | nvarchar(150) | No |  |  |
| `CodigoGrupLac` | nvarchar(30) | Sí |  |  |
| `CategoriaMinciencias` | nvarchar(10) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_GruposInvestigacion_CreadoPorId` (CreadoPorId); `IX_GruposInvestigacion_ProgramaId` (ProgramaId).

## Aliados
Entidades aliadas (empresas, entidades públicas, universidades) con NIT, país y contacto.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `TipoAliadoId` | int | No | FK | TiposAliado |
| `Nombre` | nvarchar(200) | No |  |  |
| `Nit` | nvarchar(30) | Sí |  |  |
| `Pais` | nvarchar(60) | Sí |  |  |
| `Ciudad` | nvarchar(80) | Sí |  |  |
| `Sector` | nvarchar(80) | Sí |  |  |
| `RepresentanteLegal` | nvarchar(150) | Sí |  |  |
| `Email` | nvarchar(150) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Aliados_CreadoPorId` (CreadoPorId); `IX_Aliados_TipoAliadoId` (TipoAliadoId).

## TiposAliado
Catálogo de tipos de aliado.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(60) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_TiposAliado_CreadoPorId` (CreadoPorId).

## Proyectos
Entidad central: código, título, programa, tipo, estado, IP, fechas, moneda, presupuesto y porcentaje de avance.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Codigo` | nvarchar(30) | Sí |  |  |
| `Titulo` | nvarchar(300) | No |  |  |
| `Resumen` | nvarchar(max) | Sí |  |  |
| `ProgramaId` | int | No | FK | Programas |
| `TipoProyectoId` | int | No | FK | TiposProyecto |
| `EstadoId` | int | No | FK | EstadosProyecto |
| `InvestigadorPrincipalId` | int | No | FK | Usuarios |
| `FechaInicio` | date | Sí |  |  |
| `FechaFin` | date | Sí |  |  |
| `PorcentajeAvance` | decimal(5,2) | Sí |  |  |
| `Moneda` | char | Sí |  |  |
| `PresupuestoTotal` | decimal(18,2) | Sí |  |  |
| `TasaCambio` | decimal(18,4) | Sí |  |  |
| `PresupuestoTotalCop` | decimal(18,2) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Proyectos_Codigo` (Codigo) único; `IX_Proyectos_CreadoPorId` (CreadoPorId); `IX_Proyectos_EstadoId` (EstadoId); `IX_Proyectos_InvestigadorPrincipalId` (InvestigadorPrincipalId); `IX_Proyectos_ProgramaId` (ProgramaId); `IX_Proyectos_TipoProyectoId` (TipoProyectoId).

## EstadosProyecto
Catálogo de los 9 estados del ciclo de vida, con marca de estado final.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(40) | No |  |  |
| `Orden` | int | Sí |  |  |
| `EsFinal` | bit | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_EstadosProyecto_CreadoPorId` (CreadoPorId).

## TiposProyecto
I+D+i, Reto empresarial, Consultoría y Tesis; marca si exige hitos fijos.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(60) | No |  |  |
| `RequiereHitosFijos` | bit | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_TiposProyecto_CreadoPorId` (CreadoPorId).

## ProyectoIntegrantes
Equipo del proyecto con rol (IP, Co-investigador…) y vigencia.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProyectoId` | int | No | FK | Proyectos |
| `UsuarioId` | int | No | FK | Usuarios |
| `RolEnProyecto` | nvarchar(30) | No |  |  |
| `FechaInicio` | date | Sí |  |  |
| `FechaFin` | date | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_ProyectoIntegrantes_CreadoPorId` (CreadoPorId); `IX_ProyectoIntegrantes_ProyectoId` (ProyectoId); `IX_ProyectoIntegrantes_UsuarioId` (UsuarioId).

## ProyectoAliados
Aliados del proyecto.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProyectoId` | int | No | FK | Proyectos |
| `AliadoId` | int | No | FK | Aliados |
| `RolAliado` | nvarchar(30) | Sí |  |  |
| `CartaCompromisoDocId` | int | Sí | FK | Documentos |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_ProyectoAliados_AliadoId` (AliadoId); `IX_ProyectoAliados_CartaCompromisoDocId` (CartaCompromisoDocId); `IX_ProyectoAliados_CreadoPorId` (CreadoPorId); `IX_ProyectoAliados_ProyectoId` (ProyectoId).

## ProyectoAntecedentes
Presentaciones anteriores del proyecto.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProyectoId` | int | No | FK | Proyectos |
| `ConvocatoriaId` | int | Sí | FK | Convocatorias |
| `NombreConvocatoria` | nvarchar(200) | No |  |  |
| `Anio` | int | Sí |  |  |
| `Resultado` | nvarchar(30) | Sí |  |  |
| `Puntaje` | decimal(6,2) | Sí |  |  |
| `EstadoBanco` | nvarchar(30) | Sí |  |  |
| `Observaciones` | nvarchar(max) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_ProyectoAntecedentes_ConvocatoriaId` (ConvocatoriaId); `IX_ProyectoAntecedentes_CreadoPorId` (CreadoPorId); `IX_ProyectoAntecedentes_ProyectoId` (ProyectoId).

## ProyectoRevisiones
Historial del flujo: etapa, decisión, estado anterior y nuevo, revisor y observaciones (HU-11, HU-12).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProyectoId` | int | No | FK | Proyectos |
| `RevisorId` | int | No | FK | Usuarios |
| `Etapa` | nvarchar(30) | No |  |  |
| `Decision` | nvarchar(20) | No |  |  |
| `EstadoAnteriorId` | int | Sí | FK | EstadosProyecto |
| `EstadoNuevoId` | int | No | FK | EstadosProyecto |
| `Observaciones` | nvarchar(max) | Sí |  |  |
| `Fecha` | datetime2 | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_ProyectoRevisiones_CreadoPorId` (CreadoPorId); `IX_ProyectoRevisiones_EstadoAnteriorId` (EstadoAnteriorId); `IX_ProyectoRevisiones_EstadoNuevoId` (EstadoNuevoId); `IX_ProyectoRevisiones_ProyectoId` (ProyectoId); `IX_ProyectoRevisiones_RevisorId` (RevisorId).

## ProyectoGrupos
Grupos de investigación del proyecto.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `ProyectoId` | int | No | PK | Proyectos |
| `GrupoId` | int | No | PK | GruposInvestigacion |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_ProyectoGrupos_CreadoPorId` (CreadoPorId); `IX_ProyectoGrupos_GrupoId` (GrupoId).

## ProyectoProductos
Productos esperados u obtenidos (reservado).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProyectoId` | int | No | FK | Proyectos |
| `TipoProducto` | nvarchar(30) | No |  |  |
| `Descripcion` | nvarchar(300) | Sí |  |  |
| `Estado` | nvarchar(20) | No |  |  |
| `FechaCompromiso` | date | Sí |  |  |
| `PublicacionId` | int | Sí | FK | Publicaciones |
| `PropiedadIntelectualId` | int | Sí | FK | PropiedadIntelectual |
| `DocumentoId` | int | Sí | FK | Documentos |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_ProyectoProductos_CreadoPorId` (CreadoPorId); `IX_ProyectoProductos_DocumentoId` (DocumentoId); `IX_ProyectoProductos_PropiedadIntelectualId` (PropiedadIntelectualId); `IX_ProyectoProductos_ProyectoId` (ProyectoId); `IX_ProyectoProductos_PublicacionId` (PublicacionId).

## ProyectoCierres
Datos de cierre del proyecto (reservado).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProyectoId` | int | No | FK | Proyectos |
| `InformeTecnicoDocId` | int | Sí | FK | Documentos |
| `InformeFinancieroDocId` | int | Sí | FK | Documentos |
| `FechaRadicacion` | date | Sí |  |  |
| `ConceptoComite` | nvarchar(20) | Sí |  |  |
| `ActaComiteDocId` | int | Sí | FK | Documentos |
| `PazYSalvoDocId` | int | Sí | FK | Documentos |
| `FechaPazYSalvo` | date | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_ProyectoCierres_ActaComiteDocId` (ActaComiteDocId); `IX_ProyectoCierres_CreadoPorId` (CreadoPorId); `IX_ProyectoCierres_InformeFinancieroDocId` (InformeFinancieroDocId); `IX_ProyectoCierres_InformeTecnicoDocId` (InformeTecnicoDocId); `IX_ProyectoCierres_PazYSalvoDocId` (PazYSalvoDocId); `IX_ProyectoCierres_ProyectoId` (ProyectoId) único.

## FuentesFinanciamiento
Fuentes de financiación y contrapartidas: tipo, aporte, moneda, monto, equivalente en COP y estado (HU-10).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProyectoId` | int | No | FK | Proyectos |
| `AliadoId` | int | Sí | FK | Aliados |
| `TipoFuente` | nvarchar(30) | Sí |  |  |
| `TipoAporte` | nvarchar(10) | Sí |  |  |
| `Moneda` | char | Sí |  |  |
| `Monto` | decimal(18,2) | Sí |  |  |
| `TasaCambio` | decimal(18,4) | Sí |  |  |
| `MontoCop` | decimal(18,2) | Sí |  |  |
| `Estado` | nvarchar(20) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_FuentesFinanciamiento_AliadoId` (AliadoId); `IX_FuentesFinanciamiento_CreadoPorId` (CreadoPorId); `IX_FuentesFinanciamiento_ProyectoId` (ProyectoId).

## Convocatorias
Catálogo de convocatorias con fechas de apertura y cierre, entidad, montos y términos de referencia (HU-15).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(250) | No |  |  |
| `Numero` | nvarchar(30) | Sí |  |  |
| `TipoConvocatoriaId` | int | No | FK | TiposConvocatoria |
| `EntidadConvocanteId` | int | Sí | FK | Aliados |
| `Plataforma` | nvarchar(50) | No |  |  |
| `Url` | nvarchar(400) | Sí |  |  |
| `FechaApertura` | date | Sí |  |  |
| `FechaCierre` | date | Sí |  |  |
| `Moneda` | char | Sí |  |  |
| `MontoMaximo` | decimal(18,2) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Convocatorias_CreadoPorId` (CreadoPorId); `IX_Convocatorias_EntidadConvocanteId` (EntidadConvocanteId); `IX_Convocatorias_TipoConvocatoriaId` (TipoConvocatoriaId).

## TiposConvocatoria
Catálogo de tipos de convocatoria (SGR, Minciencias, interna, internacional…).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(60) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_TiposConvocatoria_CreadoPorId` (CreadoPorId).

## PropuestasConvocatoria
Postulación de un proyecto a una convocatoria: radicación, id externo, MGA, fase y resultado (HU-16).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProyectoId` | int | No | FK | Proyectos |
| `ConvocatoriaId` | int | No | FK | Convocatorias |
| `FechaPresentacion` | date | Sí |  |  |
| `IdPostulacionExterna` | nvarchar(60) | Sí |  |  |
| `CodigoMga` | nvarchar(30) | Sí |  |  |
| `MontoSolicitado` | decimal(18,2) | Sí |  |  |
| `Moneda` | char | Sí |  |  |
| `TasaCambioEstimada` | decimal(18,4) | Sí |  |  |
| `MontoSolicitadoCop` | decimal(18,2) | Sí |  |  |
| `Resultado` | nvarchar(20) | Sí |  |  |
| `Puntaje` | decimal(6,2) | Sí |  |  |
| `FaseExterna` | nvarchar(40) | Sí |  |  |
| `FechaResultado` | date | Sí |  |  |
| `ComprobanteDocId` | int | Sí | FK | Documentos |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_PropuestasConvocatoria_ComprobanteDocId` (ComprobanteDocId); `IX_PropuestasConvocatoria_ConvocatoriaId` (ConvocatoriaId); `IX_PropuestasConvocatoria_CreadoPorId` (CreadoPorId); `IX_PropuestasConvocatoria_ProyectoId` (ProyectoId).

## Cronogramas
Cronograma del proyecto, creado al aprobarlo.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(150) | No |  |  |
| `ProyectoId` | int | Sí | FK | Proyectos |
| `FormacionId` | int | Sí | FK | Formaciones |
| `EventoId` | int | Sí | FK | Eventos |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Cronogramas_CreadoPorId` (CreadoPorId); `IX_Cronogramas_EventoId` (EventoId); `IX_Cronogramas_FormacionId` (FormacionId); `IX_Cronogramas_ProyectoId` (ProyectoId).

## Hitos
Hitos con tipo, fecha límite, responsable, días de alerta, estado y fecha de completado (HU-17).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `CronogramaId` | int | No | FK | Cronogramas |
| `TipoHitoId` | int | No | FK | TiposHito |
| `Titulo` | nvarchar(200) | No |  |  |
| `FechaLimite` | date | No |  |  |
| `AlertarDias` | int | Sí |  |  |
| `ResponsableId` | int | Sí | FK | Usuarios |
| `Estado` | nvarchar(15) | No |  |  |
| `FechaCompletado` | date | Sí |  |  |
| `Orden` | int | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Hitos_CreadoPorId` (CreadoPorId); `IX_Hitos_CronogramaId` (CronogramaId); `IX_Hitos_FechaLimite_Estado` (FechaLimite, Estado); `IX_Hitos_ResponsableId` (ResponsableId); `IX_Hitos_TipoHitoId` (TipoHitoId).

## TiposHito
Entregable, Informe, Reunión, Pago, Sprint y MVP.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(60) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_TiposHito_CreadoPorId` (CreadoPorId).

## Avances
Avances con porcentaje acumulado, descripción, hito relacionado y estado de validación (HU-19).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProyectoId` | int | No | FK | Proyectos |
| `HitoId` | int | Sí | FK | Hitos |
| `AutorId` | int | No | FK | Usuarios |
| `Titulo` | nvarchar(200) | No |  |  |
| `Descripcion` | nvarchar(max) | Sí |  |  |
| `PorcentajeAvance` | decimal(5,2) | Sí |  |  |
| `OrigenRegistro` | nvarchar(10) | Sí |  |  |
| `Latitud` | decimal(9,6) | Sí |  |  |
| `Longitud` | decimal(9,6) | Sí |  |  |
| `PrecisionGpsM` | decimal(7,2) | Sí |  |  |
| `FechaCaptura` | datetime2 | Sí |  |  |
| `IdCliente` | uniqueidentifier | Sí |  |  |
| `EstadoValidacion` | nvarchar(15) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Avances_AutorId` (AutorId); `IX_Avances_CreadoPorId` (CreadoPorId); `IX_Avances_HitoId` (HitoId); `IX_Avances_IdCliente` (IdCliente) único; `IX_Avances_ProyectoId_FechaCaptura` (ProyectoId, FechaCaptura).

## AvancesAdjuntos
Evidencias de los avances (archivo, tamaño, tipo y huella).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `AvanceId` | int | No | FK | Avances |
| `UrlArchivo` | nvarchar(400) | No |  |  |
| `TipoMime` | nvarchar(60) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_AvancesAdjuntos_AvanceId` (AvanceId); `IX_AvancesAdjuntos_CreadoPorId` (CreadoPorId).

## AvanceValidaciones
Validaciones y rechazos de avances por nivel (IP, Coordinador, Director) con observaciones (HU-20).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `AvanceId` | int | No | FK | Avances |
| `ValidadorId` | int | No | FK | Usuarios |
| `RolValidador` | nvarchar(15) | No |  |  |
| `Periodo` | char | Sí |  |  |
| `Resultado` | nvarchar(15) | Sí |  |  |
| `PuntajeRubrica` | decimal(5,2) | Sí |  |  |
| `Observaciones` | nvarchar(max) | Sí |  |  |
| `Fecha` | datetime2 | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_AvanceValidaciones_AvanceId` (AvanceId); `IX_AvanceValidaciones_CreadoPorId` (CreadoPorId); `IX_AvanceValidaciones_ValidadorId` (ValidadorId).

## Documentos
Repositorio documental versionado con huella SHA-256 y entidad dueña (HU-21).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `TipoDocumentoId` | int | No | FK | TiposDocumento |
| `EntidadTipo` | nvarchar(40) | Sí |  |  |
| `EntidadId` | int | Sí |  |  |
| `NombreArchivo` | nvarchar(200) | No |  |  |
| `UrlArchivo` | nvarchar(400) | No |  |  |
| `HashSha256` | char | No |  |  |
| `Version` | int | No |  |  |
| `EsPublico` | bit | No |  |  |
| `SubidoPorId` | int | No | FK | Usuarios |
| `FechaSubida` | datetime2 | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Documentos_CreadoPorId` (CreadoPorId); `IX_Documentos_EntidadTipo_EntidadId` (EntidadTipo, EntidadId); `IX_Documentos_SubidoPorId` (SubidoPorId); `IX_Documentos_TipoDocumentoId` (TipoDocumentoId).

## TiposDocumento
Catálogo de tipos de documento (acto administrativo, plan de trabajo, MGA, carta de compromiso…).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(80) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_TiposDocumento_CreadoPorId` (CreadoPorId).

## DocumentoFirmas
Registro de firmas de documentos (inmutable).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | bigint | No | PK |  |
| `DocumentoId` | int | No | FK | Documentos |
| `FirmanteId` | int | No | FK | Usuarios |
| `RolFirmante` | nvarchar(40) | No |  |  |
| `HashDocumento` | char | No |  |  |
| `IpFirma` | nvarchar(45) | Sí |  |  |
| `FechaFirma` | datetime2 | No |  |  |
| `HashEncadenado` | char | Sí |  |  |

Índices: `IX_DocumentoFirmas_DocumentoId` (DocumentoId); `IX_DocumentoFirmas_FirmanteId` (FirmanteId).

## LogActividades
Auditoría inmutable de escrituras, accesos denegados e inicios de sesión con valores anteriores y nuevos (HU-28).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | bigint | No | PK |  |
| `UsuarioId` | int | Sí | FK | Usuarios |
| `IpOrigen` | nvarchar(45) | Sí |  |  |
| `Recurso` | nvarchar(60) | No |  |  |
| `RecursoId` | nvarchar(40) | Sí |  |  |
| `Accion` | nvarchar(10) | No |  |  |
| `Ruta` | nvarchar(300) | Sí |  |  |
| `EstadoHttp` | int | Sí |  |  |
| `ValoresAnteriores` | nvarchar(max) | Sí |  |  |
| `ValoresNuevos` | nvarchar(max) | Sí |  |  |
| `FechaUtc` | datetime2 | No |  |  |
| `HashEncadenado` | char | Sí |  |  |

Índices: `IX_LogActividades_Recurso_RecursoId` (Recurso, RecursoId); `IX_LogActividades_UsuarioId_FechaUtc` (UsuarioId, FechaUtc).

## ReportesGenerados
Reportes generados (reservado).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProgramaId` | int | Sí | FK | Programas |
| `GeneradoPorId` | int | No | FK | Usuarios |
| `DocumentoId` | int | Sí | FK | Documentos |
| `Tipo` | nvarchar(40) | No |  |  |
| `Periodo` | nvarchar(7) | Sí |  |  |
| `Formato` | nvarchar(5) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_ReportesGenerados_CreadoPorId` (CreadoPorId); `IX_ReportesGenerados_DocumentoId` (DocumentoId); `IX_ReportesGenerados_GeneradoPorId` (GeneradoPorId); `IX_ReportesGenerados_ProgramaId` (ProgramaId).

## Notificaciones
Bandeja por usuario con referencia al recurso, lectura y estado del envío por correo con reintentos (HU-22, HU-23).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `UsuarioId` | int | No | FK | Usuarios |
| `Tipo` | nvarchar(40) | No |  |  |
| `Titulo` | nvarchar(200) | No |  |  |
| `Mensaje` | nvarchar(max) | No |  |  |
| `ReferenciaTipo` | nvarchar(40) | Sí |  |  |
| `ReferenciaId` | int | Sí |  |  |
| `Leida` | bit | No |  |  |
| `EnviadaPush` | bit | No |  |  |
| `FechaEnvioPush` | datetime2 | Sí |  |  |
| `EnviadaEmail` | bit | No |  |  |
| `FechaEnvioEmail` | datetime2 | Sí |  |  |
| `Intentos` | int | Sí |  |  |
| `UltimoError` | nvarchar(300) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Notificaciones_CreadoPorId` (CreadoPorId); `IX_Notificaciones_UsuarioId_Leida` (UsuarioId, Leida).

## FuentesConocimiento
Fuentes de conocimiento del asistente (reservado; el índice se construye desde la base en memoria).
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `DocumentoId` | int | Sí | FK | Documentos |
| `Titulo` | nvarchar(250) | No |  |  |
| `TipoFuente` | nvarchar(20) | Sí |  |  |
| `EntidadTipo` | nvarchar(40) | Sí |  |  |
| `EntidadId` | int | Sí |  |  |
| `EsPublica` | bit | No |  |  |
| `HashContenido` | char | Sí |  |  |
| `EstadoIndexacion` | nvarchar(12) | Sí |  |  |
| `IdVectorStore` | nvarchar(100) | Sí |  |  |
| `FechaIndexacion` | datetime2 | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_FuentesConocimiento_CreadoPorId` (CreadoPorId); `IX_FuentesConocimiento_DocumentoId` (DocumentoId); `IX_FuentesConocimiento_EntidadTipo_EntidadId` (EntidadTipo, EntidadId).

## BorradoresProyecto
Borradores del agente de formulación por usuario: idea, convocatoria y metadatos del TDR.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `UsuarioId` | int | No | FK | Usuarios |
| `TituloTentativo` | nvarchar(300) | No |  |  |
| `ProgramaId` | int | Sí | FK | Programas |
| `LineaInvestigacion` | nvarchar(200) | Sí |  |  |
| `ConvocatoriaNombre` | nvarchar(250) | Sí |  |  |
| `ConvocatoriaMetadataJson` | nvarchar(max) | Sí |  |  |
| `DocumentoTdrId` | int | Sí | FK | Documentos |
| `EstadoAvance` | nvarchar(30) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_BorradoresProyecto_CreadoPorId` (CreadoPorId); `IX_BorradoresProyecto_DocumentoTdrId` (DocumentoTdrId); `IX_BorradoresProyecto_ProgramaId` (ProgramaId); `IX_BorradoresProyecto_UsuarioId` (UsuarioId).

## BorradorProyectoSecciones
Secciones redactadas del borrador con estado y observaciones de la IA.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `BorradorProyectoId` | int | No | FK | BorradoresProyecto |
| `CodigoSeccion` | nvarchar(50) | No |  |  |
| `TituloSeccion` | nvarchar(150) | No |  |  |
| `Contenido` | nvarchar(max) | No |  |  |
| `Orden` | int | No |  |  |
| `Estado` | nvarchar(30) | No |  |  |
| `ObservacionesIA` | nvarchar(max) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_BorradorProyectoSecciones_BorradorProyectoId_CodigoSeccion` (BorradorProyectoId, CodigoSeccion) único; `IX_BorradorProyectoSecciones_CreadoPorId` (CreadoPorId).

## BorradorProyectoMensajes
Conversación del agente de formulación por borrador.
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | bigint | No | PK |  |
| `BorradorProyectoId` | int | No | FK | BorradoresProyecto |
| `Rol` | nvarchar(20) | No |  |  |
| `Texto` | nvarchar(max) | No |  |  |
| `TipoMensaje` | nvarchar(30) | No |  |  |
| `SeccionDestino` | nvarchar(50) | Sí |  |  |
| `MetadatosJson` | nvarchar(max) | Sí |  |  |
| `FechaUtc` | datetime2 | No |  |  |

Índices: `IX_BorradorProyectoMensajes_BorradorProyectoId` (BorradorProyectoId).

## Formaciones
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProgramaId` | int | No | FK | Programas |
| `TipoFormacionId` | int | No | FK | TiposFormacion |
| `ModalidadId` | int | No | FK | Modalidades |
| `Nombre` | nvarchar(200) | No |  |  |
| `IntensidadHoras` | int | Sí |  |  |
| `ValorMatricula` | decimal(18,2) | Sí |  |  |
| `CupoMaximo` | int | Sí |  |  |
| `PuntoEquilibrio` | int | Sí |  |  |
| `MetaFinancieraCop` | decimal(18,2) | Sí |  |  |
| `FechaInicioInscripcion` | date | Sí |  |  |
| `FechaFinInscripcion` | date | Sí |  |  |
| `FechaInicio` | date | Sí |  |  |
| `FechaFin` | date | Sí |  |  |
| `AsistenciaMinimaPct` | decimal(5,2) | Sí |  |  |
| `NotaMinima` | decimal(4,2) | Sí |  |  |
| `Estado` | nvarchar(25) | No |  |  |
| `AutorizadaPorId` | int | Sí | FK | Usuarios |
| `FechaAutorizacion` | date | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Formaciones_AutorizadaPorId` (AutorizadaPorId); `IX_Formaciones_CreadoPorId` (CreadoPorId); `IX_Formaciones_ModalidadId` (ModalidadId); `IX_Formaciones_ProgramaId` (ProgramaId); `IX_Formaciones_TipoFormacionId` (TipoFormacionId).

## TiposFormacion
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(60) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_TiposFormacion_CreadoPorId` (CreadoPorId).

## Modalidades
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(30) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Modalidades_CreadoPorId` (CreadoPorId).

## FormacionDocentes
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `FormacionId` | int | No | FK | Formaciones |
| `DocenteId` | int | No | FK | Usuarios |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_FormacionDocentes_CreadoPorId` (CreadoPorId); `IX_FormacionDocentes_DocenteId` (DocenteId); `IX_FormacionDocentes_FormacionId` (FormacionId).

## FormacionSesiones
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `FormacionId` | int | No | FK | Formaciones |
| `DocenteId` | int | Sí | FK | Usuarios |
| `Fecha` | date | No |  |  |
| `HoraInicio` | time | Sí |  |  |
| `HoraFin` | time | Sí |  |  |
| `Tema` | nvarchar(200) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_FormacionSesiones_CreadoPorId` (CreadoPorId); `IX_FormacionSesiones_DocenteId` (DocenteId); `IX_FormacionSesiones_FormacionId` (FormacionId).

## Inscripciones
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `FormacionId` | int | No | FK | Formaciones |
| `UsuarioId` | int | No | FK | Usuarios |
| `ConsentimientoId` | bigint | Sí | FK | ConsentimientosDatos |
| `Estado` | nvarchar(15) | No |  |  |
| `ValorPagado` | decimal(18,2) | Sí |  |  |
| `SoportePagoDocId` | int | Sí | FK | Documentos |
| `PorcentajeAsistencia` | decimal(5,2) | Sí |  |  |
| `NotaFinal` | decimal(4,2) | Sí |  |  |
| `HabilitadoCertificacion` | bit | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Inscripciones_ConsentimientoId` (ConsentimientoId); `IX_Inscripciones_CreadoPorId` (CreadoPorId); `IX_Inscripciones_FormacionId_UsuarioId` (FormacionId, UsuarioId) único; `IX_Inscripciones_SoportePagoDocId` (SoportePagoDocId); `IX_Inscripciones_UsuarioId` (UsuarioId).

## Asistencias
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `SesionId` | int | No | FK | FormacionSesiones |
| `InscripcionId` | int | No | FK | Inscripciones |
| `Presente` | bit | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Asistencias_CreadoPorId` (CreadoPorId); `IX_Asistencias_InscripcionId` (InscripcionId); `IX_Asistencias_SesionId` (SesionId).

## Calificaciones
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `InscripcionId` | int | No | FK | Inscripciones |
| `Actividad` | nvarchar(150) | No |  |  |
| `Nota` | decimal(4,2) | No |  |  |
| `PesoPct` | decimal(5,2) | Sí |  |  |
| `Fecha` | date | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Calificaciones_CreadoPorId` (CreadoPorId); `IX_Calificaciones_InscripcionId` (InscripcionId).

## Certificados
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `InscripcionId` | int | No | FK | Inscripciones |
| `CodigoVerificacion` | nvarchar(40) | Sí |  |  |
| `HashCertificado` | char | Sí |  |  |
| `TxHashBlockchain` | nvarchar(100) | Sí |  |  |
| `Estado` | nvarchar(20) | No |  |  |
| `FechaEmision` | datetime2 | Sí |  |  |
| `UrlVerificacion` | nvarchar(400) | Sí |  |  |
| `FirmaDirectorId` | int | Sí | FK | Usuarios |
| `FirmaCoordinadorId` | int | Sí | FK | Usuarios |
| `EnviadoEmail` | bit | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Certificados_CodigoVerificacion` (CodigoVerificacion) único; `IX_Certificados_CreadoPorId` (CreadoPorId); `IX_Certificados_FirmaCoordinadorId` (FirmaCoordinadorId); `IX_Certificados_FirmaDirectorId` (FirmaDirectorId); `IX_Certificados_InscripcionId` (InscripcionId) único.

## Eventos
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProgramaId` | int | Sí | FK | Programas |
| `TipoEventoId` | int | No | FK | TiposEvento |
| `ModalidadId` | int | Sí | FK | Modalidades |
| `ResponsableLogisticaId` | int | Sí | FK | Usuarios |
| `Nombre` | nvarchar(200) | No |  |  |
| `FechaInicio` | datetime2 | Sí |  |  |
| `FechaFin` | datetime2 | Sí |  |  |
| `Lugar` | nvarchar(200) | Sí |  |  |
| `CupoMaximo` | int | Sí |  |  |
| `Agenda` | nvarchar(max) | Sí |  |  |
| `Estado` | nvarchar(15) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Eventos_CreadoPorId` (CreadoPorId); `IX_Eventos_ModalidadId` (ModalidadId); `IX_Eventos_ProgramaId` (ProgramaId); `IX_Eventos_ResponsableLogisticaId` (ResponsableLogisticaId); `IX_Eventos_TipoEventoId` (TipoEventoId).

## TiposEvento
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(60) | No |  |  |
| `DuracionMinutosDefecto` | int | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_TiposEvento_CreadoPorId` (CreadoPorId).

## EventoAsistentes
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `EventoId` | int | No | FK | Eventos |
| `UsuarioId` | int | No | FK | Usuarios |
| `AliadoId` | int | Sí | FK | Aliados |
| `ConsentimientoId` | bigint | Sí | FK | ConsentimientosDatos |
| `Cargo` | nvarchar(100) | Sí |  |  |
| `Estado` | nvarchar(15) | No |  |  |
| `HoraRegistro` | datetime2 | Sí |  |  |
| `Retroalimentacion` | nvarchar(max) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_EventoAsistentes_AliadoId` (AliadoId); `IX_EventoAsistentes_ConsentimientoId` (ConsentimientoId); `IX_EventoAsistentes_CreadoPorId` (CreadoPorId); `IX_EventoAsistentes_EventoId` (EventoId); `IX_EventoAsistentes_UsuarioId` (UsuarioId).

## Semilleros
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProgramaId` | int | No | FK | Programas |
| `CoordinadorId` | int | Sí | FK | Usuarios |
| `Nombre` | nvarchar(150) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Semilleros_CoordinadorId` (CoordinadorId); `IX_Semilleros_CreadoPorId` (CreadoPorId); `IX_Semilleros_ProgramaId` (ProgramaId).

## SemilleroIntegrantes
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `SemilleroId` | int | No | FK | Semilleros |
| `UsuarioId` | int | No | FK | Usuarios |
| `TipoIntegranteId` | int | No | FK | TiposIntegranteSemillero |
| `ProyectoId` | int | Sí | FK | Proyectos |
| `EstadoAprobacion` | nvarchar(15) | Sí |  |  |
| `AprobadoPorId` | int | Sí | FK | Usuarios |
| `FechaIngreso` | date | Sí |  |  |
| `FechaSalida` | date | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_SemilleroIntegrantes_AprobadoPorId` (AprobadoPorId); `IX_SemilleroIntegrantes_CreadoPorId` (CreadoPorId); `IX_SemilleroIntegrantes_ProyectoId` (ProyectoId); `IX_SemilleroIntegrantes_SemilleroId` (SemilleroId); `IX_SemilleroIntegrantes_TipoIntegranteId` (TipoIntegranteId); `IX_SemilleroIntegrantes_UsuarioId` (UsuarioId).

## TiposIntegranteSemillero
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(40) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_TiposIntegranteSemillero_CreadoPorId` (CreadoPorId).

## Publicaciones
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProgramaId` | int | Sí | FK | Programas |
| `ProyectoId` | int | Sí | FK | Proyectos |
| `TipoPublicacionId` | int | No | FK | TiposPublicacion |
| `Titulo` | nvarchar(400) | No |  |  |
| `Revista` | nvarchar(200) | Sí |  |  |
| `Anio` | int | Sí |  |  |
| `Doi` | nvarchar(100) | Sí |  |  |
| `EsIndexada` | bit | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Publicaciones_CreadoPorId` (CreadoPorId); `IX_Publicaciones_ProgramaId` (ProgramaId); `IX_Publicaciones_ProyectoId` (ProyectoId); `IX_Publicaciones_TipoPublicacionId` (TipoPublicacionId).

## TiposPublicacion
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `Nombre` | nvarchar(60) | No |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_TiposPublicacion_CreadoPorId` (CreadoPorId).

## PublicacionAutores
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `PublicacionId` | int | No | PK | Publicaciones |
| `UsuarioId` | int | No | PK | Usuarios |
| `Orden` | int | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_PublicacionAutores_CreadoPorId` (CreadoPorId); `IX_PublicacionAutores_UsuarioId` (UsuarioId).

## PropiedadIntelectual
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProyectoId` | int | Sí | FK | Proyectos |
| `Tipo` | nvarchar(30) | No |  |  |
| `Titulo` | nvarchar(300) | No |  |  |
| `EntidadTramite` | nvarchar(10) | Sí |  |  |
| `Estado` | nvarchar(25) | No |  |  |
| `NumeroRadicado` | nvarchar(50) | Sí |  |  |
| `FechaRadicacion` | date | Sí |  |  |
| `NumeroRegistro` | nvarchar(50) | Sí |  |  |
| `NumeroResolucion` | nvarchar(50) | Sí |  |  |
| `FechaConcesion` | date | Sí |  |  |
| `ParticipacionUcaldasPct` | decimal(5,2) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_PropiedadIntelectual_CreadoPorId` (CreadoPorId); `IX_PropiedadIntelectual_ProyectoId` (ProyectoId).

## PropiedadIntelectualAutores
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `PropiedadIntelectualId` | int | No | PK | PropiedadIntelectual |
| `UsuarioId` | int | No | PK | Usuarios |
| `RolAutor` | nvarchar(15) | Sí |  |  |
| `ParticipacionPct` | decimal(5,2) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_PropiedadIntelectualAutores_CreadoPorId` (CreadoPorId); `IX_PropiedadIntelectualAutores_UsuarioId` (UsuarioId).

## TrabajosGrado
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProgramaId` | int | Sí | FK | Programas |
| `ProyectoId` | int | Sí | FK | Proyectos |
| `EstudianteId` | int | No | FK | Usuarios |
| `DirectorId` | int | Sí | FK | Usuarios |
| `CodirectorId` | int | Sí | FK | Usuarios |
| `PropuestaDocId` | int | Sí | FK | Documentos |
| `Tipo` | nvarchar(25) | No |  |  |
| `Titulo` | nvarchar(300) | No |  |  |
| `Estado` | nvarchar(25) | No |  |  |
| `ConceptoFinal` | nvarchar(15) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_TrabajosGrado_CodirectorId` (CodirectorId); `IX_TrabajosGrado_CreadoPorId` (CreadoPorId); `IX_TrabajosGrado_DirectorId` (DirectorId); `IX_TrabajosGrado_EstudianteId` (EstudianteId); `IX_TrabajosGrado_ProgramaId` (ProgramaId); `IX_TrabajosGrado_PropuestaDocId` (PropuestaDocId); `IX_TrabajosGrado_ProyectoId` (ProyectoId).

## TrabajoGradoJurados
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `TrabajoGradoId` | int | No | FK | TrabajosGrado |
| `UsuarioId` | int | No | FK | Usuarios |
| `RolJurado` | nvarchar(25) | Sí |  |  |
| `Concepto` | nvarchar(15) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_TrabajoGradoJurados_CreadoPorId` (CreadoPorId); `IX_TrabajoGradoJurados_TrabajoGradoId` (TrabajoGradoId); `IX_TrabajoGradoJurados_UsuarioId` (UsuarioId).

## Sustentaciones
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `TrabajoGradoId` | int | No | FK | TrabajosGrado |
| `ActaDocumentoId` | int | Sí | FK | Documentos |
| `FechaHora` | datetime2 | Sí |  |  |
| `Modalidad` | nvarchar(12) | Sí |  |  |
| `Lugar` | nvarchar(150) | Sí |  |  |
| `Concepto` | nvarchar(15) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Sustentaciones_ActaDocumentoId` (ActaDocumentoId); `IX_Sustentaciones_CreadoPorId` (CreadoPorId); `IX_Sustentaciones_TrabajoGradoId` (TrabajoGradoId).

## Indicadores
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `ProgramaId` | int | Sí | FK | Programas |
| `Codigo` | nvarchar(40) | Sí |  |  |
| `Nombre` | nvarchar(200) | No |  |  |
| `Unidad` | nvarchar(30) | Sí |  |  |
| `ConsultaClave` | nvarchar(80) | Sí |  |  |
| `UmbralVerdePct` | decimal(5,2) | Sí |  |  |
| `UmbralAmarilloPct` | decimal(5,2) | Sí |  |  |
| `Periodicidad` | nvarchar(15) | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_Indicadores_CreadoPorId` (CreadoPorId); `IX_Indicadores_ProgramaId` (ProgramaId).

## IndicadorMediciones
| Columna | Tipo | Nulo | Clave | Referencia |
|---|---|---|---|---|
| `Id` | int | No | PK |  |
| `IndicadorId` | int | No | FK | Indicadores |
| `Periodo` | nvarchar(7) | Sí |  |  |
| `Meta` | decimal(18,2) | No |  |  |
| `ValorActual` | decimal(18,2) | Sí |  |  |
| `Semaforo` | nvarchar(8) | Sí |  |  |
| `FechaCalculo` | datetime2 | Sí |  |  |
| `CreadoEn` | datetime2 | No |  |  |
| `CreadoPorId` | int | Sí | FK | Usuarios |
| `ActualizadoEn` | datetime2 | Sí |  |  |
| `Activo` | bit | No |  |  |

Índices: `IX_IndicadorMediciones_CreadoPorId` (CreadoPorId); `IX_IndicadorMediciones_IndicadorId_Periodo` (IndicadorId, Periodo).
