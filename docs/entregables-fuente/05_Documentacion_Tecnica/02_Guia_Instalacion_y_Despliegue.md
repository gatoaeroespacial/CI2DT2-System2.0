---
titulo: Guía de Instalación y Despliegue
subtitulo: Ejecución local, variables de entorno, contenedores, integración continua y despliegue en MonsterASP y Vercel
version: 2.0
---
# 1. Componentes que se instalan

| Componente | Tecnología | Dónde corre en producción |
|---|---|---|
| API REST | .NET 10 (ASP.NET Core Minimal APIs) | MonsterASP (Windows Server, IIS) — `https://ci2dt2prueba.runasp.net` |
| Base de datos | SQL Server | MonsterASP (SQL Server administrado) |
| Frontend | Next.js 16 + React 19 + TypeScript | Vercel — `https://ci-2-dt-2-system2-0.vercel.app` |
| Correo | SMTP de Brevo | Servicio externo |
| Programador de alertas | cron-job.org | Servicio externo (POST diario a `/api/v1/jobs/alertas`) |
| IA generativa | Google Gemini (`gemini-3.5-flash`) | Servicio externo |

![Diagrama de despliegue](../img/despliegue.png)

# 2. Requisitos

| Herramienta | Versión mínima | Uso |
|---|---|---|
| .NET SDK | 10.0 | Compilar y ejecutar la API y las pruebas |
| Node.js | 20.9 | Frontend (Next.js) |
| SQL Server o LocalDB | 2019 o posterior / LocalDB de Visual Studio | Base de datos local |
| Git | Cualquiera reciente | Código fuente |
| Herramienta EF Core (`dotnet-ef`) | 10.x (opcional) | Generar migraciones o scripts SQL |

# 3. Instalación local paso a paso

1. Clonar el repositorio y entrar a la carpeta raíz.
2. **API.** Ejecutar `dotnet run --project backend/src/Ci2dt2.Api --launch-profile http`. Al iniciar, la API aplica las migraciones sobre la base `Ci2dt2Dev` de LocalDB (cadena en `appsettings.Development.json`) y crea el Administrador inicial de desarrollo.
3. Verificar `http://localhost:5132/health` (debe responder `Healthy`) y `http://localhost:5132/swagger`.
4. **Datos de prueba (opcional).** Ejecutar `backend/scripts/seed-pruebas.sql` sobre `Ci2dt2Dev`: crea 17 usuarios ficticios por rol, 5 programas, 9 aliados, convocatorias y 14 proyectos en todos los estados.
5. **Frontend.** Ejecutar `npm install --prefix frontend` y luego `npm run dev --prefix frontend`. Abrir `http://localhost:3000`. Las rutas `/api/v1/*` se reenvían a la API mediante el proxy de Next.js (`API_URL`, por defecto `http://localhost:5132`).
6. **Pruebas.** `dotnet test backend` (unitarias e integración; estas crean y eliminan una base temporal en LocalDB) y `npm test --prefix frontend`.

> Si LocalDB no arranca ("no se pudo iniciar la instancia"), se reinicia con `sqllocaldb stop MSSQLLocalDB -k` seguido de `sqllocaldb start MSSQLLocalDB`.

# 4. Variables de configuración de la API

La API lee `appsettings.json`, luego `appsettings.{Ambiente}.json` y finalmente variables de entorno (también desde un archivo `.env` local, que no se sube a Git). En variables de entorno los niveles se separan con doble guion bajo, por ejemplo `Gemini__ApiKey`.

Tabla: Variables de configuración del backend

| Clave | Obligatoria | Valor por defecto | Descripción |
|---|---|---|---|
| `ConnectionStrings:Default` | Sí | — | Cadena de conexión a SQL Server |
| `Jwt:Clave` | Sí | — | Clave de firma de los tokens (mínimo 32 caracteres aleatorios) |
| `Jwt:Emisor` / `Jwt:Audiencia` | No | `ci2dt2-api` / `ci2dt2-web` | Emisor y audiencia del JWT |
| `Jwt:MinutosAcceso` | No | 15 | Vigencia del token de acceso; el de refresco dura 7 días |
| `BaseDatos:MigrarAlIniciar` | No | `true` | Aplica las migraciones pendientes al iniciar |
| `AdminInicial:Email` / `Password` | En el primer arranque | — | Crea el primer Administrador si no existe |
| `Frontend:Url` | Sí (correos) | — | URL pública del frontend para armar los enlaces de los correos |
| `Cors:Origenes` | Sí | `[]` | Orígenes permitidos (solo el dominio del frontend) |
| `Trabajos:ApiKey` | Sí (alertas) | — | Clave que debe enviar el programador externo en `X-Api-Key` |
| `Trabajos:AlertasAutomaticas` | No | `true` | Activa el trabajo en segundo plano de alertas |
| `Trabajos:IntervaloCorreoSegundos` | No | 60 | Frecuencia del envío de la cola de correos |
| `Smtp:Host`, `Puerto`, `Usuario`, `Contrasena`, `Remitente`, `NombreRemitente` | Sí (correo) | Puerto 587 | Servidor SMTP (Brevo: `smtp-relay.brevo.com`) |
| `Gemini:ApiKey` | Sí (IA) | — | Clave de Google AI Studio; sin ella el asistente responde 503 |
| `Gemini:Modelo` | No | `gemini-3.5-flash` | Modelo de Gemini |
| `Archivos:Ruta` | Recomendada | `App_Data/documentos` | Carpeta de documentos y adjuntos (fuera de `wwwroot`) |
| `DataProtection:RutaLlaves` | Recomendada | `App_Data/llaves` | Carpeta persistente de las llaves de protección de datos |
| `Serilog` | No | Consola y `logs/ci2dt2-AAAAMMDD.json`, 14 días | Registro estructurado |

Variables del frontend (Vercel o `frontend/.env.local`):

| Variable | Obligatoria | Descripción |
|---|---|---|
| `API_URL` | Sí | URL HTTPS de la API a la que reenvía el proxy `/api/v1/*` |
| `SITE_URL` | No | URL pública del portal para metadatos y `sitemap.xml` (si falta se usa `VERCEL_PROJECT_PRODUCTION_URL`) |

> Ningún secreto vive en el repositorio. Los valores reales de producción se guardan como secretos de GitHub y de Vercel.

# 5. Ambientes

| Ambiente | Rama | API | Frontend | Configuración |
|---|---|---|---|---|
| Desarrollo | Local | `http://localhost:5132` | `http://localhost:3000` | `appsettings.Development.json` (solo valores de desarrollo) |
| Pruebas | `develop` | MonsterASP (sitio de pruebas) | Vercel Preview | Secreto `APPSETTINGS_JSON` del Environment `Pruebas` |
| Producción | `main` | `https://ci2dt2prueba.runasp.net` | `https://ci-2-dt-2-system2-0.vercel.app` | Secreto `APPSETTINGS_JSON` del Environment `Produccion` |

Swagger y el documento OpenAPI solo se publican fuera de Producción; en Producción la API expone únicamente `/health` y `/api/v1/*`.

# 6. Integración y despliegue continuos

Tabla: Pipelines de GitHub Actions

| Workflow | Disparador | Pasos |
|---|---|---|
| `backend.yml` | Push o pull request que toque `backend/**` | `restore` → `build` Release → lint (`dotnet format --verify-no-changes`) → pruebas unitarias → pruebas de integración contra un **contenedor SQL Server 2022** → (solo push) publicación y Web Deploy a MonsterASP |
| `frontend.yml` | Push o pull request que toque `frontend/**` | `npm ci` → `npm run lint` → `npm test` (Vitest) → `npm run build` |
| `docker.yml` | Cambios en los Dockerfile, el `docker-compose.yml` o el propio workflow (cualquier rama) | Construye las imágenes, levanta la pila, carga la semilla de pruebas e inicia sesión a través del frontend; no despliega |
| Vercel (integración con GitHub) | Cada push y pull request | Vista previa por pull request; Producción desde `main` |
| SonarCloud | Cada push | Análisis estático y *quality gate* |

El paso de despliegue del backend escribe el secreto `APPSETTINGS_JSON` como `appsettings.{Ambiente}.json` dentro de la carpeta publicada y la sube por Web Deploy con los secretos `WEBSITE_NAME`, `SERVER_COMPUTER_NAME`, `SERVER_USERNAME` y `SERVER_PASSWORD`.

# 7. Contenedores

| Uso | Estado actual |
|---|---|
| SQL Server para las pruebas de integración en CI | **Implementado**: servicio `mcr.microsoft.com/mssql/server:2022-latest` en `backend.yml`, con verificación de salud |
| SQL Server local en contenedor | Opcional: `docker run -e ACCEPT_EULA=Y -e MSSQL_SA_PASSWORD=<clave> -p 1433:1433 mcr.microsoft.com/mssql/server:2022-latest` y apuntar `ConnectionStrings:Default` (o `CI2DT2_TEST_SQL` para las pruebas) a `localhost,1433` |
| Imagen de la API (`backend/Dockerfile`) | **Implementado**: compila con el SDK de .NET 10 y publica en una imagen de runtime de ASP.NET; puerto 8080; documentos y llaves en el volumen `/data` |
| Imagen del frontend (`frontend/Dockerfile`) | **Implementado**: compila Next.js y lo sirve en el puerto 3000 con el reenvío `/api/v1/*` hacia la API |
| Pila completa (`docker-compose.yml`) | **Implementado y verificado en CI**: `db` (SQL Server 2022), `api` y `web`; la API espera a que la base esté sana, aplica las migraciones y crea el Administrador inicial |

El hosting actual (MonsterASP con IIS y Vercel) no usa contenedores; la pila Docker sirve para pruebas locales y para migrar a la infraestructura institucional.

**Uso:**

```
docker compose up --build -d          # frontend http://localhost:3000 · API http://localhost:8080/swagger
docker compose exec db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "<clave SA>" -C -I -d Ci2dt2 -i /seed/seed-pruebas.sql
docker compose down                   # detiene y conserva los datos (down -v los borra)
```

Los valores por defecto del `docker-compose.yml` son solo para pruebas locales. En un servidor se definen en un archivo `.env` (no versionado): `SQL_SA_PASSWORD`, `JWT_CLAVE`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `FRONTEND_URL`, `TRABAJOS_API_KEY`, `GEMINI_API_KEY` y `SMTP_*`. Detalle en `docs/docker.md`.

# 8. Primer despliegue en un ambiente nuevo

1. Crear la base de datos SQL Server vacía y el usuario de la aplicación.
2. En GitHub, *Settings › Environments*, crear el ambiente y sus secretos (sección 6), con el `APPSETTINGS_JSON` completo (sección 4).
3. Crear en el servidor las carpetas persistentes de documentos y llaves fuera de `wwwroot` y referenciarlas en `Archivos:Ruta` y `DataProtection:RutaLlaves`.
4. Hacer push a la rama del ambiente o ejecutar manualmente el workflow **Backend**.
5. Verificar `/health` y el inicio de sesión del Administrador inicial; cambiar su contraseña.
6. En Vercel, importar el repositorio con *Root Directory* `frontend` y definir `API_URL` (y `SITE_URL`).
7. Configurar Brevo, cron-job.org y Gemini según `docs/servicios-externos.md`.
8. Prueba de humo: restablecimiento de contraseña con correo real, carga y descarga de un documento, ejecución manual del cron (respuesta 200) y una consulta al asistente de IA.

# 9. Verificación posterior al despliegue

| Verificación | Resultado esperado |
|---|---|
| `GET /health` | `Healthy` (incluye la conexión a la base) |
| Inicio de sesión | Token de acceso y cookie de refresco HttpOnly |
| Prueba del cron (`POST /api/v1/jobs/alertas` con `X-Api-Key`) | 200 con `{"alertas":…,"correosEnviados":…}`; sin clave, 401 |
| Correo de restablecimiento | Llega en menos de 2 minutos |
| Documento | Se sube, se descarga y conserva el SHA-256 después de un nuevo despliegue |
