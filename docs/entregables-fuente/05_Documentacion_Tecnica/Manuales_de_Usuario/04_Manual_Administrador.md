---
titulo: Manual de Usuario — Administrador
subtitulo: Gestionar usuarios, roles, programas, aliados y convocatorias, y apoyar la operación del sistema
version: 1.0
---
# 1. Qué puede hacer el Administrador

El Administrador gestiona las cuentas de acceso y los catálogos del sistema. Ve todos los proyectos, el tablero del centro y el asistente de IA, y puede registrar la aprobación o el inicio de la ejecución como respaldo del Director.

| Tarea | Dónde |
|---|---|
| Crear, editar, activar y desactivar usuarios; asignar roles | Menú **Usuarios** |
| Programas, coordinadores e integrantes | Menú **Programas** |
| Aliados (entidades) | Menú **Aliados** |
| Convocatorias | Menú **Convocatorias** |
| Indicadores del centro | Menú **Tablero del centro** |
| Consultas en lenguaje natural | Menú **Asistente IA** |
| Consultar todos los proyectos | Menú **Proyectos** |

# 2. Ingreso y recuperación de contraseña

Ingrese en https://ci-2-dt-2-system2-0.vercel.app con su correo y contraseña. La primera vez acepte la política de tratamiento de datos. Para recuperar una contraseña, en el inicio de sesión pulse **¿Olvidaste tu contraseña?**: llega un correo con un enlace para crear una nueva. Al restablecerla se cierran todas las sesiones abiertas de esa cuenta.

![Recuperación de contraseña con correo real](../../../informe-roles/img/admin-01-recuperar-contrasena.jpg)

# 3. Gestión de usuarios

## 3.1 Consultar

En **Usuarios** se buscan por nombre, correo o documento y se filtran por rol y por estado (activos o inactivos).

![Listado de usuarios](../../../informe-roles/img/admin-03-usuarios.jpg)

## 3.2 Crear un usuario

1. Pulse **Nuevo usuario**.
2. Complete nombres, apellidos, documento, correo institucional y, si aplica, la entidad aliada (para usuarios Externos).
3. Asigne uno o varios **roles**: Administrador, Director, Coordinador, Investigador o Externo. Los permisos de un usuario con varios roles son la suma de los de cada rol.
4. Defina la **contraseña inicial**: mínimo 10 caracteres, con mayúscula, minúscula y número. Entréguela al usuario por un medio seguro.
5. Guarde. El correo no se puede repetir.

![Nuevo usuario con validación de datos](../../../informe-roles/img/admin-07-nuevo-usuario-validacion.jpg)

## 3.3 Editar, cambiar roles y desactivar

- **Editar**: cambia datos y roles.
- **Desactivar**: el usuario deja de poder ingresar de inmediato y se cierran sus sesiones. Su historial se conserva.
- **Activar**: devuelve el acceso.

> Recuerde vincular a los investigadores y coordinadores a su programa (menú Programas). Sin esa vinculación no pueden crear propuestas en el programa.

# 4. Programas

En **Programas** se crean y editan los programas del CI²DT², sus objetivos y aliados, y se asigna el Coordinador. Para vincular personas use el buscador: muestra el programa de cada usuario (✓ si ya pertenece al programa, ⚠ si es de otro), para evitar errores de asignación.

![Programas del centro](../../../informe-roles/img/admin-12-programas.jpg)

# 5. Aliados y convocatorias

- **Aliados**: entidades públicas o privadas que financian o participan. El NIT es único; si ya existe, el sistema lo indica.
- **Convocatorias**: nombre, número, tipo, entidad convocante, plataforma, fechas de apertura y cierre, moneda y monto máximo. Los montos se escriben con separador de miles automático.

![Aliados registrados](../../../informe-roles/img/admin-11-aliados.jpg)

# 6. Tablero y asistente IA

El **Tablero del centro** resume proyectos por estado y programa, presupuesto, hitos y avances pendientes. El **Asistente IA** responde preguntas sobre la información del centro; al Administrador le puede mostrar datos generales de usuarios, nunca contraseñas ni datos sensibles.

![Tablero del centro](../../../informe-roles/img/admin-10-tablero.jpg)

# 7. Buenas prácticas

| Práctica | Por qué |
|---|---|
| Desactivar, no borrar, a quien se retira | Conserva la trazabilidad de lo que hizo |
| Revisar cada semestre los usuarios activos y sus roles | Evita accesos que ya no corresponden |
| No compartir la cuenta de Administrador | Cada acción queda registrada a nombre de quien la hizo |
| Cargar solo datos de prueba en ambientes de prueba | Protección de datos personales (Ley 1581 de 2012) |
