---
titulo: Modelo de Datos y Diccionario de Datos
subtitulo: Modelo relacional de la base SQL Server, reglas de integridad y diccionario completo de tablas y columnas
version: 2.0
---
# 1. Visión general del modelo

La base de datos implementa el modelo entidad-relación **ER v3** acordado con el CI²DT². Está en SQL Server y se administra con migraciones de Entity Framework Core (`backend/src/Ci2dt2.Infrastructure/Persistence/Migrations`), que la API aplica al iniciar.

| Indicador | Valor |
|---|---|
| Tablas | 70 |
| Columnas | 770 |
| Índices además de las claves primarias | 202 |
| Migraciones | `20261017191454_Inicial` y `20261031032559_AgregarBorradoresProyecto` |
| Estados del ciclo de vida | 9 (`EstadosProyecto`) |
| Roles | 9 en el catálogo; 5 usados por el MVP (Admin, Director, Coordinador, Investigador, Externo) |

> Nota de actualización: el documento histórico `modelo_datos.md` de la raíz del repositorio describe 35 tablas del primer diseño. El esquema vigente tiene 70 tablas; este documento y su anexo, generados del esquema real, reemplazan esa cifra.

# 2. Entidades núcleo del MVP y sus relaciones

```
Programas 1─N ProgramaIntegrantes N─1 Usuarios N─N Roles (UsuarioRoles)
Programas 1─N Proyectos ─N─1 EstadosProyecto · TiposProyecto · Usuarios (IP)
Proyectos 1─N ProyectoIntegrantes · FuentesFinanciamiento · PropuestasConvocatoria N─1 Convocatorias
Proyectos 1─N ProyectoRevisiones (historial del flujo, estado anterior → nuevo)
Proyectos 1─1 Cronogramas 1─N Hitos ─N─1 TiposHito · Usuarios (responsable)
Proyectos 1─N Avances 1─N AvancesAdjuntos · AvanceValidaciones   (Avances N─1 Hitos, opcional)
Documentos (EntidadTipo + EntidadId: Proyecto, PropuestaConvocatoria, Convocatoria…) N─1 TiposDocumento
Usuarios 1─N Notificaciones · RefreshTokens · ConsentimientosDatos
LogActividades (auditoría de todas las tablas, inmutable)
Usuarios 1─N BorradoresProyecto 1─N BorradorProyectoSecciones · BorradorProyectoMensajes
```

# 3. Reglas de integridad y convenciones

| Regla | Implementación |
|---|---|
| Normalización | Tercera forma normal: catálogos separados (estados, tipos de proyecto, hito, documento, convocatoria, aliado) y tablas de relación para los N:N |
| Borrado lógico | Columna `Activo`; ninguna clave foránea borra en cascada (verificado por `EsquemaTests`) |
| Columnas de auditoría | `CreadoEn`, `CreadoPorId`, `ActualizadoEn`, `ActualizadoPorId`, llenadas por `ColumnasAuditoriaInterceptor` |
| Inmutabilidad | `LogActividades` y `DocumentoFirmas` tienen disparadores que impiden UPDATE y DELETE |
| Unicidad | Código de proyecto `CI2DT2-AAAA-NNN`, correo de usuario y NIT de aliado únicos |
| Vigencias | Integrantes de programas y proyectos con `FechaInicio` y `FechaFin`; "vigente" se evalúa con la fecha de Colombia |
| Montos | Moneda original, tasa de cambio y equivalente en COP (`PresupuestoTotalCop`, `MontoCop`) |
| Datos sensibles | Contraseñas solo como hash; tokens de refresco solo como hash; documentos fuera de la base, con huella SHA-256 |
| Índices | Sobre claves foráneas y columnas de búsqueda y orden frecuentes (código, estado, programa, fechas) |

# 4. Ciclo de vida en el modelo

El estado de un proyecto vive en `Proyectos.EstadoId` y cada cambio deja una fila en `ProyectoRevisiones` con la etapa (Coordinador o Director), la decisión (Aprueba, Devuelve, Avala, Aprobado, No aprobado, Inicia ejecución, Suspende, Reanuda, Finaliza), el estado anterior, el nuevo, el revisor y las observaciones.

![Máquina de estados reflejada en EstadosProyecto y ProyectoRevisiones](../img/estados.png)

# 5. Datos de prueba (seeders)

| Fuente | Contenido | Uso |
|---|---|---|
| `DatosSemilla.cs` (migración) | Catálogos: roles, estados, tipos de proyecto, hito, documento, convocatoria y aliado; política de datos | Todos los ambientes |
| `backend/scripts/seed-pruebas.sql` | 17 usuarios ficticios por rol, 5 programas con integrantes, 9 aliados, convocatorias y 14 proyectos en todos los estados con hitos y avances | Desarrollo, pruebas y demostraciones |

# 6. Diccionario de datos

El diccionario completo (todas las tablas con sus columnas, tipos, nulabilidad, claves y referencias) está a continuación. Se generó automáticamente del esquema real; para regenerarlo se exporta el esquema y se ejecuta `docs/entregables-fuente/_datos/generar_md_datos.py`.

---

@incluir _anexo_diccionario.md
