# CI²DT² · Sistema de Información

[![.NET 10](https://img.shields.io/badge/.NET-10-512BD4?style=flat-square&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![SQL Server](https://img.shields.io/badge/SQL%20Server-CC2927?style=flat-square&logo=microsoftsqlserver&logoColor=white)](https://www.microsoft.com/sql-server)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](docs/docker.md)

Monorepo del MVP del **Sistema de Información CI²DT²** para la gestión integral de proyectos de investigación, programas, roles (Administrador, Director, Coordinador, Investigador y Externo), alertas automatizadas y portal público.

---

## Tabla de contenidos

- [Stack tecnológico](#stack-tecnológico)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Ejecución local](#ejecución-local)
- [Ejecución con Docker](#ejecución-con-docker)
- [Pruebas y calidad de código](#pruebas-y-calidad-de-código)
- [Ambientes, despliegue y secretos](#ambientes-despliegue-y-secretos)
- [Seguridad](#seguridad)
- [Documentación adicional](#documentación-adicional)

---

## Stack tecnológico

| Capa | Tecnologías principales |
|---|---|
| **Backend** | .NET 10, ASP.NET Core Minimal APIs, Entity Framework Core, Dapper, Serilog, Swagger / OpenAPI |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, TanStack Query, Zustand, React Hook Form + Zod |
| **Base de datos** | Microsoft SQL Server / LocalDB |
| **Pruebas** | xUnit / pruebas de integración con SQL Server real (`backend/tests/`), Vitest (`frontend/`) |
| **CI/CD y despliegue** | GitHub Actions (`.github/workflows/`), MonsterASP (Web Deploy), Vercel, Docker Compose |

---

## Estructura del proyecto

El repositorio sigue una arquitectura limpia en el backend y una aplicación modular basada en App Router en el frontend:

```text
CI2DT2_SYSTEM/
├── backend/
│   ├── src/
│   │   ├── Ci2dt2.Domain/          # Entidades del modelo ER v3 (tablas del MVP)
│   │   ├── Ci2dt2.Application/     # Casos de uso: servicios (EF Core), consultas (Dapper), validadores
│   │   ├── Ci2dt2.Infrastructure/  # EF Core, migraciones, datos semilla, JWT, correo, servicios externos
│   │   └── Ci2dt2.Api/             # Minimal APIs ({Modulo}Endpoints.Map), autorización, Swagger, health
│   ├── tests/                      # Pruebas unitarias y de integración (SQL Server real)
│   └── scripts/                    # Scripts SQL auxiliares (p. ej. seed-pruebas.sql)
├── frontend/                       # Aplicación web Next.js (App Router) + proxy /api/v1/*
├── docs/                           # Guías de operación, Docker, servicios externos y manual de usuario
├── .github/workflows/              # Pipelines de CI/CD (backend.yml, frontend.yml, docker.yml)
└── docker-compose.yml              # Orquestación local de SQL Server, API y Frontend
```

---

## Ejecución local

### Requisitos previos

- [.NET SDK 10](https://dotnet.microsoft.com/download)
- [Node.js 20.9+](https://nodejs.org/)
- SQL Server o SQL Server Express LocalDB

### 1. Iniciar el backend (API)

```bash
dotnet run --project backend/src/Ci2dt2.Api --launch-profile http
```

- **API disponible en:** `http://localhost:5132`
- **Documentación Swagger:** `http://localhost:5132/swagger`
- **Health check:** `http://localhost:5132/health`

Al iniciar, la API aplica automáticamente las migraciones sobre la base `Ci2dt2Dev` de LocalDB y crea el **Administrador** inicial de desarrollo (credenciales definidas en `backend/src/Ci2dt2.Api/appsettings.Development.json`).

### 2. Iniciar el frontend

```bash
npm install --prefix frontend
npm run dev --prefix frontend
```

- **Frontend disponible en:** `http://localhost:3000`
- Las peticiones a `/api/v1/*` se reenvían a la API mediante la variable `API_URL`.

### 3. Datos de prueba y gestión de usuarios

- El Administrador asigna la contraseña inicial al crear cada usuario (**HU-04**).
- Para cargar datos semilla de demostración y probar los flujos por rol, consulta `backend/scripts/seed-pruebas.sql` y la guía paso a paso en [docs/guia-rapida.md](docs/guia-rapida.md).

---

## Ejecución con Docker

Para levantar **SQL Server**, la **API** y el **Frontend** en contenedores sin instalar dependencias locales de .NET o Node.js:

```bash
docker compose up --build -d
```

- **Frontend:** `http://localhost:3000`
- **API / Swagger:** `http://localhost:8080/swagger`

Para configuración avanzada de variables, puertos y volúmenes, consulta [docs/docker.md](docs/docker.md).

---

## Pruebas y calidad de código

### Backend (.NET)

```bash
dotnet test backend
```

> **Nota:** Las pruebas de integración crean y eliminan una base de datos temporal por ejecución. Por defecto utilizan LocalDB; puedes apuntar a otro servidor mediante la variable de entorno `CI2DT2_TEST_SQL` (mismo mecanismo utilizado por el pipeline de CI).

### Frontend (Next.js / Vitest)

```bash
npm test --prefix frontend
npm run lint --prefix frontend
npm run typecheck --prefix frontend
```

---

## Ambientes, despliegue y secretos

El flujo de entrega continua contempla dos ambientes gestionados mediante GitHub Actions (`.github/workflows/`). **Ningún secreto se almacena en el código fuente.**

| Ambiente | Rama | Backend | Frontend |
|---|---|---|---|
| **Pruebas** | `develop` | MonsterASP (Web Deploy) | Vercel |
| **Producción** | `main` | MonsterASP (Web Deploy) | Vercel |

### Backend (MonsterASP · Web Deploy)

En GitHub (*Settings › Environments* `Pruebas` y `Produccion`), configurar los siguientes secretos:

- `WEBSITE_NAME`
- `SERVER_COMPUTER_NAME`
- `SERVER_USERNAME`
- `SERVER_PASSWORD`
- `APPSETTINGS_JSON` (se escribe como `appsettings.{Ambiente}.json` durante la publicación)

<details>
<summary>Ver estructura esperada de <code>APPSETTINGS_JSON</code></summary>

```json
{
  "ConnectionStrings": {
    "Default": "Server=...;Database=...;User Id=...;Password=...;TrustServerCertificate=True"
  },
  "Jwt": {
    "Clave": "<mínimo 32 caracteres aleatorios>"
  },
  "AdminInicial": {
    "Email": "<correo>",
    "Password": "<contraseña inicial>"
  },
  "Frontend": {
    "Url": "https://<dominio-frontend>"
  },
  "Cors": {
    "Origenes": [ "https://<dominio-frontend>" ]
  },
  "Smtp": {
    "Host": "...",
    "Puerto": 587,
    "Usuario": "...",
    "Contrasena": "...",
    "Remitente": "..."
  },
  "Gemini": {
    "ApiKey": "<clave de Gemini>",
    "Modelo": "gemini-3.5-flash"
  },
  "DataProtection": {
    "RutaLlaves": "<carpeta persistente con permisos de escritura>"
  },
  "Archivos": {
    "Ruta": "<carpeta de documentos fuera de wwwroot>"
  },
  "Trabajos": {
    "ApiKey": "<clave del programador externo de alertas>"
  }
}
```

</details>

### Frontend (Vercel)

- Configurar el proyecto con **Root Directory** apuntando a `frontend`.
- Habilitar la integración con GitHub para generar vistas previas automáticas por *Pull Request*.
- Definir la variable de entorno `API_URL` por ambiente con la URL HTTPS de la API correspondiente.

---

## Seguridad

- **Transporte cifrado:** HTTPS obligatorio con HSTS y redirección automática en la API.
- **CORS restrictivo:** únicamente se admiten los orígenes explícitamente configurados en `Cors:Origenes`.
- **Gestión de sesiones:** el *refresh token* viaja en una cookie `HttpOnly`, `Secure`, `SameSite=Strict`. Al enrutar las llamadas a través del proxy de Next.js (`/api/v1/*`), el navegador interactúa exclusivamente con el dominio del frontend y la cookie no sufre bloqueos entre dominios.

---

## Documentación adicional

| Documento | Descripción |
|---|---|
| [docs/guia-rapida.md](docs/guia-rapida.md) | Manual de uso, credenciales de prueba y capacidades por rol |
| [docs/docker.md](docs/docker.md) | Configuración detallada y operación con Docker Compose |
| [docs/servicios-externos.md](docs/servicios-externos.md) | Configuración de servicios externos gratuitos (Brevo SMTP, cron-job.org, Gemini y almacenamiento de archivos) |
| [docs/operacion.md](docs/operacion.md) | Respaldo y restauración de la base de datos y tareas operativas |
| [docs/ciclo-vida-proyecto.md](docs/ciclo-vida-proyecto.md) | Ciclo de vida y flujo de trabajo del proyecto |
| [modelo_datos.md](modelo_datos.md) | Especificación del modelo de datos |
