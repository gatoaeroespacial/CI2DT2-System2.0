using System.Globalization;
using System.Text;
using System.Text.Json;
using Ci2dt2.Application.Common;
using Ci2dt2.Application.Convocatorias;
using Ci2dt2.Application.Cronogramas;
using Ci2dt2.Application.Documentos;
using Ci2dt2.Application.Proyectos;
using Ci2dt2.Application.Seguridad;
using Ci2dt2.Domain;
using Ci2dt2.Domain.Entities;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Ci2dt2.Application.Asistente;

/// <summary>
/// Formulación guiada por IA: plantillas reutilizables (anexos técnicos), secciones dinámicas que la IA y el
/// usuario agregan, quitan o reordenan, conversación persistente que va redactando el borrador, cronograma base
/// y formalización de la propuesta como proyecto "En elaboración".
/// </summary>
public sealed class FormulacionGuiadaService(
    IApplicationDbContext db,
    IAgenteFormulacionGuiada agente,
    ProyectosService proyectos,
    PostulacionesService postulaciones,
    DocumentosService documentos,
    HitosService hitos,
    IExportadorBorradorService exportadorDocx,
    IExportadorCronograma exportadorCronograma,
    IValidator<CrearProyectoRequest> validadorProyecto,
    IValidator<FuenteRequest> validadorFuente,
    TimeProvider reloj)
{
    public const int MaxCaracteresDocumento = 600_000;
    public const int MaxAccionesRedaccionPorTurno = 3;
    private const int MensajesHistorial = 16;

    public const string EstadoFormalizado = "Formalizado";

    /// <summary>Estructura por defecto cuando no se usa plantilla (formato general de proyecto de I+D+i).</summary>
    public static readonly IReadOnlyList<SeccionPlantilla> EstructuraPredeterminada =
    [
        new("1", "Identificación del proyecto", 1, "Título, entidad proponente, programa, línea de investigación, duración y valor."),
        new("2", "Resumen ejecutivo", 1, "Síntesis autosuficiente: problema, objetivo, metodología, resultados e impacto (máximo 300 palabras)."),
        new("3", "Planteamiento del problema y justificación", 1, "Problema, causas y efectos con evidencia; por qué es pertinente y urgente atenderlo."),
        new("4", "Marco conceptual y estado del arte", 1, "Conceptos, antecedentes y brecha de conocimiento que aborda el proyecto, con referencias."),
        new("5", "Objetivos", 1, "Objetivo general (verbo en infinitivo, medible) y de 3 a 5 objetivos específicos."),
        new("6", "Metodología", 1, "Fases, actividades, métodos, instrumentos y criterios de validación por objetivo específico."),
        new("7", "Resultados esperados e impactos", 1, "Productos verificables, indicadores, beneficiarios e impactos científicos, sociales y económicos."),
        new("8", "Cronograma", 1, "Fases, actividades e hitos por mes, coherentes con la metodología."),
        new("9", "Presupuesto y fuentes de financiación", 1, "Rubros, valores, contrapartidas en efectivo y especie, y entidad que aporta cada recurso."),
        new("10", "Riesgos y sostenibilidad", 1, "Riesgos con medidas de mitigación y condiciones para que los resultados continúen."),
        new("11", "Bibliografía", 1, "Referencias citadas en el documento."),
    ];

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private DateTime Ahora => reloj.GetUtcNow().UtcDateTime;

    // ===================== Plantillas =====================

    public async Task<IReadOnlyList<PlantillaItem>> ListarPlantillasAsync(int? convocatoriaId, CancellationToken ct = default)
    {
        var consulta = db.PlantillasFormulacion.AsNoTracking().Where(p => p.Activo);
        if (convocatoriaId is { } id)
            consulta = consulta.Where(p => p.ConvocatoriaId == id || p.ConvocatoriaId == null);
        var lista = await consulta
            .OrderByDescending(p => p.CreadoEn)
            .Select(p => new { p.Id, p.Nombre, p.Descripcion, p.ConvocatoriaId, Convocatoria = p.Convocatoria != null ? p.Convocatoria.Nombre : null, p.NombreArchivo, p.SeccionesJson, p.CreadoEn })
            .ToListAsync(ct);
        return lista.Select(p => new PlantillaItem(p.Id, p.Nombre, p.Descripcion, p.ConvocatoriaId, p.Convocatoria, p.NombreArchivo,
            LeerSecciones(p.SeccionesJson).Count, p.CreadoEn)).ToList();
    }

    public async Task<PlantillaDetalle> ObtenerPlantillaAsync(int id, CancellationToken ct = default)
    {
        var p = await db.PlantillasFormulacion.AsNoTracking().Include(x => x.Convocatoria)
            .FirstOrDefaultAsync(x => x.Id == id && x.Activo, ct) ?? throw new NoEncontradoException("La plantilla no existe.");
        return new PlantillaDetalle(p.Id, p.Nombre, p.Descripcion, p.ConvocatoriaId, p.Convocatoria?.Nombre, p.NombreArchivo, LeerSecciones(p.SeccionesJson));
    }

    /// <summary>La IA lee el documento (anexo técnico, formato de la convocatoria) y extrae su estructura de secciones.</summary>
    public async Task<PlantillaDetalle> CrearPlantillaAsync(
        string texto, string nombreArchivo, string? nombre, int? convocatoriaId, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(texto))
            throw new ReglaNegocioException("No se pudo leer texto del documento de la plantilla.");
        if (texto.Length > MaxCaracteresDocumento)
            throw new ReglaNegocioException($"La plantilla supera el máximo de {MaxCaracteresDocumento:N0} caracteres.");
        if (convocatoriaId is { } cid && !await db.Convocatorias.AnyAsync(c => c.Id == cid && c.Activo, ct))
            throw new ReglaNegocioException("La convocatoria no existe.");

        var estructura = await agente.ExtraerEstructuraPlantillaAsync(texto, nombreArchivo, ct);
        var secciones = Normalizar(estructura.Secciones);
        if (secciones.Count == 0)
            throw new ReglaNegocioException("La IA no encontró secciones en el documento. Verifique que sea una plantilla o un anexo con estructura de contenido.");

        var plantilla = new PlantillaFormulacion
        {
            Nombre = Recortar(string.IsNullOrWhiteSpace(nombre) ? estructura.NombreSugerido : nombre.Trim(), 250),
            Descripcion = estructura.Descripcion is null ? null : Recortar(estructura.Descripcion, 1000),
            ConvocatoriaId = convocatoriaId,
            NombreArchivo = Recortar(Path.GetFileName(nombreArchivo), 250),
            SeccionesJson = JsonSerializer.Serialize(secciones, Json),
            CreadoEn = Ahora,
            CreadoPorId = actor.Id,
        };
        db.PlantillasFormulacion.Add(plantilla);
        await db.SaveChangesAsync(ct);
        return await ObtenerPlantillaAsync(plantilla.Id, ct);
    }

    public async Task EliminarPlantillaAsync(int id, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var p = await db.PlantillasFormulacion.FirstOrDefaultAsync(x => x.Id == id && x.Activo, ct)
            ?? throw new NoEncontradoException("La plantilla no existe.");
        if (p.CreadoPorId != actor.Id && !actor.Tiene(Roles.Administrador) && !actor.Tiene(Roles.Director))
            throw new AccesoDenegadoException("Solo quien cargó la plantilla, el Director o el Administrador pueden eliminarla.");
        p.Activo = false;
        p.ActualizadoEn = Ahora;
        await db.SaveChangesAsync(ct);
    }

    // ===================== Formulaciones =====================

    public async Task<int> CrearFormulacionAsync(NuevaFormulacionRequest r, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        IReadOnlyList<SeccionPlantilla> estructura = EstructuraPredeterminada;
        string? nombrePlantilla = null;
        if (r.PlantillaId is { } plantillaId)
        {
            var plantilla = await ObtenerPlantillaAsync(plantillaId, ct);
            estructura = plantilla.Secciones;
            nombrePlantilla = plantilla.Nombre;
        }

        string? convocatoria = null;
        if (r.ConvocatoriaId is { } cid)
            convocatoria = await db.Convocatorias.Where(c => c.Id == cid && c.Activo).Select(c => c.Nombre).FirstOrDefaultAsync(ct)
                ?? throw new ReglaNegocioException("La convocatoria no existe.");
        if (r.ProgramaId is { } pid && !await db.Programas.AnyAsync(p => p.Id == pid && p.Activo, ct))
            throw new ReglaNegocioException("El programa no existe.");

        var borrador = new BorradorProyecto
        {
            UsuarioId = actor.Id,
            TituloTentativo = string.IsNullOrWhiteSpace(r.TituloTentativo) ? "Nueva propuesta en formulación" : Recortar(r.TituloTentativo.Trim(), 300),
            IdeaCentral = string.IsNullOrWhiteSpace(r.IdeaCentral) ? null : Recortar(r.IdeaCentral.Trim(), 4000),
            ProgramaId = r.ProgramaId,
            ConvocatoriaId = r.ConvocatoriaId,
            ConvocatoriaNombre = convocatoria is null ? null : Recortar(convocatoria, 250),
            PlantillaFormulacionId = r.PlantillaId,
            EstadoAvance = "Ideacion",
            CreadoEn = Ahora,
            CreadoPorId = actor.Id,
        };
        var codigos = new HashSet<string>(StringComparer.Ordinal);
        var orden = 1;
        foreach (var s in estructura)
            borrador.Secciones.Add(NuevaSeccion(s, codigos, orden++, actor.Id));

        var bienvenida = nombrePlantilla is null
            ? "Hola, soy tu asistente de formulación. Armé una estructura general de proyecto en la barra de secciones; puedo ajustarla, agregar o quitar secciones según lo que necesites."
            : $"Hola, soy tu asistente de formulación. Construí la barra de secciones a partir de la plantilla **{nombrePlantilla}** ({estructura.Count} secciones y subsecciones), con la orientación de cada una.";
        bienvenida += string.IsNullOrWhiteSpace(r.IdeaCentral)
            ? "\n\nPara empezar, cuéntame la idea del proyecto: ¿qué problema quieres resolver, con quién y dónde?"
            : "\n\nYa tengo tu idea inicial. Si quieres, empiezo por el problema y los objetivos, o dime por dónde prefieres arrancar.";
        borrador.Mensajes.Add(new BorradorProyectoMensaje
        {
            Rol = "asistente",
            Texto = bienvenida,
            TipoMensaje = "chat",
            MetadatosJson = JsonSerializer.Serialize(new
            {
                sugerencias = string.IsNullOrWhiteSpace(r.IdeaCentral)
                    ? new[] { "Te cuento mi idea", "Ayúdame a encontrar una idea a partir de la convocatoria" }
                    : ["Empieza por el problema y los objetivos", "Propón la estructura de la metodología", "Revisa si la idea encaja con la convocatoria"],
            }, Json),
            FechaUtc = Ahora,
        });

        db.BorradoresProyecto.Add(borrador);
        await db.SaveChangesAsync(ct);
        return borrador.Id;
    }

    /// <summary>
    /// Elimina (borrado lógico) una formulación en curso. Las ya formalizadas se conservan porque
    /// guardan el cronograma base del proyecto creado.
    /// </summary>
    public async Task EliminarFormulacionAsync(int borradorId, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var borrador = await CargarAsync(borradorId, actor, ct);
        if (borrador.ProyectoId is not null)
            throw new ReglaNegocioException("La formulación ya se formalizó como proyecto y no se puede eliminar.");
        borrador.Activo = false;
        borrador.ActualizadoEn = Ahora;
        await db.SaveChangesAsync(ct);
    }

    public async Task ActualizarContextoAsync(int borradorId, ActualizarContextoRequest r, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var borrador = await CargarAsync(borradorId, actor, ct);
        if (r.TituloTentativo is not null)
        {
            if (string.IsNullOrWhiteSpace(r.TituloTentativo))
                throw new ReglaNegocioException("El título no puede quedar vacío.");
            borrador.TituloTentativo = Recortar(r.TituloTentativo.Trim(), 300);
        }
        if (r.IdeaCentral is not null)
            borrador.IdeaCentral = string.IsNullOrWhiteSpace(r.IdeaCentral) ? null : Recortar(r.IdeaCentral.Trim(), 4000);
        if (r.ProgramaId is { } pid)
        {
            if (!await db.Programas.AnyAsync(p => p.Id == pid && p.Activo, ct))
                throw new ReglaNegocioException("El programa no existe.");
            borrador.ProgramaId = pid;
        }
        if (r.QuitarConvocatoria)
        {
            borrador.ConvocatoriaId = null;
            borrador.ConvocatoriaNombre = null;
        }
        else if (r.ConvocatoriaId is { } cid)
        {
            borrador.ConvocatoriaNombre = Recortar(await db.Convocatorias.Where(c => c.Id == cid && c.Activo).Select(c => c.Nombre).FirstOrDefaultAsync(ct)
                ?? throw new ReglaNegocioException("La convocatoria no existe."), 250);
            borrador.ConvocatoriaId = cid;
        }
        borrador.ActualizadoEn = Ahora;
        await db.SaveChangesAsync(ct);
    }

    /// <summary>Guarda el texto de los términos de referencia (TDR) que la IA usará como referencia.</summary>
    public async Task GuardarTdrAsync(int borradorId, string texto, string nombreArchivo, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(texto))
            throw new ReglaNegocioException("No se pudo leer texto de los términos de referencia.");
        if (texto.Length > MaxCaracteresDocumento)
            throw new ReglaNegocioException($"Los términos de referencia superan el máximo de {MaxCaracteresDocumento:N0} caracteres.");
        var borrador = await CargarAsync(borradorId, actor, ct);
        borrador.TextoTdr = texto;
        if (string.IsNullOrWhiteSpace(borrador.ConvocatoriaNombre))
            borrador.ConvocatoriaNombre = Recortar(Path.GetFileNameWithoutExtension(nombreArchivo), 250);
        borrador.ActualizadoEn = Ahora;
        db.BorradorProyectoMensajes.Add(new BorradorProyectoMensaje
        {
            BorradorProyectoId = borradorId,
            Rol = "sistema",
            Texto = $"Se cargaron los términos de referencia ({Path.GetFileName(nombreArchivo)}). El asistente los tendrá en cuenta al redactar.",
            TipoMensaje = "analisis_tdr",
            FechaUtc = Ahora,
        });
        await db.SaveChangesAsync(ct);
    }

    /// <summary>Aplica una plantilla a un borrador existente: agrega las secciones que falten y conserva el contenido redactado.</summary>
    public async Task<int> AplicarPlantillaAsync(int borradorId, int plantillaId, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var borrador = await CargarAsync(borradorId, actor, ct, conSecciones: true);
        var plantilla = await ObtenerPlantillaAsync(plantillaId, ct);
        var activas = borrador.Secciones.Where(s => s.Activo).ToList();
        var codigos = borrador.Secciones.Select(s => s.CodigoSeccion).ToHashSet(StringComparer.Ordinal);
        var porTitulo = activas.GroupBy(s => Clave(s.TituloSeccion)).ToDictionary(g => g.Key, g => g.First());

        // Las secciones de la plantilla van primero y en su orden; las propias del borrador que no estén se conservan al final.
        var nuevas = 0;
        var orden = 1;
        var usadas = new HashSet<BorradorProyectoSeccion>();
        foreach (var s in plantilla.Secciones)
        {
            if (porTitulo.TryGetValue(Clave(s.Titulo), out var existente))
            {
                existente.Orden = orden++;
                existente.Numero = s.Numero;
                existente.Nivel = s.Nivel;
                existente.Guia = s.Guia;
                usadas.Add(existente);
                continue;
            }
            borrador.Secciones.Add(NuevaSeccion(s, codigos, orden++, actor.Id));
            nuevas++;
        }
        foreach (var s in activas.Where(s => !usadas.Contains(s)).OrderBy(s => s.Orden))
            s.Orden = orden++;

        borrador.PlantillaFormulacionId = plantillaId;
        borrador.ActualizadoEn = Ahora;
        db.BorradorProyectoMensajes.Add(new BorradorProyectoMensaje
        {
            BorradorProyectoId = borradorId,
            Rol = "sistema",
            Texto = $"Se aplicó la plantilla \"{plantilla.Nombre}\": {nuevas} sección(es) nueva(s); el contenido ya redactado se conservó.",
            TipoMensaje = "chat",
            FechaUtc = Ahora,
        });
        await db.SaveChangesAsync(ct);
        return nuevas;
    }

    // ----- Secciones (el usuario también puede ajustarlas) -----

    public async Task<string> AgregarSeccionAsync(int borradorId, AgregarSeccionRequest r, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(r.Titulo))
            throw new ReglaNegocioException("El título de la sección es obligatorio.");
        var borrador = await CargarAsync(borradorId, actor, ct, conSecciones: true);
        var seccion = Insertar(borrador, r.Titulo, r.Guia, r.DespuesDe, Math.Clamp(r.Nivel, 1, 2), actor.Id);
        borrador.ActualizadoEn = Ahora;
        await db.SaveChangesAsync(ct);
        return seccion.CodigoSeccion;
    }

    public async Task EditarSeccionAsync(int borradorId, string codigo, EditarSeccionRequest r, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var borrador = await CargarAsync(borradorId, actor, ct, conSecciones: true);
        var seccion = Seccion(borrador, codigo);
        if (r.Titulo is not null)
        {
            if (string.IsNullOrWhiteSpace(r.Titulo))
                throw new ReglaNegocioException("El título de la sección es obligatorio.");
            seccion.TituloSeccion = Recortar(r.Titulo.Trim(), 250);
        }
        if (r.Guia is not null)
            seccion.Guia = string.IsNullOrWhiteSpace(r.Guia) ? null : r.Guia.Trim();
        seccion.ActualizadoEn = Ahora;
        borrador.ActualizadoEn = Ahora;
        await db.SaveChangesAsync(ct);
    }

    public async Task EliminarSeccionAsync(int borradorId, string codigo, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var borrador = await CargarAsync(borradorId, actor, ct, conSecciones: true);
        var seccion = Seccion(borrador, codigo);
        seccion.Activo = false;
        seccion.ActualizadoEn = Ahora;
        Renumerar(borrador);
        borrador.ActualizadoEn = Ahora;
        await db.SaveChangesAsync(ct);
    }

    public async Task ReordenarSeccionesAsync(int borradorId, ReordenarSeccionesRequest r, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var borrador = await CargarAsync(borradorId, actor, ct, conSecciones: true);
        var activas = borrador.Secciones.Where(s => s.Activo).ToList();
        var posicion = r.Codigos.Select((c, i) => (c, i)).ToDictionary(x => x.c, x => x.i, StringComparer.Ordinal);
        var orden = 1;
        foreach (var s in activas.OrderBy(s => posicion.TryGetValue(s.CodigoSeccion, out var p) ? p : int.MaxValue).ThenBy(s => s.Orden))
            s.Orden = orden++;
        borrador.ActualizadoEn = Ahora;
        await db.SaveChangesAsync(ct);
    }

    // ===================== Conversación =====================

    /// <summary>
    /// Un turno de la conversación: el agente responde y además actúa sobre el borrador (redacta, agrega,
    /// renombra o quita secciones). Todo queda guardado para retomar la formulación después.
    /// </summary>
    public async Task<TurnoFormulacionResultado> ConversarAsync(int borradorId, MensajeFormulacionRequest r, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(r.Mensaje))
            throw new ReglaNegocioException("Escriba un mensaje para el asistente.");
        if (r.Mensaje.Length > 8000)
            throw new ReglaNegocioException("El mensaje admite máximo 8.000 caracteres.");
        var borrador = await CargarAsync(borradorId, actor, ct, conSecciones: true);
        if (borrador.EstadoAvance == EstadoFormalizado)
            throw new ReglaNegocioException("La propuesta ya fue formalizada; continúe la edición desde la ficha del proyecto.");

        var historial = await db.BorradorProyectoMensajes.AsNoTracking()
            .Where(m => m.BorradorProyectoId == borradorId && m.Rol != "sistema")
            .OrderByDescending(m => m.FechaUtc).ThenByDescending(m => m.Id).Take(MensajesHistorial)
            .Select(m => new MensajeContexto(m.Rol, m.Texto)).ToListAsync(ct);
        historial.Reverse();

        var contexto = await ContextoAsync(borrador, ct);
        var respuesta = await agente.ConversarAsync(new TurnoConversacionRequest(contexto, historial, r.Mensaje.Trim(), r.SeccionEnFoco), ct);

        var aplicadas = AplicarAcciones(borrador, respuesta.Acciones, actor.Id);
        if (!string.IsNullOrWhiteSpace(respuesta.TituloProyecto) && borrador.TituloTentativo.StartsWith("Nueva propuesta", StringComparison.Ordinal))
            borrador.TituloTentativo = Recortar(respuesta.TituloProyecto.Trim(), 300);
        if (!string.IsNullOrWhiteSpace(respuesta.IdeaCentral))
            borrador.IdeaCentral = Recortar(respuesta.IdeaCentral.Trim(), 4000);
        if (borrador.EstadoAvance == "Ideacion" && aplicadas.Any(a => a.Tipo == "redactar_seccion"))
            borrador.EstadoAvance = "EnRedaccion";

        var ahora = Ahora;
        var mensajeUsuario = new BorradorProyectoMensaje
        {
            BorradorProyectoId = borradorId,
            Rol = "usuario",
            Texto = r.Mensaje.Trim(),
            TipoMensaje = "chat",
            SeccionDestino = r.SeccionEnFoco is null ? null : Recortar(r.SeccionEnFoco, 50),
            FechaUtc = ahora,
        };
        var mensajeAsistente = new BorradorProyectoMensaje
        {
            BorradorProyectoId = borradorId,
            Rol = "asistente",
            Texto = string.IsNullOrWhiteSpace(respuesta.Respuesta) ? "Listo." : respuesta.Respuesta.Trim(),
            TipoMensaje = aplicadas.Count > 0 ? "propuesta_seccion" : "chat",
            MetadatosJson = JsonSerializer.Serialize(new { acciones = aplicadas, sugerencias = respuesta.Sugerencias.Take(4) }, Json),
            FechaUtc = ahora.AddMilliseconds(1),
        };
        db.BorradorProyectoMensajes.AddRange(mensajeUsuario, mensajeAsistente);
        borrador.ActualizadoEn = ahora;
        await db.SaveChangesAsync(ct);

        return new TurnoFormulacionResultado(Detalle(mensajeUsuario), Detalle(mensajeAsistente), aplicadas);
    }

    /// <summary>Aplica las acciones del agente con límites: no borra secciones con contenido ni redacta más de tres por turno.</summary>
    internal List<AccionAplicada> AplicarAcciones(BorradorProyecto borrador, IReadOnlyList<AccionAgente> acciones, int usuarioId)
    {
        var aplicadas = new List<AccionAplicada>();
        var redactadas = 0;
        foreach (var a in acciones)
        {
            switch (a.Tipo)
            {
                case "agregar_seccion" when !string.IsNullOrWhiteSpace(a.Titulo):
                    {
                        var nueva = Insertar(borrador, a.Titulo, a.Guia, a.DespuesDe, Math.Clamp(a.Nivel ?? 1, 1, 2), usuarioId);
                        if (!string.IsNullOrWhiteSpace(a.Contenido) && redactadas < MaxAccionesRedaccionPorTurno)
                        {
                            nueva.Contenido = a.Contenido.Trim();
                            nueva.Estado = "Generado";
                            redactadas++;
                        }
                        aplicadas.Add(new AccionAplicada("agregar_seccion", nueva.CodigoSeccion, nueva.TituloSeccion));
                        break;
                    }
                case "redactar_seccion" when !string.IsNullOrWhiteSpace(a.Contenido) && redactadas < MaxAccionesRedaccionPorTurno:
                    {
                        var seccion = Buscar(borrador, a.Codigo, a.Titulo);
                        if (seccion is null)
                        {
                            if (string.IsNullOrWhiteSpace(a.Titulo))
                                break;
                            seccion = Insertar(borrador, a.Titulo, a.Guia, a.DespuesDe, Math.Clamp(a.Nivel ?? 1, 1, 2), usuarioId);
                        }
                        seccion.Contenido = a.Contenido.Trim();
                        seccion.Estado = "Generado";
                        seccion.ActualizadoEn = Ahora;
                        redactadas++;
                        aplicadas.Add(new AccionAplicada("redactar_seccion", seccion.CodigoSeccion, seccion.TituloSeccion));
                        break;
                    }
                case "renombrar_seccion" when !string.IsNullOrWhiteSpace(a.Titulo):
                    {
                        var seccion = Buscar(borrador, a.Codigo, null);
                        if (seccion is null)
                            break;
                        seccion.TituloSeccion = Recortar(a.Titulo.Trim(), 250);
                        aplicadas.Add(new AccionAplicada("renombrar_seccion", seccion.CodigoSeccion, seccion.TituloSeccion));
                        break;
                    }
                case "eliminar_seccion":
                    {
                        // La IA solo quita secciones vacías; las que tienen contenido las retira el usuario.
                        var seccion = Buscar(borrador, a.Codigo, a.Titulo);
                        if (seccion is null || !string.IsNullOrWhiteSpace(seccion.Contenido))
                            break;
                        seccion.Activo = false;
                        aplicadas.Add(new AccionAplicada("eliminar_seccion", seccion.CodigoSeccion, seccion.TituloSeccion));
                        break;
                    }
            }
        }
        if (aplicadas.Any(a => a.Tipo == "eliminar_seccion"))
            Renumerar(borrador);
        return aplicadas;
    }

    // ===================== Cronograma base =====================

    public async Task<CronogramaPropuesto> GenerarCronogramaAsync(int borradorId, GenerarCronogramaRequest r, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var borrador = await CargarAsync(borradorId, actor, ct, conSecciones: true);
        var contexto = await ContextoAsync(borrador, ct);
        var cronograma = Sanear(await agente.GenerarCronogramaAsync(contexto, r.Instrucciones, ct));
        borrador.CronogramaPropuestoJson = JsonSerializer.Serialize(cronograma, Json);
        borrador.ActualizadoEn = Ahora;
        db.BorradorProyectoMensajes.Add(new BorradorProyectoMensaje
        {
            BorradorProyectoId = borradorId,
            Rol = "sistema",
            Texto = $"El asistente generó el cronograma base: {cronograma.DuracionMeses} meses, {cronograma.Fases.Count} fases y {cronograma.Fases.Sum(f => f.Hitos.Count)} hitos.",
            TipoMensaje = "chat",
            FechaUtc = Ahora,
        });
        await db.SaveChangesAsync(ct);
        return cronograma;
    }

    public async Task<CronogramaPropuesto> GuardarCronogramaAsync(int borradorId, CronogramaPropuesto cronograma, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var borrador = await CargarAsync(borradorId, actor, ct);
        var saneado = Sanear(cronograma);
        borrador.CronogramaPropuestoJson = JsonSerializer.Serialize(saneado, Json);
        borrador.ActualizadoEn = Ahora;
        await db.SaveChangesAsync(ct);
        return saneado;
    }

    public async Task<(byte[] Contenido, string Nombre)> ExportarCronogramaAsync(int borradorId, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var borrador = await CargarAsync(borradorId, actor, ct);
        var cronograma = LeerCronograma(borrador.CronogramaPropuestoJson)
            ?? throw new ReglaNegocioException("La propuesta aún no tiene cronograma base.");
        return (exportadorCronograma.GenerarXlsx(borrador.TituloTentativo, cronograma), $"Cronograma base - {NombreArchivo(borrador.TituloTentativo)}.xlsx");
    }

    /// <summary>Cronograma base asociado a un proyecto formalizado desde el asistente.</summary>
    public async Task<CronogramaBaseProyecto> CronogramaBaseDeProyectoAsync(int proyectoId, CancellationToken ct = default)
    {
        var borrador = await db.BorradoresProyecto.AsNoTracking()
            .Where(b => b.ProyectoId == proyectoId && b.Activo && b.CronogramaPropuestoJson != null)
            .OrderByDescending(b => b.Id).FirstOrDefaultAsync(ct);
        if (borrador is null)
            return new CronogramaBaseProyecto(false, false, null, null, null);
        return new CronogramaBaseProyecto(true, borrador.CronogramaAplicadoEn is not null, borrador.CronogramaAplicadoEn, borrador.Id,
            LeerCronograma(borrador.CronogramaPropuestoJson));
    }

    /// <summary>
    /// Tras la aprobación, crea en el cronograma oficial los hitos del cronograma base, con fechas calculadas
    /// desde el inicio del proyecto. Se puede hacer una sola vez; luego los hitos se editan normalmente.
    /// </summary>
    public async Task<HitosDesdeCronogramaResultado> CrearHitosDesdeCronogramaBaseAsync(int proyectoId, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var borrador = await db.BorradoresProyecto
            .Where(b => b.ProyectoId == proyectoId && b.Activo && b.CronogramaPropuestoJson != null)
            .OrderByDescending(b => b.Id).FirstOrDefaultAsync(ct)
            ?? throw new ReglaNegocioException("El proyecto no tiene un cronograma base generado en el asistente.");
        if (borrador.CronogramaAplicadoEn is not null)
            throw new ReglaNegocioException("Los hitos del cronograma base ya se crearon; edítelos en el cronograma del proyecto.");
        var cronograma = LeerCronograma(borrador.CronogramaPropuestoJson)
            ?? throw new ReglaNegocioException("El cronograma base no es válido.");
        var proyecto = await db.Proyectos.AsNoTracking().FirstOrDefaultAsync(p => p.Id == proyectoId && p.Activo, ct)
            ?? throw new NoEncontradoException("El proyecto no existe.");
        if (!await db.Cronogramas.AnyAsync(c => c.ProyectoId == proyectoId && c.Activo, ct))
            throw new ReglaNegocioException("El cronograma oficial se crea cuando el Director registra la aprobación del proyecto.");

        var inicio = proyecto.FechaInicio ?? FechaLocal.Hoy(reloj);
        var tipos = await db.TiposHito.AsNoTracking().Where(t => t.Activo).ToDictionaryAsync(t => Clave(t.Nombre), t => t.Id, ct);
        var advertencias = new List<string>();
        var creados = 0;
        foreach (var hito in cronograma.Fases.SelectMany(f => f.Hitos).OrderBy(h => h.Mes))
        {
            var tipoId = tipos.TryGetValue(Clave(hito.Tipo), out var t) ? t : Catalogo.HitoEntregable;
            var titulo = Recortar($"{hito.Codigo} {hito.Nombre}".Trim(), 200);
            var resultado = await hitos.CrearAsync(proyectoId,
                new HitoRequest(tipoId, titulo, inicio.AddMonths(Math.Max(1, hito.Mes)), proyecto.InvestigadorPrincipalId, HitosService.AlertarDiasPorDefecto, null),
                actor, ct);
            if (resultado.Advertencia is not null && advertencias.Count == 0)
                advertencias.Add(resultado.Advertencia);
            creados++;
        }

        borrador.CronogramaAplicadoEn = Ahora;
        await db.SaveChangesAsync(ct);
        return new HitosDesdeCronogramaResultado(creados, advertencias);
    }

    // ===================== Formalización =====================

    public async Task<PrevisualizacionFormalizacion> PrevisualizarFormalizacionAsync(int borradorId, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var borrador = await CargarAsync(borradorId, actor, ct, conSecciones: true);
        if (borrador.ProyectoId is not null)
            throw new ReglaNegocioException("La propuesta ya fue formalizada.");
        var contexto = await ContextoAsync(borrador, ct);
        var datos = await agente.ExtraerDatosFormalesAsync(contexto, ct);

        var tipos = await db.TiposProyecto.AsNoTracking().Where(t => t.Activo).ToListAsync(ct);
        var tipo = tipos.FirstOrDefault(t => Clave(t.Nombre) == Clave(datos.TipoProyecto ?? "")) ?? tipos.FirstOrDefault(t => t.Id == 1);

        var aliados = await db.Aliados.AsNoTracking().Where(a => a.Activo).Select(a => new { a.Id, a.Nombre }).ToListAsync(ct);
        var fuentes = datos.Fuentes.Select(f =>
        {
            var clave = Clave(f.Entidad ?? "");
            var aliado = clave.Length < 3 ? null
                : aliados.FirstOrDefault(a => Clave(a.Nombre) == clave)
                  ?? aliados.FirstOrDefault(a => Clave(a.Nombre).Contains(clave) || clave.Contains(Clave(a.Nombre)));
            return new FuenteSugerida(
                ValoresProyecto.TiposFuente.Contains(f.TipoFuente) ? f.TipoFuente : "Convocatoria",
                ValoresProyecto.TiposAporte.Contains(f.TipoAporte) ? f.TipoAporte : "Efectivo",
                f.Entidad, aliado?.Id, aliado?.Nombre, f.Monto,
                ValoresProyecto.Monedas.Contains(f.Moneda) ? f.Moneda : "COP");
        }).ToList();

        var pendientes = datos.Pendientes.ToList();
        if (borrador.ProgramaId is null)
            pendientes.Insert(0, "Seleccione el programa al que pertenece la propuesta.");
        if (fuentes.Any(f => f.AliadoId is null && !string.IsNullOrWhiteSpace(f.Entidad)))
            pendientes.Add("Algunas fuentes mencionan entidades que no están en el directorio de aliados; asígnelas o regístrelas después.");

        return new PrevisualizacionFormalizacion(
            Recortar(datos.Titulo, 300), Recortar(datos.Resumen, 4000), borrador.ProgramaId, tipo?.Id, datos.DuracionMeses,
            ValoresProyecto.Monedas.Contains(datos.Moneda) ? datos.Moneda : "COP", datos.PresupuestoTotal, datos.MontoSolicitado,
            borrador.ConvocatoriaId, borrador.ConvocatoriaNombre, fuentes, pendientes, borrador.CronogramaPropuestoJson is not null);
    }

    /// <summary>
    /// Crea la propuesta "En elaboración" con los datos revisados por el usuario: proyecto, fuentes, postulación a la
    /// convocatoria y, como documentos, el documento técnico (.docx) y el cronograma base (.xlsx). Los pasos
    /// opcionales que fallen se informan como advertencias sin deshacer el proyecto.
    /// </summary>
    public async Task<FormalizacionResultado> FormalizarAsync(int borradorId, FormalizarRequest r, UsuarioAutenticado actor, CancellationToken ct = default)
    {
        var borrador = await CargarAsync(borradorId, actor, ct);
        if (borrador.ProyectoId is { } existente)
            throw new ReglaNegocioException($"La propuesta ya fue formalizada (proyecto {existente}).");

        var datos = new CrearProyectoRequest(r.Titulo?.Trim() ?? "", string.IsNullOrWhiteSpace(r.Resumen) ? null : r.Resumen.Trim(),
            r.ProgramaId, r.TipoProyectoId, null, r.FechaInicio, r.FechaFin,
            r.PresupuestoTotal is null && r.Moneda is null ? null : r.Moneda ?? "COP", r.PresupuestoTotal, r.Moneda is null or "COP" ? null : r.TasaCambio);
        var validacion = await validadorProyecto.ValidateAsync(datos, ct);
        if (!validacion.IsValid)
            throw new ReglaNegocioException(validacion.Errors[0].ErrorMessage);
        foreach (var fuente in r.Fuentes ?? [])
        {
            var v = await validadorFuente.ValidateAsync(fuente, ct);
            if (!v.IsValid)
                throw new ReglaNegocioException($"Fuente de financiación: {v.Errors[0].ErrorMessage}");
        }

        var proyectoId = await proyectos.CrearAsync(datos, actor, ct);
        var advertencias = new List<string>();

        foreach (var fuente in r.Fuentes ?? [])
            await Intentar(() => proyectos.CrearFuenteAsync(proyectoId, fuente, actor, ct), "No se registró una fuente de financiación", advertencias);

        if (r.ConvocatoriaId is { } convocatoriaId)
            await Intentar(() => postulaciones.CrearAsync(proyectoId,
                new PostulacionRequest(convocatoriaId, null, null, null, r.MontoSolicitado, r.MontoSolicitado is null ? null : datos.Moneda ?? "COP",
                    r.MontoSolicitado is not null && datos.Moneda is not null and not "COP" ? r.TasaCambio : null, "Pendiente", null, null, null),
                actor, ct), "No se registró la postulación a la convocatoria", advertencias);

        if (r.AdjuntarDocumento)
            await Intentar(async () =>
            {
                var (contenido, nombre) = await exportadorDocx.GenerarDocxAsync(borradorId, actor, ct);
                using var flujo = new MemoryStream(contenido);
                await documentos.CargarAsync("Proyecto", proyectoId, Catalogo.DocPropuestaTecnica, nombre, contenido.Length, flujo, actor, ct);
            }, "No se adjuntó el documento técnico", advertencias);

        if (r.AdjuntarCronograma && LeerCronograma(borrador.CronogramaPropuestoJson) is { } cronograma)
            await Intentar(async () =>
            {
                var contenido = exportadorCronograma.GenerarXlsx(datos.Titulo, cronograma);
                using var flujo = new MemoryStream(contenido);
                await documentos.CargarAsync("Proyecto", proyectoId, Catalogo.DocCronogramaBase,
                    $"Cronograma base - {NombreArchivo(datos.Titulo)}.xlsx", contenido.Length, flujo, actor, ct);
            }, "No se adjuntó el cronograma base", advertencias);

        var codigo = await db.Proyectos.Where(p => p.Id == proyectoId).Select(p => p.Codigo).FirstAsync(ct);
        var cargado = await db.BorradoresProyecto.FirstAsync(b => b.Id == borradorId, ct);
        cargado.ProyectoId = proyectoId;
        cargado.EstadoAvance = EstadoFormalizado;
        cargado.TituloTentativo = Recortar(datos.Titulo, 300);
        cargado.ActualizadoEn = Ahora;
        db.BorradorProyectoMensajes.Add(new BorradorProyectoMensaje
        {
            BorradorProyectoId = borradorId,
            Rol = "sistema",
            Texto = $"Propuesta formalizada como {codigo}. Revísela en la ficha del proyecto y envíela a revisión cuando esté lista.",
            TipoMensaje = "chat",
            MetadatosJson = JsonSerializer.Serialize(new { proyectoId, codigo }, Json),
            FechaUtc = Ahora,
        });
        await db.SaveChangesAsync(ct);
        return new FormalizacionResultado(proyectoId, codigo ?? "", advertencias);
    }

    // ===================== Apoyo =====================

    private async Task<BorradorProyecto> CargarAsync(int id, UsuarioAutenticado actor, CancellationToken ct, bool conSecciones = false)
    {
        var consulta = db.BorradoresProyecto.Include(b => b.Programa).AsQueryable();
        if (conSecciones)
            consulta = consulta.Include(b => b.Secciones);
        var borrador = await consulta.FirstOrDefaultAsync(b => b.Id == id && b.Activo, ct)
            ?? throw new NoEncontradoException("La formulación no existe.");
        if (borrador.UsuarioId != actor.Id && !actor.Tiene(Roles.Administrador) && !actor.Tiene(Roles.Director))
            throw new NoEncontradoException("La formulación no existe.");
        return borrador;
    }

    private async Task<ContextoFormulacion> ContextoAsync(BorradorProyecto b, CancellationToken ct)
    {
        string? plantilla = null;
        if (b.PlantillaFormulacionId is { } pid)
            plantilla = await db.PlantillasFormulacion.Where(p => p.Id == pid).Select(p => p.Nombre).FirstOrDefaultAsync(ct);
        string? metadata = b.ConvocatoriaMetadataJson;
        if (metadata is null && b.ConvocatoriaId is { } cid)
        {
            var c = await db.Convocatorias.AsNoTracking().Where(x => x.Id == cid)
                .Select(x => new { x.Nombre, x.Numero, x.FechaCierre, x.Moneda, x.MontoMaximo, x.Plataforma }).FirstOrDefaultAsync(ct);
            if (c is not null)
                metadata = JsonSerializer.Serialize(c, Json);
        }
        var secciones = b.Secciones.Where(s => s.Activo).OrderBy(s => s.Orden)
            .Select(s => new SeccionContexto(s.CodigoSeccion, s.Numero, s.TituloSeccion, s.Nivel, s.Guia, s.Estado, s.Contenido))
            .ToList();
        return new ContextoFormulacion(b.TituloTentativo, b.IdeaCentral, b.Programa?.Nombre, b.LineaInvestigacion,
            b.ConvocatoriaNombre, metadata, b.TextoTdr, plantilla, secciones, b.CronogramaPropuestoJson);
    }

    private static async Task Intentar(Func<Task> paso, string error, List<string> advertencias)
    {
        try
        {
            await paso();
        }
        catch (Exception e) when (e is ReglaNegocioException or AccesoDenegadoException or NoEncontradoException)
        {
            advertencias.Add($"{error}: {e.Message}");
        }
    }

    private BorradorProyectoSeccion NuevaSeccion(SeccionPlantilla s, HashSet<string> codigos, int orden, int usuarioId) => new()
    {
        CodigoSeccion = Codigo(s.Numero, s.Titulo, codigos),
        TituloSeccion = Recortar(s.Titulo, 250),
        Numero = string.IsNullOrWhiteSpace(s.Numero) ? null : Recortar(s.Numero, 20),
        Nivel = Math.Clamp(s.Nivel, 1, 2),
        Guia = s.Guia,
        Orden = orden,
        Contenido = "",
        Estado = "Vacio",
        CreadoEn = Ahora,
        CreadoPorId = usuarioId,
    };

    private BorradorProyectoSeccion Insertar(BorradorProyecto borrador, string titulo, string? guia, string? despuesDe, int nivel, int usuarioId)
    {
        var codigos = borrador.Secciones.Select(s => s.CodigoSeccion).ToHashSet(StringComparer.Ordinal);
        var activas = borrador.Secciones.Where(s => s.Activo).OrderBy(s => s.Orden).ToList();
        var anterior = despuesDe is null ? null : Buscar(borrador, despuesDe, despuesDe);
        var posicion = anterior is null ? activas.Count : activas.IndexOf(anterior) + 1;
        var seccion = NuevaSeccion(new SeccionPlantilla(null, titulo.Trim(), nivel, guia), codigos, 0, usuarioId);
        seccion.BorradorProyectoId = borrador.Id;
        activas.Insert(posicion, seccion);
        borrador.Secciones.Add(seccion);
        for (var i = 0; i < activas.Count; i++)
            activas[i].Orden = i + 1;
        return seccion;
    }

    private static BorradorProyectoSeccion? Buscar(BorradorProyecto borrador, string? codigo, string? titulo)
    {
        var activas = borrador.Secciones.Where(s => s.Activo);
        return (codigo is null ? null : activas.FirstOrDefault(s => s.CodigoSeccion == codigo))
            ?? (titulo is null ? null : activas.FirstOrDefault(s => Clave(s.TituloSeccion) == Clave(titulo)))
            ?? (codigo is null ? null : activas.FirstOrDefault(s => s.Numero == codigo));
    }

    private static BorradorProyectoSeccion Seccion(BorradorProyecto borrador, string codigo) =>
        borrador.Secciones.FirstOrDefault(s => s.CodigoSeccion == codigo && s.Activo)
        ?? throw new NoEncontradoException("La sección no existe.");

    private static void Renumerar(BorradorProyecto borrador)
    {
        var orden = 1;
        foreach (var s in borrador.Secciones.Where(s => s.Activo).OrderBy(s => s.Orden))
            s.Orden = orden++;
    }

    /// <summary>Código estable y legible: "s5_1" para la sección 5.1, o el título normalizado si no tiene número.</summary>
    internal static string Codigo(string? numero, string titulo, HashSet<string> existentes)
    {
        var numeroLimpio = string.IsNullOrWhiteSpace(numero) ? "" : new string(numero.Where(c => char.IsLetterOrDigit(c) || c == '.').ToArray()).Trim('.');
        var baseCodigo = numeroLimpio.Length > 0
            ? "s" + numeroLimpio.Replace('.', '_').ToLowerInvariant()
            : Clave(titulo).Replace(' ', '_');
        if (baseCodigo.Length == 0)
            baseCodigo = "seccion";
        baseCodigo = baseCodigo.Length > 44 ? baseCodigo[..44].TrimEnd('_') : baseCodigo;
        var codigo = baseCodigo;
        for (var i = 2; !existentes.Add(codigo); i++)
            codigo = $"{baseCodigo}_{i}";
        return codigo;
    }

    /// <summary>Texto en minúsculas, sin tildes ni signos, para comparar títulos y nombres.</summary>
    internal static string Clave(string texto)
    {
        var normalizado = texto.Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder();
        foreach (var c in normalizado)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) == UnicodeCategory.NonSpacingMark)
                continue;
            sb.Append(char.IsLetterOrDigit(c) ? char.ToLowerInvariant(c) : ' ');
        }
        return string.Join(' ', sb.ToString().Split(' ', StringSplitOptions.RemoveEmptyEntries));
    }

    internal static List<SeccionPlantilla> Normalizar(IEnumerable<SeccionPlantilla> secciones) =>
        secciones.Where(s => !string.IsNullOrWhiteSpace(s.Titulo))
            .Select(s => new SeccionPlantilla(
                string.IsNullOrWhiteSpace(s.Numero) ? null : s.Numero.Trim().TrimEnd('.'),
                Recortar(s.Titulo.Trim(), 250),
                Math.Clamp(s.Nivel, 1, 2),
                string.IsNullOrWhiteSpace(s.Guia) ? null : s.Guia.Trim()))
            .Take(150)
            .ToList();

    internal static CronogramaPropuesto Sanear(CronogramaPropuesto c)
    {
        var duracion = Math.Clamp(c.DuracionMeses, 1, 120);
        var fases = c.Fases.Where(f => !string.IsNullOrWhiteSpace(f.Nombre)).Select((f, i) =>
        {
            var inicio = Math.Clamp(f.MesInicio, 1, duracion);
            var fin = Math.Clamp(Math.Max(f.MesFin, inicio), inicio, duracion);
            return new FasePropuesta(
                string.IsNullOrWhiteSpace(f.Codigo) ? $"F{i + 1}" : Recortar(f.Codigo.Trim(), 20), Recortar(f.Nombre.Trim(), 200), f.Objetivo,
                inicio, fin,
                (f.Actividades ?? []).Where(a => !string.IsNullOrWhiteSpace(a.Nombre)).Select((a, j) =>
                {
                    var ai = Math.Clamp(a.MesInicio, 1, duracion);
                    return new ActividadPropuesta(string.IsNullOrWhiteSpace(a.Codigo) ? $"A{i + 1}.{j + 1}" : Recortar(a.Codigo.Trim(), 20),
                        Recortar(a.Nombre.Trim(), 300), ai, Math.Clamp(Math.Max(a.MesFin, ai), ai, duracion), a.Responsable);
                }).ToList(),
                (f.Hitos ?? []).Where(h => !string.IsNullOrWhiteSpace(h.Nombre)).Select((h, j) =>
                    new HitoPropuesto(string.IsNullOrWhiteSpace(h.Codigo) ? $"H{i + 1}.{j + 1}" : Recortar(h.Codigo.Trim(), 20),
                        Recortar(h.Nombre.Trim(), 180), string.IsNullOrWhiteSpace(h.Tipo) ? "Entregable" : h.Tipo.Trim(),
                        Math.Clamp(h.Mes, 1, duracion), h.AvanceEsperado, h.Evidencia)).ToList());
        }).ToList();
        return new CronogramaPropuesto(duracion, c.Supuestos, fases);
    }

    internal static CronogramaPropuesto? LeerCronograma(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return null;
        try
        {
            return JsonSerializer.Deserialize<CronogramaPropuesto>(json, Json);
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private static IReadOnlyList<SeccionPlantilla> LeerSecciones(string json)
    {
        try
        {
            return JsonSerializer.Deserialize<List<SeccionPlantilla>>(json, Json) ?? [];
        }
        catch (JsonException)
        {
            return [];
        }
    }

    private static BorradorMensajeDetalle Detalle(BorradorProyectoMensaje m) =>
        new(m.Id, m.Rol, m.Texto, m.TipoMensaje, m.SeccionDestino, m.MetadatosJson, m.FechaUtc);

    private static string NombreArchivo(string titulo)
    {
        var limpio = new string(titulo.Where(c => !Path.GetInvalidFileNameChars().Contains(c)).ToArray()).Trim();
        return limpio.Length > 80 ? limpio[..80].Trim() : limpio;
    }

    private static string Recortar(string texto, int maximo) => texto.Length > maximo ? texto[..maximo] : texto;
}
