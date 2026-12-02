# CI²DT² · Sistema de información

Monorepo del MVP: `backend/` (.NET 10, SQL Server) y `frontend/` (Next.js + React + TypeScript).

```
backend/
  src/Ci2dt2.Domain           Entidades del ER v3 (tablas del MVP)
  src/Ci2dt2.Application      Casos de uso: servicios (EF Core), consultas (Dapper), validadores
  src/Ci2dt2.Infrastructure   EF Core, migraciones, datos semilla, JWT, correo
  src/Ci2dt2.Api              Minimal APIs ({Modulo}Endpoints.Map), autorización, Swagger, health
  tests/                      Pruebas unitarias y de integración (SQL Server real)
frontend/                     Next.js (App Router)
```

## Ejecución local

Requisitos: .NET SDK 10, Node.js 20.9+, SQL Server o LocalDB.

```bash
dotnet run --project backend/src/Ci2dt2.Api --launch-profile http
```

```bash
npm run dev --prefix frontend
```

- API en `http://localhost:5132` (Swagger en `/swagger`, health check en `/health`). Al iniciar aplica las
  migraciones sobre la base `Ci2dt2Dev` de LocalDB y crea el Administrador inicial de desarrollo
  (credenciales en `backend/src/Ci2dt2.Api/appsettings.Development.json`).
- Frontend en `http://localhost:3000`. Las rutas `/api/v1/*` se reenvían a la API (`API_URL`).
- El Administrador asigna la contraseña inicial al crear cada usuario (HU-04). Manual de uso y pruebas
  por rol en [docs/guia-rapida.md](docs/guia-rapida.md); datos de prueba en `backend/scripts/seed-pruebas.sql`.

### Con Docker

`docker compose up --build -d` levanta SQL Server, la API (http://localhost:8080/swagger) y el frontend
(http://localhost:3000) sin instalar nada más. Detalles y configuración: [docs/docker.md](docs/docker.md).

## Pruebas

```bash
dotnet test backend
```

```bash
npm test --prefix frontend
```

Las pruebas de integración crean y eliminan una base temporal. Por defecto usan LocalDB; con la
variable `CI2DT2_TEST_SQL` se indica otro servidor (así lo hace el pipeline de CI).

## Ambientes y secretos

Dos ambientes: **Pruebas** (rama `develop`) y **Producción** (rama `main`). Los pipelines están en
`.github/workflows/`. Ningún secreto vive en el código:

- **Backend (MonsterASP, Web Deploy)**: en GitHub, *Settings › Environments* `Pruebas` y `Produccion`, con los
  secretos `WEBSITE_NAME`, `SERVER_COMPUTER_NAME`, `SERVER_USERNAME`, `SERVER_PASSWORD` y `APPSETTINGS_JSON`.
  Este último se escribe como `appsettings.{Ambiente}.json` al publicar:

  ```json
  {
    "ConnectionStrings": { "Default": "Server=...;Database=...;User Id=...;Password=...;TrustServerCertificate=True" },
    "Jwt": { "Clave": "<mínimo 32 caracteres aleatorios>" },
    "AdminInicial": { "Email": "<correo>", "Password": "<contraseña inicial>" },
    "Frontend": { "Url": "https://<dominio-frontend>" },
    "Cors": { "Origenes": [ "https://<dominio-frontend>" ] },
    "Smtp": { "Host": "...", "Puerto": 587, "Usuario": "...", "Contrasena": "...", "Remitente": "..." },
    "Gemini": { "ApiKey": "<clave de Gemini>", "Modelo": "gemini-3.5-flash" },
    "DataProtection": { "RutaLlaves": "<carpeta persistente con permisos de escritura>" },
    "Archivos": { "Ruta": "<carpeta de documentos fuera de wwwroot>" },
    "Trabajos": { "ApiKey": "<clave del programador externo de alertas>" }
  }
  ``` 
- **Frontend (Vercel)**: proyecto con *Root Directory* `frontend`, integración con GitHub (vista previa por
  pull request) y la variable `API_URL` por ambiente (URL HTTPS de la API).

HTTPS es obligatorio (HSTS y redirección en la API) y CORS solo admite los orígenes configurados.
El token de refresco viaja en una cookie HttpOnly, Secure, SameSite=Strict; como el navegador solo habla
con el dominio del frontend (proxy de Next.js), la cookie no se bloquea entre dominios.

Paso a paso de los servicios gratuitos (correo con Brevo, alertas con cron-job.org, Gemini y archivos):
[docs/servicios-externos.md](docs/servicios-externos.md).

## Base de datos: respaldo y restauración

Ver [docs/operacion.md](docs/operacion.md).

## Guía de uso y capacidades

Ver [docs/guia-rapida.md](docs/guia-rapida.md).
