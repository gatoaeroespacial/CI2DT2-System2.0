---
titulo: Notas de Mantenimiento
subtitulo: Operación diaria, migraciones, copias de seguridad, registros, rotación de secretos, dependencias y solución de problemas
version: 2.0
---
# 1. Responsabilidades de mantenimiento

| Actividad | Frecuencia | Responsable sugerido |
|---|---|---|
| Revisar `/health`, el historial de cron-job.org y el registro de Brevo | Diaria (5 minutos) | Administrador del sistema |
| Revisar los logs de errores (nivel `Error`) | Semanal | Equipo técnico |
| Descargar una copia `.bak` de la base y de la carpeta de documentos | Semanal | Equipo técnico |
| Prueba de restauración en el ambiente de Pruebas | Trimestral | Equipo técnico |
| Revisar alertas de dependencias y el *quality gate* de SonarCloud | Mensual y en cada pull request | Equipo técnico |
| Rotar secretos | Semestral o ante cualquier sospecha de exposición | Equipo técnico + Dirección |
| Revisar cuentas activas y roles (bajas, cambios de cargo) | Semestral | Administrador del sistema |
| Revisar la cuota de disco y de correo de los planes gratuitos | Mensual | Equipo técnico |

# 2. Cambios en la base de datos

- Las migraciones de EF Core están en `backend/src/Ci2dt2.Infrastructure/Persistence/Migrations` y la API las aplica al iniciar (`BaseDatos:MigrarAlIniciar`).
- Nueva migración: `dotnet ef migrations add <Nombre> -p backend/src/Ci2dt2.Infrastructure -s backend/src/Ci2dt2.Infrastructure -o Persistence/Migrations`.
- Script idempotente para revisar antes de producción: `dotnet ef migrations script --idempotent -p backend/src/Ci2dt2.Infrastructure -s backend/src/Ci2dt2.Infrastructure -o migraciones.sql`.
- Toda migración debe pasar `EsquemaTests` (sin borrado en cascada, columnas de auditoría, disparadores de inmutabilidad) antes de fusionarse.
- No se modifica una migración ya aplicada en Producción; los cambios se hacen con una migración nueva.
- Después de cambiar el esquema se regeneran el diccionario y el catálogo de este paquete (`docs/entregables-fuente/_datos/generar_md_datos.py`).

# 3. Copias de seguridad y restauración

| Elemento | Cómo se respalda | Observación |
|---|---|---|
| Base de datos | Copia automática diaria del panel de MonsterASP (*Databases › MSSQL › Backups*) y descarga semanal del `.bak` fuera del hosting | La copia del panel vive en el mismo proveedor |
| Documentos y adjuntos | Copia de la carpeta `Archivos:Ruta` por WebFTP | El respaldo de la base **no** incluye los archivos |
| Llaves de protección de datos | Copia de la carpeta `DataProtection:RutaLlaves` | Sin ellas se invalidan los enlaces y tokens protegidos |
| Configuración | Secretos de GitHub y Vercel | Mantener una copia cifrada fuera de GitHub |

Procedimiento de restauración (probado en Pruebas):

1. Restaurar la última copia de Producción en la base de Pruebas.
2. Iniciar la API apuntando a esa base: `/health` debe responder `Healthy`; las migraciones pendientes se aplican solas.
3. Verificar el inicio de sesión y el listado de usuarios.
4. Copiar los documentos y verificar la huella SHA-256 de una muestra con la descarga.
5. Registrar la fecha y el tiempo de restauración en el acta del sprint.

# 4. Registros y monitoreo

| Fuente | Contenido | Dónde |
|---|---|---|
| Serilog (archivo) | Peticiones HTTP, advertencias y errores en JSON compacto; rotación diaria, 14 días | `logs/ci2dt2-AAAAMMDD.json` en el sitio |
| `LogActividades` | Auditoría funcional inmutable: quién hizo qué, sobre qué entidad, desde qué IP y cuándo | Base de datos (consulta SQL; una pantalla de consulta para el Administrador queda en el backlog) |
| `Notificaciones.UltimoError` | Último error de envío de cada correo | Base de datos |
| `/health` | Estado de la API y de la conexión a la base | Público, sin datos sensibles |
| cron-job.org | Historial de ejecuciones del motor de alertas (código de respuesta y duración) | Panel de cron-job.org |
| Brevo | Envíos, entregas, aperturas, rebotes | Panel de Brevo |
| GitHub Actions y SonarCloud | Estado de CI/CD y calidad | Repositorio |

> Los logs no registran contraseñas, tokens ni el contenido de los documentos. Antes de compartir un log se revisa que no contenga datos personales.

# 5. Rotación de secretos

| Secreto | Dónde se cambia | Efecto de la rotación |
|---|---|---|
| Contraseña de la base de datos | Panel de MonsterASP → `ConnectionStrings:Default` en `APPSETTINGS_JSON` → redesplegar | Ninguno para los usuarios |
| `Jwt:Clave` | `APPSETTINGS_JSON` → redesplegar | Todas las sesiones deben iniciarse de nuevo |
| `Trabajos:ApiKey` | `APPSETTINGS_JSON` y encabezado del cronjob en cron-job.org | Actualizar ambos el mismo día |
| Clave SMTP de Brevo | Brevo → *SMTP & API* → `Smtp:Contrasena` | Revocar la anterior en Brevo |
| `Gemini:ApiKey` | Google AI Studio → `Gemini:ApiKey` | Eliminar la clave anterior en AI Studio |
| Credenciales de Web Deploy y FTP | Panel de MonsterASP → secretos `SERVER_*` de GitHub | Ninguno |

> **Acción recomendada inmediata:** durante el desarrollo algunas credenciales (contraseña de la base, clave de Gemini y acceso FTP) circularon fuera de los secretos. Deben rotarse antes de usar el sistema con datos reales.

# 6. Dependencias y actualizaciones

| Capa | Dependencias principales | Política |
|---|---|---|
| Backend | .NET 10, EF Core 10.0.12, Dapper 2.1, FluentValidation 12, Serilog 10, PdfPig, DocumentFormat.OpenXml, DotNetEnv | Parches de seguridad de inmediato; versiones mayores en un sprint dedicado con la suite completa en verde |
| Frontend | Next.js 16.4.4, React 19.3, TanStack Query 5, React Hook Form + Zod, Zustand, Tailwind 4, Vitest 4 | `npm audit` mensual; Next.js se actualiza cuando hay un aviso de severidad alta o crítica |
| Servicios | Gemini (modelo configurable), Brevo, cron-job.org | Revisar cambios de planes gratuitos y de modelos; el modelo se cambia en `Gemini:Modelo` sin recompilar |

Estado al cierre: existe un aviso de severidad **moderada** en la versión de Next.js; se decidió no actualizar en este ciclo porque no es crítico, y queda registrado para el siguiente mantenimiento.

# 7. Solución de problemas frecuentes

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| No llegan los correos | Clave SMTP o remitente sin verificar; cuota diaria de Brevo agotada | Revisar `Notificaciones.UltimoError` y el registro de Brevo |
| No llegan las alertas diarias | El cronjob falla (401 por clave, o el sitio dormido) | Ejecutar *Test run* en cron-job.org; verificar `Trabajos:ApiKey` |
| El asistente de IA responde 503 | Falta `Gemini:ApiKey` o se superó el límite del plan gratuito | Verificar la clave y la cuota en AI Studio; reintentar más tarde |
| Los documentos desaparecen después de desplegar | `Archivos:Ruta` apunta dentro de la carpeta publicada | Moverla fuera de `wwwroot` y restaurar desde la copia |
| Todos deben volver a iniciar sesión tras desplegar | Llaves de protección de datos no persistentes o `Jwt:Clave` cambiada | Configurar `DataProtection:RutaLlaves` en carpeta persistente |
| Un usuario no puede entrar | Bloqueo por 5 intentos fallidos o cuenta inactiva | Esperar 15 minutos o activarla desde Usuarios; usar "¿Olvidaste tu contraseña?" |
| Fechas que parecen corridas un día | Cálculo con UTC en vez de la fecha de Colombia | Usar siempre `FechaLocal.Hoy` en reglas de negocio |
| Las pruebas de integración fallan en local | LocalDB detenido | `sqllocaldb stop MSSQLLocalDB -k` y `sqllocaldb start MSSQLLocalDB` |
| Carga de archivos grandes falla en producción | Límite de tamaño del proxy de Vercel | Probar con un archivo pequeño; si funciona, cargar directo a la API (pendiente) |

# 8. Reglas para modificar el código

1. Trabajar en una rama a partir de `develop` y abrir un pull request; no se fusiona con CI en rojo ni con el *quality gate* fallido.
2. Toda regla de negocio nueva lleva su prueba unitaria y, si toca el flujo o los permisos, una prueba de integración.
3. Un permiso nuevo se declara en `Politicas.Matriz` y se agrega a `MatrizPermisosTests` y `PermisosTests`.
4. El código generado con IA se revisa según el *Playbook de orquestación IA* y se anota en el registro de orquestación.
5. Los documentos de este paquete se regeneran con `node docs/entregables-fuente/generar.js` después de cambios relevantes.
