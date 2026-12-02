using Ci2dt2.Api.Infraestructura;
using Ci2dt2.Application.Asistente;
using Ci2dt2.Application.Common;
using Ci2dt2.Application.Documentos;
using Ci2dt2.Application.Seguridad;
using Microsoft.AspNetCore.Mvc;

namespace Ci2dt2.Api.Endpoints;

/// <summary>
/// Formulación guiada por IA: plantillas (anexos técnicos), conversación persistente que redacta el borrador,
/// secciones dinámicas, cronograma base y formalización de la propuesta.
/// </summary>
public sealed class FormulacionGuiadaEndpoints : IEndpointModule
{
    public static void Map(IEndpointRouteBuilder app)
    {
        var plantillas = app.MapGroup("/api/v1/proyectos/asistente/plantillas")
            .WithTags("Proyectos - Formulación guiada")
            .RequireAuthorization(Politicas.CrearPropuestas);

        plantillas.MapGet("/", async (int? convocatoriaId, FormulacionGuiadaService s, CancellationToken ct) =>
                Results.Ok(await s.ListarPlantillasAsync(convocatoriaId, ct)))
            .WithSummary("Plantillas de formulación disponibles (generales y de la convocatoria indicada)")
            .Produces<IReadOnlyList<PlantillaItem>>();

        plantillas.MapGet("/{id:int}", async (int id, FormulacionGuiadaService s, CancellationToken ct) =>
                Results.Ok(await s.ObtenerPlantillaAsync(id, ct)))
            .WithSummary("Estructura de secciones de una plantilla")
            .Produces<PlantillaDetalle>();

        plantillas.MapPost("/", async ([FromForm] IFormFile? archivo, [FromForm] string? nombre, [FromForm] int? convocatoriaId,
                IDocumentParserService parser, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
            {
                var texto = await LeerAsync(archivo, parser, ct);
                var plantilla = await s.CrearPlantillaAsync(texto, archivo!.FileName, nombre, convocatoriaId, http.User.UsuarioAutenticado(), ct);
                return Results.Created($"/api/v1/proyectos/asistente/plantillas/{plantilla.Id}", plantilla);
            })
            .DisableAntiforgery()
            .WithSummary("La IA lee una plantilla o anexo técnico (PDF o DOCX) y guarda su estructura de secciones")
            .Produces<PlantillaDetalle>(StatusCodes.Status201Created)
            .Produces<ErrorApi>(StatusCodes.Status422UnprocessableEntity);

        plantillas.MapDelete("/{id:int}", async (int id, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
            {
                await s.EliminarPlantillaAsync(id, http.User.UsuarioAutenticado(), ct);
                return Results.NoContent();
            })
            .WithSummary("Retira una plantilla (borrado lógico)");

        var formulaciones = app.MapGroup("/api/v1/proyectos/asistente/formulaciones")
            .WithTags("Proyectos - Formulación guiada")
            .RequireAuthorization(Politicas.CrearPropuestas);

        formulaciones.MapPost("/", async (NuevaFormulacionRequest r, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
            {
                var id = await s.CrearFormulacionAsync(r, http.User.UsuarioAutenticado(), ct);
                return Results.Created($"/api/v1/proyectos/asistente/borradores/{id}", new { id });
            })
            .WithSummary("Inicia una formulación con la estructura de una plantilla (o la general) y el saludo del asistente");

        formulaciones.MapDelete("/{id:int}", async (int id, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
            {
                await s.EliminarFormulacionAsync(id, http.User.UsuarioAutenticado(), ct);
                return Results.NoContent();
            })
            .WithSummary("Elimina una formulación que aún no se ha formalizado (borrado lógico)")
            .Produces(StatusCodes.Status204NoContent)
            .Produces<ErrorApi>(StatusCodes.Status422UnprocessableEntity);

        formulaciones.MapPut("/{id:int}/contexto", async (int id, ActualizarContextoRequest r, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
            {
                await s.ActualizarContextoAsync(id, r, http.User.UsuarioAutenticado(), ct);
                return Results.NoContent();
            })
            .WithSummary("Actualiza título, idea central, programa o convocatoria de la formulación");

        formulaciones.MapPost("/{id:int}/tdr", async (int id, [FromForm] IFormFile? archivo, IDocumentParserService parser,
                FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
            {
                var texto = await LeerAsync(archivo, parser, ct);
                await s.GuardarTdrAsync(id, texto, archivo!.FileName, http.User.UsuarioAutenticado(), ct);
                return Results.NoContent();
            })
            .DisableAntiforgery()
            .WithSummary("Carga los términos de referencia (PDF o DOCX) para que el asistente los use al redactar");

        formulaciones.MapPost("/{id:int}/tdr/convocatoria/{documentoId:int}", async (int id, int documentoId, DocumentosService documentos,
                IDocumentParserService parser, FormulacionGuiadaService s, BorradorProyectosService borradores, HttpContext http, CancellationToken ct) =>
            {
                var usuario = http.User.UsuarioAutenticado();
                var borrador = await borradores.ObtenerBorradorAsync(id, usuario, ct);
                if (borrador?.ConvocatoriaId is not { } convocatoriaId)
                    return Results.UnprocessableEntity(new ErrorApi("Seleccione primero la convocatoria de la formulación."));
                var documento = await documentos.ExtraerTdrConvocatoriaParaEvaluacionAsync(convocatoriaId, documentoId, usuario, parser, ct);
                await s.GuardarTdrAsync(id, documento.TextoCompleto, documento.NombreArchivo, usuario, ct);
                return Results.NoContent();
            })
            .WithSummary("Usa como términos de referencia un documento adjunto a la convocatoria del catálogo");

        formulaciones.MapPost("/{id:int}/plantilla/{plantillaId:int}", async (int id, int plantillaId, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
                Results.Ok(new { seccionesNuevas = await s.AplicarPlantillaAsync(id, plantillaId, http.User.UsuarioAutenticado(), ct) }))
            .WithSummary("Aplica una plantilla al borrador: agrega las secciones que falten sin perder lo redactado");

        formulaciones.MapPost("/{id:int}/secciones", async (int id, AgregarSeccionRequest r, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
                Results.Ok(new { codigo = await s.AgregarSeccionAsync(id, r, http.User.UsuarioAutenticado(), ct) }))
            .WithSummary("Agrega una sección después de la indicada (o al final)");

        formulaciones.MapPatch("/{id:int}/secciones/{codigo}", async (int id, string codigo, EditarSeccionRequest r, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
            {
                await s.EditarSeccionAsync(id, codigo, r, http.User.UsuarioAutenticado(), ct);
                return Results.NoContent();
            })
            .WithSummary("Cambia el título o la guía de una sección");

        formulaciones.MapDelete("/{id:int}/secciones/{codigo}", async (int id, string codigo, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
            {
                await s.EliminarSeccionAsync(id, codigo, http.User.UsuarioAutenticado(), ct);
                return Results.NoContent();
            })
            .WithSummary("Quita una sección del borrador");

        formulaciones.MapPut("/{id:int}/secciones/orden", async (int id, ReordenarSeccionesRequest r, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
            {
                await s.ReordenarSeccionesAsync(id, r, http.User.UsuarioAutenticado(), ct);
                return Results.NoContent();
            })
            .WithSummary("Reordena las secciones");

        formulaciones.MapPost("/{id:int}/conversacion", async (int id, MensajeFormulacionRequest r, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
                Results.Ok(await s.ConversarAsync(id, r, http.User.UsuarioAutenticado(), ct)))
            .WithSummary("Turno de conversación: el asistente responde y redacta, agrega o ajusta secciones del borrador")
            .Produces<TurnoFormulacionResultado>()
            .Produces<ErrorApi>(StatusCodes.Status503ServiceUnavailable);

        formulaciones.MapPost("/{id:int}/cronograma/generar", async (int id, GenerarCronogramaRequest r, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
                Results.Ok(await s.GenerarCronogramaAsync(id, r, http.User.UsuarioAutenticado(), ct)))
            .WithSummary("La IA construye el cronograma base (fases, actividades, hitos y avances esperados por mes)")
            .Produces<CronogramaPropuesto>();

        formulaciones.MapPut("/{id:int}/cronograma", async (int id, CronogramaPropuesto r, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
                Results.Ok(await s.GuardarCronogramaAsync(id, r, http.User.UsuarioAutenticado(), ct)))
            .WithSummary("Guarda el cronograma base editado por el usuario")
            .Produces<CronogramaPropuesto>();

        formulaciones.MapGet("/{id:int}/cronograma/xlsx", async (int id, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
            {
                var (contenido, nombre) = await s.ExportarCronogramaAsync(id, http.User.UsuarioAutenticado(), ct);
                return Results.File(contenido, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", nombre);
            })
            .WithSummary("Descarga el cronograma base en Excel");

        formulaciones.MapPost("/{id:int}/formalizacion/previsualizar", async (int id, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
                Results.Ok(await s.PrevisualizarFormalizacionAsync(id, http.User.UsuarioAutenticado(), ct)))
            .WithSummary("La IA extrae del borrador los datos para registrar la propuesta (presupuesto, fuentes, duración)")
            .Produces<PrevisualizacionFormalizacion>();

        formulaciones.MapPost("/{id:int}/formalizacion", async (int id, FormalizarRequest r, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
                Results.Ok(await s.FormalizarAsync(id, r, http.User.UsuarioAutenticado(), ct)))
            .WithSummary("Crea la propuesta En elaboración con fuentes, postulación y documentos (técnico y cronograma base)")
            .Produces<FormalizacionResultado>()
            .Produces<ErrorApi>(StatusCodes.Status422UnprocessableEntity);

        // Cronograma base desde la ficha del proyecto: consulta y creación de hitos tras la aprobación.
        var proyectos = app.MapGroup("/api/v1/proyectos/{proyectoId:int}/cronograma-base").WithTags("Hitos");

        proyectos.MapGet("/", async (int proyectoId, FormulacionGuiadaService s, AccesoRecursos acceso, HttpContext http, CancellationToken ct) =>
            {
                if (!await acceso.PuedeVerProyectoAsync(http.User.UsuarioAutenticado(), proyectoId, ct))
                    return Results.NotFound(new ErrorApi("El proyecto no existe."));
                return Results.Ok(await s.CronogramaBaseDeProyectoAsync(proyectoId, ct));
            })
            .RequireAuthorization(Politicas.VerProyectos)
            .WithSummary("Cronograma base que la IA preparó en la formulación del proyecto")
            .Produces<CronogramaBaseProyecto>();

        proyectos.MapPost("/aplicar", async (int proyectoId, FormulacionGuiadaService s, HttpContext http, CancellationToken ct) =>
                Results.Ok(await s.CrearHitosDesdeCronogramaBaseAsync(proyectoId, http.User.UsuarioAutenticado(), ct)))
            .RequireAuthorization(Politicas.GestionarHitos)
            .WithSummary("Crea los hitos del cronograma oficial a partir del cronograma base (tras la aprobación)")
            .Produces<HitosDesdeCronogramaResultado>()
            .Produces<ErrorApi>(StatusCodes.Status422UnprocessableEntity);
    }

    private static async Task<string> LeerAsync(IFormFile? archivo, IDocumentParserService parser, CancellationToken ct)
    {
        if (archivo is null || archivo.Length == 0)
            throw new ReglaNegocioException("Adjunte un archivo PDF o DOCX.");
        if (archivo.Length > DocumentosService.TamanoMaximo)
            throw new ReglaNegocioException("El archivo supera el tamaño máximo de 25 MB.");
        if (!parser.SoportaArchivo(archivo.FileName))
            throw new ReglaNegocioException("Formato no compatible: use PDF o DOCX.");
        await using var flujo = archivo.OpenReadStream();
        var documento = await parser.ExtraerTextoAsync(flujo, archivo.FileName, ct);
        return documento.TextoCompleto;
    }
}
