---
titulo: Documentación de la API (OpenAPI / Swagger)
subtitulo: Autenticación, convenciones, códigos de respuesta, ejemplos y catálogo completo de endpoints de la versión 1
version: 2.0
---
# 1. Acceso a la documentación interactiva

| Recurso | URL | Disponibilidad |
|---|---|---|
| Documento OpenAPI 3 (JSON) | `/openapi/v1.json` | Desarrollo y Pruebas |
| Swagger UI | `/swagger` | Desarrollo y Pruebas (en local: `http://localhost:5132/swagger`) |
| Verificación de salud | `/health` | Todos los ambientes, sin autenticación |

En Producción no se publican Swagger ni el documento OpenAPI para reducir la superficie expuesta. El documento se genera automáticamente desde el código (`Microsoft.AspNetCore.OpenApi`), por lo que siempre coincide con la versión desplegada. Una copia del documento usado para este informe está en `docs/entregables-fuente/_datos/openapi.json`.

# 2. Convenciones

| Aspecto | Convención |
|---|---|
| Versionado | Prefijo `/api/v1`; un cambio incompatible crearía `/api/v2` |
| Formato | JSON (UTF-8); fechas en ISO 8601; fechas de negocio en hora de Colombia (UTC−5) |
| Autenticación | `Authorization: Bearer <token de acceso JWT>` (15 minutos) |
| Renovación | `POST /api/v1/auth/refresh` con la cookie HttpOnly de refresco (7 días, rotación en cada uso) |
| Autorización | 17 políticas de la matriz de roles (`Politicas.Matriz`) + alcance por recurso (`AccesoRecursos`) |
| Paginación | Parámetro `pagina` (20 elementos por página); respuesta con `items`, `total`, `paginaActual` y `tamanoPagina` |
| Idempotencia | Los avances aceptan un `IdCliente` que evita registros duplicados por reintentos |
| Caché | Todas las respuestas llevan `Cache-Control: no-store` |
| Auditoría | Cada operación que modifica datos queda en `LogActividades` (usuario, acción, entidad, IP, fecha) |

# 3. Códigos de respuesta

| Código | Significado en esta API |
|---|---|
| 200 / 201 / 204 | Operación exitosa |
| 400 | Error de validación (FluentValidation), con detalle por campo |
| 401 | Sin token, token vencido, credenciales inválidas o clave de trabajos incorrecta |
| 403 | El rol no tiene permiso para la operación, o la cuenta está inactiva |
| 404 | El recurso no existe **o** no pertenece al alcance del usuario (no se revela su existencia) |
| 422 | Regla de negocio incumplida, con `{ "error": "mensaje" }` (por ejemplo, aprobar sin acto administrativo, o un NIT o correo ya registrado) |
| 429 | Cuenta bloqueada temporalmente por 5 intentos fallidos (15 minutos), con encabezado `Retry-After` y `segundosRestantes` |
| 500 | Error no controlado; se registra en el log sin exponer detalles |
| 503 | Asistente de IA sin clave configurada o error del proveedor Gemini |

# 4. Ejemplos de uso

**Inicio de sesión**

```
POST /api/v1/auth/login
{ "email": "investigador@ejemplo.edu.co", "password": "••••••••" }

200 OK   (y cookie HttpOnly de refresco)
{ "accessToken": "eyJhbGciOi...", "accessTokenExpiraEn": "...", "usuario": { ... } }
```

**Envío de una propuesta a revisión**

```
POST /api/v1/proyectos/42/enviar-revision
Authorization: Bearer eyJhbGciOi...

200 OK        → estado "En revisión", etapa Coordinador; se notifica al Coordinador del programa
422           → { "error": "La propuesta no cumple los requisitos: registre al menos una fuente de financiamiento" }
```

**Ejecución del motor de alertas (programador externo)**

```
POST /api/v1/jobs/alertas
X-Api-Key: <clave configurada en Trabajos:ApiKey>

200 OK  { "alertas": 3, "correosEnviados": 3 }
401     sin clave o con una clave incorrecta
```

> Los nombres de propiedades exactos de cada cuerpo de petición y respuesta se consultan en Swagger o en `openapi.json`; los ejemplos anteriores son ilustrativos.

# 5. Seguridad de la API

| Control | Implementación |
|---|---|
| Transporte | HTTPS obligatorio (redirección y HSTS) |
| CORS | Solo los orígenes de `Cors:Origenes` |
| Contraseñas | Hash PBKDF2 (`PasswordHasher` de ASP.NET Identity) y política de complejidad |
| Bloqueo por intentos | 5 fallos en 15 minutos bloquean la cuenta 15 minutos |
| Tokens de refresco | Solo se guarda su hash; rotan en cada uso y se revocan al cerrar sesión o restablecer la contraseña |
| Documentos | Validación de tipo y tamaño; huella SHA-256; descarga solo con permiso sobre la entidad |
| Trabajos programados | Clave `X-Api-Key` comparada en tiempo constante |

---

@incluir _anexo_api.md
