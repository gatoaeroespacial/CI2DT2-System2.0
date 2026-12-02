---
titulo: Documento de Arquitectura
subtitulo: Patrón, componentes, flujo de datos, despliegue, stack, base de datos y automatizaciones
version: 2.0
---
# 1. Contexto y atributos de calidad que guían la arquitectura

El CI²DT² necesita una plataforma que concentre la información de los proyectos, haga cumplir reglas institucionales (quién revisa, quién avala, qué documentos son obligatorios), deje rastro auditable y publique resultados. De ese reto se derivan los atributos de calidad que priorizó el equipo:

| Atributo | Por qué importa en el reto | Decisión arquitectónica que lo atiende |
|---|---|---|
| Corrección de reglas de negocio | El flujo de aval y aprobación tiene consecuencias institucionales | Reglas en la capa Application, máquina de estados explícita y pruebas de integración contra SQL Server real |
| Seguridad y trazabilidad | Se manejan datos personales y decisiones formales | RBAC más alcance por recurso, auditoría inmutable, refresh token en cookie HttpOnly |
| Bajo costo de operación | El piloto opera en capa gratuita | API monolítica modular en un solo sitio IIS, frontend en Vercel, servicios externos gratuitos |
| Mantenibilidad y reemplazabilidad | Proveedores como Gemini cambian (un modelo fue retirado durante el proyecto) | Interfaces en Application implementadas en Infrastructure; configuración por ambiente |
| Disponibilidad del núcleo | Un fallo de IA o correo no debe detener la gestión | Degradación controlada (503 en IA) y cola de correos con reintentos |

# 2. Patrón arquitectónico elegido y justificación

**Patrón: Clean Architecture** en el backend (monolito modular), con un frontend Next.js separado que actúa también como proxy del mismo origen.

![Capas de Clean Architecture y regla de dependencia](../img/capas.png)

| Capa (proyecto .NET) | Responsabilidad | Ejemplos reales |
|---|---|---|
| `Ci2dt2.Domain` | Entidades del modelo ER v3 y constantes de dominio, sin dependencias externas | `Proyecto`, `Hito`, `Avance`, `ProyectoRevision`, `Roles` |
| `Ci2dt2.Application` | Casos de uso, reglas de negocio, validación, autorización por recurso y consultas de lectura | `FlujoProyectoService` (máquina de estados), `AvancesService`, `HitosService`, `ProyectosQueries` (Dapper), `AccesoRecursos`, `FechaLocal` |
| `Ci2dt2.Infrastructure` | Adaptadores: base de datos, archivos, correo, trabajos programados e IA | `AppDbContext` y migraciones, `ColumnasAuditoriaInterceptor`, `AlmacenArchivosDisco`, `SmtpEmailSender`, `GeminiAnswerGenerator`, `GeminiAgenteFormulacionService` |
| `Ci2dt2.Api` | Entrada HTTP: Minimal APIs por módulo, autenticación JWT, políticas, OpenAPI, manejo centralizado de errores y health check | `ProyectosEndpoints`, `SeguimientoEndpoints`, `ManejadorExcepciones`, `/health` |

**Por qué Clean Architecture y no otras opciones.**

- *Frente a una arquitectura en capas tradicional:* invierte la dependencia hacia el dominio, de modo que la regla "no se aprueba sin acto administrativo" no depende de EF Core ni de HTTP y se prueba igual en pruebas unitarias e integración.
- *Frente a microservicios:* el volumen del centro (decenas de proyectos al año, cinco programas) no justifica la complejidad operativa ni el costo; un monolito modular se despliega en un solo sitio gratuito y puede dividirse más adelante por módulo si crece.
- *Frente a Hexagonal pura:* Clean Architecture es equivalente en la idea de puertos y adaptadores y es el patrón recomendado por los lineamientos para .NET; el equipo lo conocía.

**Variaciones conscientes respecto al stack recomendado.**

| Recomendación de los lineamientos | Decisión del equipo | Justificación |
|---|---|---|
| CQRS con MediatR | CQRS pragmático sin MediatR: comandos con servicios y EF Core; consultas con Dapper | Menos capas de indirección; las consultas complejas (tablero, portal, listado con alcance) se escriben como SQL parametrizado y se prueban contra la base real |
| Repository Pattern y Unit of Work | `DbContext` como unidad de trabajo, expuesto por la interfaz `IApplicationDbContext` | EF Core ya implementa ambos patrones; envolverlo no agregaba valor y sí código |
| AutoMapper o Mapperly | Proyecciones directas a DTO (`Select` en EF y mapeo por columnas en Dapper) | Mapeos explícitos, sin reflexión ni configuración oculta |
| Hash con bcrypt o Argon2 | `PasswordHasher` de ASP.NET Core Identity (PBKDF2 con HMAC-SHA512 e iteraciones altas) | Algoritmo estándar mantenido por Microsoft, con rehash automático al cambiar parámetros |
| Docker para el despliegue de pruebas | Despliegue en MonsterASP (IIS) y Vercel; además `Dockerfile` de API y frontend y `docker-compose.yml` (SQL Server + API + frontend), verificados en CI por el workflow `docker.yml` | Costo cero y despliegue continuo hoy; los contenedores permiten llevar el sistema a la infraestructura de la Universidad sin cambios de código |

# 3. Diagrama de componentes

![Componentes del sistema y dependencias](../img/componentes.png)

Puntos clave del diagrama:

- El navegador nunca llama a la API en otro dominio: el **proxy `/api/v1/*` de Next.js** reenvía las peticiones, de modo que el refresh token viaja en una cookie de primer nivel (HttpOnly, Secure, SameSite=Strict) y no se bloquea entre dominios.
- El **portal público** lee la API pública (`/api/v1/publico/*`) desde el servidor de Next.js y se regenera cada 10 minutos (ISR); no requiere sesión.
- Los **servicios externos** (Gemini, Brevo, cron-job.org) se usan solo a través de Infrastructure o de un endpoint protegido por clave, y su falla no detiene el núcleo.

# 4. Diagrama de flujo de datos

![Flujo de datos de una petición autenticada y de las integraciones](../img/flujo-datos.png)

| Flujo | Origen → destino | Datos | Controles |
|---|---|---|---|
| Autenticación | Navegador → API | Correo y contraseña; respuesta con JWT de 15 minutos y refresh token de 7 días | Bloqueo tras 5 intentos; rotación del refresh token; detección de reutilización |
| Operación autenticada | Navegador → proxy → API → SQL Server | Comandos y consultas del dominio | Política por rol, alcance por recurso, validación, auditoría |
| Documentos | Navegador → API → disco | Archivos (PDF, DOCX, XLSX, imágenes) | Tipo y tamaño máximos, SHA-256, almacenamiento fuera de `wwwroot`, URL firmada de 5 minutos |
| Notificaciones | Servicios → `Notificaciones` → Brevo | Asunto, cuerpo y enlace a la plataforma | Cola con reintentos y espera creciente; sin datos sensibles en el cuerpo |
| Asistente IA | API → Gemini | Pregunta, historial reciente y fragmentos autorizados para el rol | Entidades sensibles excluidas del índice; correos enmascarados; solo Admin y Director |
| Agente de formulación | API → Gemini | Texto del TDR (máx. 18.000 caracteres por fragmento), idea y secciones del borrador | Resultado como borrador editable; ninguna radicación automática |
| Alertas programadas | cron-job.org → API | Disparo diario | Encabezado `X-Api-Key`; idempotente por hito, destinatario y día |
| Portal | Next.js (servidor) → API pública | Proyectos publicables, programas, convocatorias | Solo estados Aprobado, En ejecución y Finalizado; sin correos, presupuestos ni documentos |

# 5. Diagrama de despliegue

![Despliegue, integración continua y servicios en la nube](../img/despliegue.png)

| Elemento | Tecnología | Detalle |
|---|---|---|
| Repositorio y ramas | GitHub | `develop` → ambiente de Pruebas; `main` → ambiente de Producción; protección de rama |
| Integración continua (backend) | GitHub Actions `backend.yml` | `dotnet restore`, `build -c Release`, `dotnet format --verify-no-changes`, pruebas unitarias e integración contra SQL Server 2022 en contenedor Docker; publica con Web Deploy solo si todo pasa |
| Integración continua (frontend) | GitHub Actions `frontend.yml` | `npm ci --ignore-scripts`, ESLint, Vitest y `next build` |
| API y base de datos | MonsterASP (Windows Server, IIS) | .NET 10; SQL Server administrado; documentos y llaves de protección de datos en disco (`App_Data/documentos` y `App_Data/llaves` por defecto, configurables con `Archivos:Ruta` y `DataProtection:RutaLlaves` hacia una carpeta fuera de `wwwroot`); configuración escrita desde el secreto `APPSETTINGS_JSON` |
| Frontend | Vercel | Despliegue por integración con GitHub y vista previa por pull request; variable `API_URL` |
| Correo | Brevo SMTP (587 con TLS) | 300 correos al día en el plan gratuito |
| IA | Google AI Studio | Modelo configurable (`gemini-3.5-flash`) |
| Programador | cron-job.org | `POST /api/v1/jobs/alertas` diario a las 06:00 (America/Bogota) |

# 6. Stack tecnológico y justificación frente al reto

| Capa | Tecnología | Justificación frente al reto |
|---|---|---|
| Backend | .NET 10, ASP.NET Core Minimal APIs, EF Core 10, Dapper, FluentValidation, Serilog, OpenAPI | Stack recomendado; tipado fuerte para reglas institucionales; EF Core para transacciones y migraciones; Dapper para consultas de lectura de alto rendimiento |
| Base de datos | SQL Server (LocalDB en desarrollo, SQL Server 2022 en CI, administrado en MonsterASP) | Ver sección 7 |
| Frontend | Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4, TanStack Query, React Hook Form + Zod, Zustand, Sonner, date-fns | Portal público con SEO y regeneración incremental; formularios complejos con validación estricta; estado de servidor con caché e invalidación |
| Autenticación | JWT Bearer + refresh token rotatorio en cookie | Sesión segura sin almacenar tokens en `localStorage` |
| IA generativa | Google Gemini (`gemini-3.5-flash`) | Costo cero en el piloto, baja latencia, sin infraestructura GPU; reemplazable por interfaz |
| Correo | Brevo SMTP | Plan gratuito suficiente para el piloto; entrega verificada (eventos Enviado, Entregado, Apertura y Clic) |
| Calidad | xUnit, Vitest, ESLint, `dotnet format`, SonarCloud | Verificación automática en cada cambio; *quality gate* aprobado |
| Despliegue | GitHub Actions, MonsterASP, Vercel | Despliegue continuo con costo cero |

# 7. Justificación del motor de base de datos

**Motor elegido: SQL Server.**

1. **Naturaleza de los datos.** El dominio es fuertemente relacional: proyectos con equipo, fuentes, postulaciones, cronogramas, hitos, avances, validaciones, revisiones y documentos, con integridad referencial estricta. El modelo tiene **70 tablas** y ninguna clave foránea con borrado en cascada (los borrados son lógicos), lo que se verifica con `EsquemaTests`.
2. **Transacciones y auditoría.** Las decisiones institucionales (aval, aprobación, cierre) cambian varias tablas a la vez y deben quedar auditadas; SQL Server ofrece transacciones ACID y disparadores que hacen inmutables `LogActividades` y `DocumentoFirmas`.
3. **Ecosistema .NET y entorno institucional.** Integración nativa con EF Core (migraciones versionadas) y Dapper; LocalDB permite desarrollo sin instalación de servidor; es el motor por defecto de los lineamientos y el habitual en la infraestructura Windows de la Universidad.
4. **Costo.** MonsterASP incluye SQL Server administrado en su plan gratuito, con copias de seguridad diarias.

**Alternativa evaluada: Supabase (PostgreSQL).** Se descartó porque obligaba a reescribir la autorización en políticas RLS, alejaba la lógica de negocio del backend .NET (donde se prueba) y su plan gratuito pausa proyectos inactivos. Es una opción razonable si el centro migra a una plataforma gestionada en la nube.

**Prácticas aplicadas.** Diseño normalizado (3FN con catálogos separados), migraciones versionadas de EF Core aplicadas al iniciar la API (`BaseDatos:MigrarAlIniciar`), índices en claves foráneas y columnas de búsqueda frecuente (202 índices además de las claves primarias), columnas de auditoría automáticas y datos de prueba en `backend/scripts/seed-pruebas.sql`. El cifrado en reposo depende del proveedor de hosting; las contraseñas se guardan con hash y los tokens de refresco solo como hash.

# 8. Flujos de automatización

El sistema **no usa n8n**; las automatizaciones se implementaron dentro del backend y con un programador externo, versionadas en el mismo repositorio:

| Flujo | Disparador | Pasos | Dependencias externas | Código |
|---|---|---|---|---|
| Motor de alertas de hitos | cron-job.org a las 06:00 (America/Bogota) con `X-Api-Key`; respaldo interno con `AlertasProgramadasWorker` | Marca hitos vencidos; crea alertas "próximo", "vence hoy" y "vencido" para responsable, IP y Coordinador sin duplicar el mismo día; despacha correos pendientes | cron-job.org, Brevo | `AlertasService`, `Trabajos.cs`, `NotificacionesEndpoints` |
| Despacho de correos | Cada notificación nueva (cola en memoria) y cada ejecución del job | Envía por SMTP; si falla, reintenta con espera creciente y registra el último error | Brevo | `ColaCorreos`, `CorreosDirectosWorker`, `NotificacionesCorreoWorker` |
| Auditoría asíncrona | Cada escritura, acceso denegado e inicio de sesión | Encola el registro y lo persiste en `LogActividades` sin bloquear la petición | — | `Auditoria`, `ColaAuditoria` |
| Integración y despliegue continuo | Push o pull request a `develop` o `main` | Compila, verifica formato, ejecuta pruebas y despliega si todo pasa | GitHub Actions, MonsterASP, Vercel | `.github/workflows/*.yml` |
| Carga inicial | Comando `importar plantilla.csv --confirmar` | Valida todas las filas y solo importa si ninguna tiene error | — | `ImportadorProyectos`, `ConsolaImportacion` |

# 9. Seguridad en la arquitectura

| Control | Implementación verificable |
|---|---|
| Autenticación y sesión | JWT de 15 minutos; refresh token de 7 días rotatorio en cookie HttpOnly, Secure y SameSite=Strict; detección de reutilización que revoca todas las sesiones |
| Autorización | 17 políticas por rol (`Politicas.Matriz`) y alcance por recurso (`AccesoRecursos`): 403 por rol, 404 por recurso ajeno |
| Validación y sanitización | FluentValidation en todas las peticiones; Zod en formularios; consultas SQL estáticas y parametrizadas (sin concatenación); expresiones regulares con tiempo límite |
| XSS y CSRF | React escapa la salida por defecto; cookie SameSite=Strict y API con Bearer token |
| Transporte | HTTPS obligatorio con HSTS; CORS restringido a los orígenes configurados; correo SMTP siempre con TLS |
| Secretos | Solo en GitHub Environments (`APPSETTINGS_JSON`) y variables de Vercel; `.env` local ignorado por Git |
| Integridad y auditoría | SHA-256 en documentos; `LogActividades` inmutable con valores anteriores y nuevos |
| Cadena de suministro | Acción de despliegue fijada a un SHA de commit; `npm ci --ignore-scripts` en CI |
| Análisis estático | SonarCloud: 0 vulnerabilidades, 0 bugs, *quality gate* aprobado (commit `8a581fb`) |
| Disponibilidad | `/health` con verificación de la base; degradación controlada de la IA |

# 10. Decisiones de arquitectura registradas (ADR)

| ADR | Decisión | Alternativas | Consecuencia |
|---|---|---|---|
| ADR-01 | Clean Architecture en un monolito modular | Microservicios; capas tradicionales | Despliegue simple y pruebas de reglas aisladas |
| ADR-02 | EF Core para comandos y Dapper para consultas | Solo EF Core; MediatR | Consultas complejas legibles y rápidas; dos estilos de acceso a datos |
| ADR-03 | Proxy de Next.js en el mismo origen | Llamadas directas a la API con CORS | Cookies de primer nivel y sin problemas entre dominios; límite de 4,5 MB por petición en Vercel |
| ADR-04 | Fechas de calendario en hora de Colombia (`FechaLocal`) | Fechas en UTC | Vigencias y alertas correctas a cualquier hora; pruebas alineadas |
| ADR-05 | IA detrás de interfaces y configurable por ambiente | Llamadas directas al SDK | Cambio de modelo sin tocar el núcleo; 503 controlado sin clave |
| ADR-06 | Hosting gratuito (MonsterASP y Vercel) para el piloto | Servidor institucional; nube de pago | Costo cero; reciclaje por inactividad mitigado con cron-job.org |
