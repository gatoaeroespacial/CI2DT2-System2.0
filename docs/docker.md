# CI²DT² en contenedores (Docker)

Levanta el sistema completo en cualquier computador o servidor con Docker, sin instalar .NET, Node.js ni SQL Server.
Es la opción para la infraestructura de la Universidad (Horizonte 2 de la hoja de ruta) y para pruebas locales.
El despliegue actual (MonsterASP + Vercel) no usa estos archivos y no cambia.

## Qué hay

| Archivo | Qué hace |
|---|---|
| `backend/Dockerfile` | Compila la API .NET 10 con el SDK y la deja en una imagen liviana solo con el runtime de ASP.NET. Escucha en el puerto 8080 y guarda documentos y llaves en el volumen `/data`. |
| `frontend/Dockerfile` | Compila el frontend Next.js y lo sirve con `next start` en el puerto 3000. El reenvío `/api/v1/*` apunta a la API (`API_URL`). |
| `docker-compose.yml` | Une los tres servicios: `db` (SQL Server 2022), `api` y `web`, con volúmenes para la base de datos y los archivos. |
| `.github/workflows/docker.yml` | En GitHub construye las imágenes, levanta la pila, carga los datos de prueba e inicia sesión a través del frontend para comprobar que todo funciona. No despliega. |

## Cómo se usa

Requisito: Docker Desktop (Windows o Mac) o Docker Engine (Linux).

```bash
docker compose up --build -d
```

La primera vez tarda varios minutos (descarga imágenes y compila). Luego:

- Frontend: http://localhost:3000
- API y Swagger: http://localhost:8080/swagger
- Salud: http://localhost:8080/health

Al iniciar, la API crea la base `Ci2dt2`, aplica las migraciones y crea el Administrador inicial
(`admin@ci2dt2.local` / `Admin12345Docker` por defecto).

Cargar los datos de prueba (usuarios por rol con contraseña `Prueba12345`, programas y proyectos):

```bash
docker compose exec db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "Ci2dt2-Docker-2026" -C -I -d Ci2dt2 -i /seed/seed-pruebas.sql
```

Otros comandos:

| Comando | Para qué |
|---|---|
| `docker compose logs -f api` | Ver los registros de la API |
| `docker compose down` | Detener (los datos se conservan en los volúmenes) |
| `docker compose down -v` | Detener y borrar la base de datos y los archivos |
| `docker compose up --build -d` | Reconstruir tras cambiar el código |

## Configuración

Los valores por defecto sirven solo para pruebas locales. En un servidor, cree un archivo `.env` junto a
`docker-compose.yml` (no se sube a Git) con valores propios:

```
SQL_SA_PASSWORD=<contraseña fuerte de SQL Server>
JWT_CLAVE=<mínimo 32 caracteres aleatorios>
ADMIN_EMAIL=<correo del administrador>
ADMIN_PASSWORD=<contraseña inicial: 10+ caracteres, mayúscula, minúscula y número>
FRONTEND_URL=https://<dominio del frontend>
TRABAJOS_API_KEY=<clave del programador de alertas>
GEMINI_API_KEY=<clave de Google AI Studio, opcional>
GEMINI_API_KEYS=<claves de respaldo separadas por comas, opcional (hasta 5 en total)>
SMTP_HOST=smtp-relay.brevo.com
SMTP_USUARIO=<login SMTP>
SMTP_CONTRASENA=<clave SMTP>
SMTP_REMITENTE=<correo remitente verificado>
```

Sin `SMTP_HOST` los correos solo se registran en el log; sin `GEMINI_API_KEY` el asistente de IA responde
"no configurado" y el resto del sistema funciona normal.

En producción se recomienda poner delante un proxy con HTTPS (por ejemplo Nginx o Caddy) y no publicar
el puerto 1433 de la base de datos.
