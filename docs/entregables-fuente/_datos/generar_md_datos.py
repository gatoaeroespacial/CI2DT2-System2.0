"""Genera los anexos técnicos en Markdown a partir de datos reales del sistema.

- Diccionario de datos: esquema exportado de SQL Server (esquema-*.txt, sys.tables / sys.columns).
- Catálogo de la API: documento OpenAPI de la API (openapi.json, /openapi/v1.json) y autorización
  leída de los archivos de endpoints del backend.

Uso: python generar_md_datos.py
"""
import json
import re
from collections import defaultdict
from pathlib import Path

DATOS = Path(__file__).parent
RAIZ = DATOS.parent
REPO = RAIZ.parent.parent
DESTINO = RAIZ / "05_Documentacion_Tecnica"


def leer(nombre):
    texto = (DATOS / nombre).read_bytes().decode("utf-8-sig")
    # sqlcmd recibió los literales en ANSI: se corrigen las tildes de "Sí" y "Único".
    return texto.replace("SÃ­", "Sí").replace("Ãšnico", "Único").replace("﻿", "")


MODULOS = {
    "Seguridad y acceso": ["Usuarios", "Roles", "UsuarioRoles", "RefreshTokens", "ConsentimientosDatos", "PoliticasTratamientoDatos",
                           "PreferenciasNotificacion", "Visitas"],
    "Organización": ["Programas", "ObjetivosEspecificos", "ProgramaIntegrantes", "ProgramaAliados", "GruposInvestigacion"],
    "Entorno empresarial": ["Aliados", "TiposAliado"],
    "Proyectos y flujo institucional": ["Proyectos", "EstadosProyecto", "TiposProyecto", "ProyectoIntegrantes", "ProyectoAliados",
                                        "ProyectoAntecedentes", "ProyectoRevisiones", "ProyectoGrupos", "ProyectoProductos", "ProyectoCierres",
                                        "FuentesFinanciamiento"],
    "Convocatorias y postulaciones": ["Convocatorias", "TiposConvocatoria", "PropuestasConvocatoria"],
    "Cronograma y seguimiento": ["Cronogramas", "Hitos", "TiposHito", "Avances", "AvancesAdjuntos", "AvanceValidaciones"],
    "Documentos y auditoría": ["Documentos", "TiposDocumento", "DocumentoFirmas", "LogActividades", "ReportesGenerados"],
    "Notificaciones": ["Notificaciones"],
    "Asistente IA y agente de formulación": ["FuentesConocimiento", "BorradoresProyecto", "BorradorProyectoSecciones", "BorradorProyectoMensajes"],
    "Formación, eventos y semilleros (reservado)": ["Formaciones", "TiposFormacion", "Modalidades", "FormacionDocentes", "FormacionSesiones",
                                                   "Inscripciones", "Asistencias", "Calificaciones", "Certificados", "Eventos", "TiposEvento",
                                                   "EventoAsistentes", "Semilleros", "SemilleroIntegrantes", "TiposIntegranteSemillero"],
    "Producción académica e indicadores (reservado)": ["Publicaciones", "TiposPublicacion", "PublicacionAutores", "PropiedadIntelectual",
                                                       "PropiedadIntelectualAutores", "TrabajosGrado", "TrabajoGradoJurados", "Sustentaciones",
                                                       "Indicadores", "IndicadorMediciones"],
}

DESCRIPCIONES = {
    "Usuarios": "Personas que usan la plataforma: datos personales, CvLAC, ORCID, aliado (externos), estado y hash de contraseña.",
    "Roles": "Catálogo de roles (Admin, Director, Coordinador, Investigador, Externo y roles reservados).",
    "UsuarioRoles": "Relación N:N entre usuarios y roles.",
    "RefreshTokens": "Tokens de renovación de sesión (solo se guarda su hash), con expiración y revocación.",
    "ConsentimientosDatos": "Aceptación de la política de tratamiento de datos por usuario y versión (P17).",
    "PoliticasTratamientoDatos": "Versiones de la política de tratamiento de datos y su URL.",
    "PreferenciasNotificacion": "Preferencias de canal de notificación por usuario (reservado).",
    "Visitas": "Registro de visitas al portal (reservado).",
    "Programas": "Los 5 programas estratégicos del CI²DT².",
    "ObjetivosEspecificos": "Objetivos específicos ordenables de cada programa (HU-06).",
    "ProgramaIntegrantes": "Vinculación de usuarios a programas con rol (Coordinador o Investigador) y vigencia por fechas.",
    "ProgramaAliados": "Aliados asociados a cada programa (HU-07).",
    "GruposInvestigacion": "Grupos de investigación asociables a proyectos.",
    "Aliados": "Entidades aliadas (empresas, entidades públicas, universidades) con NIT, país y contacto.",
    "TiposAliado": "Catálogo de tipos de aliado.",
    "Proyectos": "Entidad central: código, título, programa, tipo, estado, IP, fechas, moneda, presupuesto y porcentaje de avance.",
    "EstadosProyecto": "Catálogo de los 9 estados del ciclo de vida, con marca de estado final.",
    "TiposProyecto": "I+D+i, Reto empresarial, Consultoría y Tesis; marca si exige hitos fijos.",
    "ProyectoIntegrantes": "Equipo del proyecto con rol (IP, Co-investigador…) y vigencia.",
    "ProyectoAliados": "Aliados del proyecto.",
    "ProyectoAntecedentes": "Presentaciones anteriores del proyecto.",
    "ProyectoRevisiones": "Historial del flujo: etapa, decisión, estado anterior y nuevo, revisor y observaciones (HU-11, HU-12).",
    "ProyectoGrupos": "Grupos de investigación del proyecto.",
    "ProyectoProductos": "Productos esperados u obtenidos (reservado).",
    "ProyectoCierres": "Datos de cierre del proyecto (reservado).",
    "FuentesFinanciamiento": "Fuentes de financiación y contrapartidas: tipo, aporte, moneda, monto, equivalente en COP y estado (HU-10).",
    "Convocatorias": "Catálogo de convocatorias con fechas de apertura y cierre, entidad, montos y términos de referencia (HU-15).",
    "TiposConvocatoria": "Catálogo de tipos de convocatoria (SGR, Minciencias, interna, internacional…).",
    "PropuestasConvocatoria": "Postulación de un proyecto a una convocatoria: radicación, id externo, MGA, fase y resultado (HU-16).",
    "Cronogramas": "Cronograma del proyecto, creado al aprobarlo.",
    "Hitos": "Hitos con tipo, fecha límite, responsable, días de alerta, estado y fecha de completado (HU-17).",
    "TiposHito": "Entregable, Informe, Reunión, Pago, Sprint y MVP.",
    "Avances": "Avances con porcentaje acumulado, descripción, hito relacionado y estado de validación (HU-19).",
    "AvancesAdjuntos": "Evidencias de los avances (archivo, tamaño, tipo y huella).",
    "AvanceValidaciones": "Validaciones y rechazos de avances por nivel (IP, Coordinador, Director) con observaciones (HU-20).",
    "Documentos": "Repositorio documental versionado con huella SHA-256 y entidad dueña (HU-21).",
    "TiposDocumento": "Catálogo de tipos de documento (acto administrativo, plan de trabajo, MGA, carta de compromiso…).",
    "DocumentoFirmas": "Registro de firmas de documentos (inmutable).",
    "LogActividades": "Auditoría inmutable de escrituras, accesos denegados e inicios de sesión con valores anteriores y nuevos (HU-28).",
    "ReportesGenerados": "Reportes generados (reservado).",
    "Notificaciones": "Bandeja por usuario con referencia al recurso, lectura y estado del envío por correo con reintentos (HU-22, HU-23).",
    "FuentesConocimiento": "Fuentes de conocimiento del asistente (reservado; el índice se construye desde la base en memoria).",
    "BorradoresProyecto": "Borradores del agente de formulación por usuario: idea, convocatoria y metadatos del TDR.",
    "BorradorProyectoSecciones": "Secciones redactadas del borrador con estado y observaciones de la IA.",
    "BorradorProyectoMensajes": "Conversación del agente de formulación por borrador.",
}


def diccionario():
    columnas = defaultdict(list)
    for linea in leer("esquema-columnas.txt").splitlines():
        partes = linea.split("|")
        if len(partes) == 7 and partes[1].isdigit():
            columnas[partes[0]].append(partes[2:])
    indices = defaultdict(list)
    for linea in leer("esquema-indices.txt").splitlines():
        partes = linea.split("|")
        if len(partes) == 4:
            indices[partes[0]].append(partes[1:])
    migraciones = [l.strip() for l in leer("esquema-migraciones.txt").splitlines() if l.strip() and l[0].isdigit()]
    asignadas = {t for ts in MODULOS.values() for t in ts}
    sobrantes = sorted(set(columnas) - asignadas)
    if sobrantes:
        MODULOS["Otras"] = sobrantes

    total_columnas = sum(len(c) for c in columnas.values())
    total_fk = sum(1 for c in columnas.values() for fila in c if fila[4])
    md = [
        "---",
        "titulo: Anexo A. Diccionario de datos",
        "subtitulo: Tablas, columnas, tipos, claves e índices de la base SQL Server",
        "version: 2.0",
        "---",
        "# Origen y alcance",
        f"Este anexo se generó automáticamente a partir del esquema real de la base de datos (catálogo `sys.tables`, `sys.columns`, "
        f"`sys.indexes` y `sys.foreign_key_columns`) después de aplicar las migraciones {', '.join(f'`{m}`' for m in migraciones)}. "
        "El script que lo produce es `docs/entregables-fuente/_datos/generar_md_datos.py`; al cambiar el modelo basta con volver a "
        "exportar el esquema y ejecutar el script.",
        "",
        "| Indicador | Valor |",
        "|---|---|",
        f"| Tablas | {len(columnas)} |",
        f"| Columnas | {total_columnas} |",
        f"| Columnas con clave foránea | {total_fk} |",
        f"| Índices (sin contar las claves primarias) | {sum(len(v) for v in indices.values())} |",
        f"| Migraciones aplicadas | {len(migraciones)} |",
        "",
        "Convenciones comunes a casi todas las tablas (heredadas de `EntidadAuditable`): `Activo` (borrado lógico), `CreadoEn`, "
        "`CreadoPorId`, `ActualizadoEn` y `ActualizadoPorId`, que llena automáticamente el interceptor `ColumnasAuditoriaInterceptor`. "
        "Ninguna clave foránea borra en cascada; `LogActividades` y `DocumentoFirmas` son inmutables (disparador que impide UPDATE y DELETE).",
        "",
        "Los módulos marcados como *reservado* forman parte del modelo ER v3 acordado con el CI²DT², pero el MVP aún no tiene pantallas "
        "para ellos; quedan disponibles para la hoja de ruta.",
        "",
        "# Tablas por módulo",
    ]
    for modulo, tablas in MODULOS.items():
        presentes = [t for t in tablas if t in columnas]
        if not presentes:
            continue
        md.append(f"## {modulo}")
        md.append("| Tabla | Propósito | Columnas |")
        md.append("|---|---|---|")
        for t in presentes:
            md.append(f"| `{t}` | {DESCRIPCIONES.get(t, '—')} | {len(columnas[t])} |")
        md.append("")
    md.append("# Detalle por tabla")
    for modulo, tablas in MODULOS.items():
        for t in [t for t in tablas if t in columnas]:
            md.append(f"## {t}")
            if t in DESCRIPCIONES:
                md.append(DESCRIPCIONES[t])
            md.append("| Columna | Tipo | Nulo | Clave | Referencia |")
            md.append("|---|---|---|---|---|")
            for col, tipo, nulo, pk, fk in columnas[t]:
                clave = "PK" if pk else ("FK" if fk else "")
                md.append(f"| `{col}` | {tipo} | {nulo} | {clave} | {fk or ''} |")
            if indices.get(t):
                md.append("")
                md.append("Índices: " + "; ".join(f"`{n}` ({c}){' único' if u else ''}" for n, u, c in indices[t]) + ".")
            md.append("")
    (DESTINO / "_anexo_diccionario.md").write_text("\n".join(md), encoding="utf-8")
    return len(columnas), total_columnas


POLITICAS = {
    "GestionarUsuarios": "Admin", "EditarProgramas": "Admin, Director", "AsignarCoordinadores": "Admin, Director",
    "VincularInvestigadores": "Admin, Director, Coordinador", "GestionarAliadosConvocatorias": "Admin, Director, Coordinador",
    "CrearPropuestas": "Admin, Director, Coordinador, Investigador", "EditarPropuestas": "Admin, Director, Coordinador, Investigador",
    "RevisarPropuestas": "Director, Coordinador", "AvalarAprobarProyectos": "Admin, Director",
    "VerProyectos": "Admin, Director, Coordinador, Investigador", "UsarAsistente": "Admin, Director",
    "GestionarHitos": "Admin, Director, Coordinador, Investigador", "RegistrarAvances": "Admin, Director, Coordinador, Investigador",
    "ValidarAvances": "Director, Coordinador, Investigador", "GestionarDocumentos": "Admin, Director, Coordinador, Investigador",
    "VerTableroCentro": "Admin, Director", "VerNotificaciones": "Todos los roles",
}


def autorizaciones():
    """Lee los endpoints: grupo → prefijo y política, y la política o anonimato de cada mapeo."""
    resultado = {}
    for archivo in (REPO / "backend/src/Ci2dt2.Api/Endpoints").glob("*.cs"):
        texto = archivo.read_text(encoding="utf-8-sig")
        texto = texto.replace("p.RequireRole(lectura)", "p.RequireRole(Admin, Director, Coordinador, Investigador)")
        grupos = {"app": ("", "")}

        def politica_de(cadena):
            if "AllowAnonymous" in cadena:
                return "Público"
            pol = re.search(r"RequireAuthorization\(([^)]*)\)", cadena)
            return pol.group(1) if pol else ""

        for m in re.finditer(r'var (\w+) = (\w+)\.MapGroup\("([^"]+)"\)(.*?);', texto, re.S):
            prefijo_padre, pol_padre = grupos.get(m.group(2), ("", ""))
            grupos[m.group(1)] = (prefijo_padre + m.group(3), politica_de(m.group(4).split(".Map")[0]) or pol_padre)
        mapeos = list(re.finditer(r'(\w+|\))\s*\.Map(Get|Post|Put|Delete|Patch)\("([^"]*)"', texto))
        for i, m in enumerate(mapeos):
            fin = mapeos[i + 1].start() if i + 1 < len(mapeos) else len(texto)
            bloque = texto[m.end():fin]
            if m.group(1) == ")":
                # Grupo encadenado sin variable: app.MapGroup("...")....MapPost(...)
                anterior = list(re.finditer(r'app\.MapGroup\("([^"]+)"\)', texto[:m.start()]))
                prefijo, pol_grupo = (anterior[-1].group(1), "") if anterior else ("", "")
            else:
                prefijo, pol_grupo = grupos.get(m.group(1), ("", ""))
            ruta = (prefijo + m.group(3)).rstrip("/") or "/"
            ruta = re.sub(r"\{(\w+):\w+\}", r"{\1}", ruta)
            if "AllowAnonymous" in bloque:
                acceso = "Público"
            elif (pol := re.search(r"RequireAuthorization\(([^)]*)\)", bloque)):
                acceso = pol.group(1)
            elif (rol := re.search(r"RequireRole\(([^)]*)\)", bloque)):
                acceso = rol.group(1)
            else:
                acceso = pol_grupo or "Autenticado"
            acceso = re.sub(r"p => p\.RequireRole\(", "", acceso)
            for clave, roles in POLITICAS.items():
                if clave in acceso:
                    acceso = roles
                    break
            acceso = acceso.replace("Roles.Administrador", "Admin").replace("Roles.", "").replace(")", "")
            resultado[(m.group(2).upper(), ruta)] = acceso or "Autenticado"
    return resultado


def api():
    doc = json.loads((DATOS / "openapi.json").read_text(encoding="utf-8"))
    accesos = autorizaciones()
    por_tag = defaultdict(list)
    for ruta, operaciones in doc["paths"].items():
        for metodo, op in operaciones.items():
            tag = (op.get("tags") or ["Otros"])[0]
            acceso = accesos.get((metodo.upper(), ruta), "Autenticado")
            if ruta.startswith("/api/v1/publico") or ruta == "/health":
                acceso = "Público"
            if ruta == "/api/v1/jobs/alertas":
                acceso = "Clave X-Api-Key"
            por_tag[tag].append((ruta, metodo.upper(), op.get("summary", "").replace("|", "/"), acceso))
    total = sum(len(v) for v in por_tag.values())
    md = [
        "---",
        "titulo: Anexo B. Catálogo de la API REST",
        "subtitulo: Endpoints de la versión 1 generados desde el documento OpenAPI",
        "version: 2.0",
        "---",
        "# Origen y uso",
        f"La API expone **{len(doc['paths'])} rutas y {total} operaciones** bajo `/api/v1`. Este catálogo se generó desde el documento "
        "OpenAPI que publica la propia API (`GET /openapi/v1.json`, interfaz interactiva en `/swagger`) y la columna de acceso se leyó "
        "de las políticas declaradas en `backend/src/Ci2dt2.Api/Endpoints`. Las políticas aplican la matriz de roles; además, "
        "`AccesoRecursos` limita el alcance por programa o proyecto (un Coordinador solo actúa sobre su programa; un investigador, "
        "sobre sus proyectos) y responde 404 cuando el recurso existe pero no le pertenece.",
        "",
        "Convenciones: autenticación con `Authorization: Bearer <JWT>`; errores de validación 400 con detalle por campo; errores de "
        "regla de negocio 422 con `{ \"error\": \"…\" }`; 403 por rol y 404 por alcance; fechas en ISO 8601.",
        "",
    ]
    for tag in sorted(por_tag, key=lambda t: -len(por_tag[t])):
        md.append(f"# {tag}")
        md.append("| Método | Ruta | Descripción | Acceso |")
        md.append("|---|---|---|---|")
        for ruta, metodo, resumen, acceso in sorted(por_tag[tag]):
            md.append(f"| {metodo} | `{ruta}` | {resumen} | {acceso} |")
        md.append("")
    (DESTINO / "_anexo_api.md").write_text("\n".join(md), encoding="utf-8")
    return len(doc["paths"]), total


if __name__ == "__main__":
    DESTINO.mkdir(parents=True, exist_ok=True)
    print("Diccionario:", diccionario())
    print("API:", api())
