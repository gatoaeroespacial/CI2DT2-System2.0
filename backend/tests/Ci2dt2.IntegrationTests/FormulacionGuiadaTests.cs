using System.IO.Compression;
using System.Net;
using System.Net.Http.Json;
using Ci2dt2.Application.Asistente;
using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;
using Microsoft.EntityFrameworkCore;

namespace Ci2dt2.IntegrationTests;

/// <summary>Agente de IA falso: devuelve respuestas fijas para probar cómo la aplicación las valida y aplica.</summary>
public sealed class AgenteFormulacionFalso : IAgenteFormulacionGuiada
{
    public RespuestaTurno ProximaRespuesta { get; set; } = new("Listo.", [], [], null, null);
    public TurnoConversacionRequest? UltimoTurno { get; private set; }

    public Task<EstructuraPlantillaResultado> ExtraerEstructuraPlantillaAsync(string texto, string? nombreArchivo, CancellationToken ct = default) =>
        Task.FromResult(new EstructuraPlantillaResultado("Anexo 2. Documento técnico", "Estructura del documento técnico",
        [
            new SeccionPlantilla("1", "Identificación del macroproyecto", 1, "Nombre, entidad proponente, línea, duración y valor."),
            new SeccionPlantilla("5", "Identificación del problema", 1, "Problema común y diagnóstico."),
            new SeccionPlantilla("5.1", "Problema, necesidad u oportunidad común", 2, "Enunciado central en una frase verificable."),
            new SeccionPlantilla("20", "Cronograma", 1, "Tabla: PT / actividad | Producto | Responsable | Mes inicio | Mes fin."),
        ]));

    public Task<RespuestaTurno> ConversarAsync(TurnoConversacionRequest request, CancellationToken ct = default)
    {
        UltimoTurno = request;
        return Task.FromResult(ProximaRespuesta);
    }

    public Task<CronogramaPropuesto> GenerarCronogramaAsync(ContextoFormulacion contexto, string? instrucciones, CancellationToken ct = default) =>
        Task.FromResult(new CronogramaPropuesto(12, "Duración estimada por el alcance.",
        [
            new FasePropuesta("PT1", "Diagnóstico", "Caracterizar el problema", 1, 4,
                [new ActividadPropuesta("A1.1", "Levantamiento de información", 1, 3, "Equipo técnico")],
                [new HitoPropuesto("H1.1", "Informe de diagnóstico", "Informe", 4, "Diagnóstico validado (30 %)", "Informe aprobado")]),
            new FasePropuesta("PT2", "Desarrollo y validación", null, 5, 99, // mes fuera de rango: se ajusta a la duración
                [new ActividadPropuesta("A2.1", "Desarrollo del prototipo", 5, 10, null)],
                [new HitoPropuesto("H2.1", "Prototipo validado", "Entregable", 12, "Prototipo funcional (100 %)", "Acta de validación")]),
        ]));

    public Task<DatosFormalesPropuestos> ExtraerDatosFormalesAsync(ContextoFormulacion contexto, CancellationToken ct = default) =>
        Task.FromResult(new DatosFormalesPropuestos("Plataforma regional de monitoreo hídrico", "Resumen generado por la IA.", "I+D+i", 12, "COP",
            120_000_000m, 100_000_000m,
            [new FuentePropuesta("Convocatoria", "Efectivo", "Entidad convocante", 100_000_000m, "COP")],
            ["Confirmar las cartas de compromiso de los aliados."]));
}

public sealed record PlantillaDto(int Id, string Nombre, SeccionPlantilla[] Secciones);
public sealed record SeccionDto(string CodigoSeccion, string TituloSeccion, string Contenido, int Orden, string Estado, string? Numero, int Nivel, string? Guia);
public sealed record MensajeDto(string Rol, string Texto, string? MetadatosJson);
public sealed record BorradorDto(int Id, string TituloTentativo, string EstadoAvance, string? IdeaCentral, int? ProyectoId, SeccionDto[] Secciones, MensajeDto[] Mensajes);
public sealed record FormalizacionDto(int ProyectoId, string Codigo, string[] Advertencias);
public sealed record HitosCronogramaDto(int HitosCreados, string[] Advertencias);
public sealed record CronogramaBaseDto(bool Disponible, bool Aplicado, int? BorradorId);

[Collection(ColeccionApi.Nombre)]
public class FormulacionGuiadaTests(ApiFactory api)
{
    private const string Ruta = "/api/v1/proyectos/asistente";

    [Fact]
    public async Task La_plantilla_construye_las_secciones_y_la_conversacion_las_redacta_y_ajusta()
    {
        var e = await api.EscenarioAsync();

        // La IA lee la plantilla y la estructura queda guardada para reutilizarla.
        var plantilla = await CrearPlantillaAsync(e.CliIp);
        Assert.Equal(4, plantilla.Secciones.Length);

        var id = await CrearFormulacionAsync(e, plantilla.Id);
        var borrador = await BorradorAsync(e.CliIp, id);
        Assert.Equal(["s1", "s5", "s5_1", "s20"], borrador.Secciones.Select(s => s.CodigoSeccion));
        Assert.Equal(2, borrador.Secciones.Single(s => s.CodigoSeccion == "s5_1").Nivel);
        Assert.Contains("frase verificable", borrador.Secciones.Single(s => s.CodigoSeccion == "s5_1").Guia);
        Assert.Contains("Anexo 2", Assert.Single(borrador.Mensajes).Texto); // saludo del asistente

        // Un turno: redacta, agrega una sección después de s5, quita una vacía y respeta los límites.
        api.Agente.ProximaRespuesta = new RespuestaTurno("Redacté el problema y agregué los riesgos.",
        [
            new AccionAgente("redactar_seccion", "s5_1", null, "El problema común es la baja trazabilidad hídrica.", null, null, null),
            new AccionAgente("agregar_seccion", null, "Análisis de riesgos", "Riesgos | Medida", null, "s5", 1),
            new AccionAgente("eliminar_seccion", "s1", null, null, null, null, null),
            new AccionAgente("eliminar_seccion", "s5_1", null, null, null, null, null), // tiene contenido: no se elimina
            new AccionAgente("redactar_seccion", "s20", null, "Cronograma en 12 meses.", null, null, null),
            new AccionAgente("redactar_seccion", "s5", null, "Diagnóstico.", null, null, null),
            new AccionAgente("redactar_seccion", "noexiste", null, "Sin título no se crea.", null, null, null),
        ], ["Redacta los objetivos"], "Plataforma regional de monitoreo hídrico", "Monitoreo del agua en dos regiones.");
        var turno = await e.CliIp.PostAsJsonAsync($"{Ruta}/formulaciones/{id}/conversacion", new { mensaje = "Mi idea es monitorear el agua", seccionEnFoco = "s5_1" });
        Assert.Equal(HttpStatusCode.OK, turno.StatusCode);
        Assert.Equal("Mi idea es monitorear el agua", api.Agente.UltimoTurno!.MensajeUsuario);
        Assert.Contains(api.Agente.UltimoTurno.Contexto.Secciones, s => s.Codigo == "s5_1" && s.Guia != null);

        borrador = await BorradorAsync(e.CliIp, id);
        Assert.Equal(["s5", "analisis_de_riesgos", "s5_1", "s20"], borrador.Secciones.Select(s => s.CodigoSeccion));
        Assert.Equal("El problema común es la baja trazabilidad hídrica.", borrador.Secciones.Single(s => s.CodigoSeccion == "s5_1").Contenido);
        Assert.Equal("Generado", borrador.Secciones.Single(s => s.CodigoSeccion == "s20").Estado);
        Assert.Equal("", borrador.Secciones.Single(s => s.CodigoSeccion == "s5").Contenido); // máximo 3 redacciones por turno
        Assert.Equal("Plataforma regional de monitoreo hídrico", borrador.TituloTentativo);
        Assert.Equal("Monitoreo del agua en dos regiones.", borrador.IdeaCentral);
        Assert.Equal("EnRedaccion", borrador.EstadoAvance);
        Assert.Equal(["asistente", "usuario", "asistente"], borrador.Mensajes.Select(m => m.Rol));
        Assert.Contains("Redacta los objetivos", borrador.Mensajes[^1].MetadatosJson);

        // El usuario también ajusta la estructura: agrega, renombra, reordena y quita.
        var agregada = await e.CliIp.PostAsJsonAsync($"{Ruta}/formulaciones/{id}/secciones", new { titulo = "Presupuesto", despuesDe = "s20" });
        Assert.Equal(HttpStatusCode.OK, agregada.StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await e.CliIp.PatchAsJsonAsync($"{Ruta}/formulaciones/{id}/secciones/presupuesto", new { titulo = "Presupuesto y fuentes" })).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await e.CliIp.PutAsJsonAsync($"{Ruta}/formulaciones/{id}/secciones/orden",
            new { codigos = new[] { "presupuesto", "s5", "s5_1", "analisis_de_riesgos", "s20" } })).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await e.CliIp.DeleteAsync($"{Ruta}/formulaciones/{id}/secciones/analisis_de_riesgos")).StatusCode);
        borrador = await BorradorAsync(e.CliIp, id);
        Assert.Equal(["presupuesto", "s5", "s5_1", "s20"], borrador.Secciones.Select(s => s.CodigoSeccion));
        Assert.Equal("Presupuesto y fuentes", borrador.Secciones[0].TituloSeccion);

        // Otra persona no ve la formulación.
        var ajeno = await api.ClienteComoAsync("Investigador");
        Assert.Equal(HttpStatusCode.NotFound, (await ajeno.PostAsJsonAsync($"{Ruta}/formulaciones/{id}/conversacion", new { mensaje = "Hola" })).StatusCode);
    }

    [Fact]
    public async Task Formalizar_crea_la_propuesta_con_documentos_y_tras_aprobarla_el_cronograma_base_crea_los_hitos()
    {
        var e = await api.EscenarioAsync();
        var id = await CrearFormulacionAsync(e, null);

        // Cronograma base: la IA lo genera, se ajusta a la duración y se descarga en Excel.
        Assert.Equal(HttpStatusCode.OK, (await e.CliIp.PostAsJsonAsync($"{Ruta}/formulaciones/{id}/cronograma/generar", new { instrucciones = (string?)null })).StatusCode);
        var xlsx = await e.CliIp.GetAsync($"{Ruta}/formulaciones/{id}/cronograma/xlsx");
        Assert.Equal(HttpStatusCode.OK, xlsx.StatusCode);
        using (var zip = new ZipArchive(await xlsx.Content.ReadAsStreamAsync()))
            Assert.Contains(zip.Entries, x => x.FullName == "xl/workbook.xml");

        // Previsualización: datos extraídos por la IA para que el usuario los revise.
        var previa = await e.CliIp.PostAsync($"{Ruta}/formulaciones/{id}/formalizacion/previsualizar", null);
        Assert.Equal(HttpStatusCode.OK, previa.StatusCode);

        var formalizar = new
        {
            titulo = "Plataforma regional de monitoreo hídrico",
            resumen = "Resumen generado por la IA.",
            programaId = e.ProgramaId,
            tipoProyectoId = 1,
            fechaInicio = "2027-02-01",
            fechaFin = "2028-01-31",
            moneda = "COP",
            presupuestoTotal = 120_000_000m,
            fuentes = new[] { new { aliadoId = (int?)null, tipoFuente = "Convocatoria", tipoAporte = "Efectivo", moneda = "COP", monto = 100_000_000m, tasaCambio = (decimal?)null, estado = "Estimado" } },
            convocatoriaId = (int?)null,
            montoSolicitado = (decimal?)null,
            adjuntarDocumento = true,
            adjuntarCronograma = true,
        };
        var respuesta = await e.CliIp.PostAsJsonAsync($"{Ruta}/formulaciones/{id}/formalizacion", formalizar);
        Assert.Equal(HttpStatusCode.OK, respuesta.StatusCode);
        var resultado = (await respuesta.Content.ReadFromJsonAsync<FormalizacionDto>())!;
        Assert.Empty(resultado.Advertencias);
        Assert.StartsWith("CI2DT2-", resultado.Codigo);

        var proyectoId = resultado.ProyectoId;
        var proyecto = await api.EnBaseDatosAsync(db => db.Proyectos.SingleAsync(p => p.Id == proyectoId));
        Assert.Equal(1, proyecto.EstadoId); // En elaboración
        Assert.Equal(e.Ip.Id, proyecto.InvestigadorPrincipalId);
        Assert.Equal(1, await api.EnBaseDatosAsync(db => db.FuentesFinanciamiento.CountAsync(f => f.ProyectoId == proyectoId)));
        var tipos = await api.EnBaseDatosAsync(db => db.Documentos.Where(d => d.EntidadTipo == "Proyecto" && d.EntidadId == proyectoId)
            .Select(d => d.TipoDocumentoId).OrderBy(t => t).ToListAsync());
        Assert.Equal([6, 16], tipos); // propuesta técnica y cronograma base

        var borrador = await BorradorAsync(e.CliIp, id);
        Assert.Equal("Formalizado", borrador.EstadoAvance);
        Assert.Equal(proyectoId, borrador.ProyectoId);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await e.CliIp.PostAsJsonAsync($"{Ruta}/formulaciones/{id}/formalizacion", formalizar)).StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await e.CliIp.DeleteAsync($"{Ruta}/formulaciones/{id}")).StatusCode); // ya formalizada

        // Antes de la aprobación no hay cronograma oficial; después, los hitos salen del cronograma base una sola vez.
        var baseProyecto = await e.CliIp.GetFromJsonAsync<CronogramaBaseDto>($"/api/v1/proyectos/{proyectoId}/cronograma-base");
        Assert.True(baseProyecto!.Disponible);
        Assert.False(baseProyecto.Aplicado);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await e.CliIp.PostAsync($"/api/v1/proyectos/{proyectoId}/cronograma-base/aplicar", null)).StatusCode);

        await api.ConCronogramaAsync(proyectoId, 5);
        var aplicar = await e.CliIp.PostAsync($"/api/v1/proyectos/{proyectoId}/cronograma-base/aplicar", null);
        Assert.Equal(HttpStatusCode.OK, aplicar.StatusCode);
        Assert.Equal(2, (await aplicar.Content.ReadFromJsonAsync<HitosCronogramaDto>())!.HitosCreados);
        var hitos = await api.EnBaseDatosAsync(db => db.Hitos.Where(h => h.Cronograma!.ProyectoId == proyectoId).OrderBy(h => h.FechaLimite).ToListAsync());
        Assert.Equal(new DateOnly(2027, 6, 1), hitos[0].FechaLimite); // mes 4 desde el inicio
        Assert.Equal(new DateOnly(2028, 2, 1), hitos[1].FechaLimite); // mes 12
        Assert.Equal("H1.1 Informe de diagnóstico", hitos[0].Titulo);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await e.CliIp.PostAsync($"/api/v1/proyectos/{proyectoId}/cronograma-base/aplicar", null)).StatusCode);
        Assert.True((await e.CliIp.GetFromJsonAsync<CronogramaBaseDto>($"/api/v1/proyectos/{proyectoId}/cronograma-base"))!.Aplicado);
    }

    [Fact]
    public async Task El_autor_elimina_una_formulacion_en_curso_y_otro_usuario_no_puede()
    {
        var e = await api.EscenarioAsync();
        var id = await CrearFormulacionAsync(e, null);

        Assert.Equal(HttpStatusCode.NotFound, (await e.CliCoordinador.DeleteAsync($"{Ruta}/formulaciones/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await e.CliIp.DeleteAsync($"{Ruta}/formulaciones/{id}")).StatusCode);

        Assert.Equal(HttpStatusCode.NotFound, (await e.CliIp.GetAsync($"{Ruta}/borradores/{id}")).StatusCode);
        var lista = await e.CliIp.GetFromJsonAsync<BorradorDto[]>($"{Ruta}/borradores");
        Assert.DoesNotContain(lista!, b => b.Id == id);
        Assert.False(await api.EnBaseDatosAsync(db => db.BorradoresProyecto.Where(b => b.Id == id).Select(b => b.Activo).SingleAsync()));
    }

    private static async Task<PlantillaDto> CrearPlantillaAsync(HttpClient cliente)
    {
        var formulario = new MultipartFormDataContent { { new ByteArrayContent(DocxConTexto("ANEXO 2. DOCUMENTO TÉCNICO")), "archivo", "anexo2.docx" } };
        var creada = await cliente.PostAsync($"{Ruta}/plantillas", formulario);
        Assert.Equal(HttpStatusCode.Created, creada.StatusCode);
        return (await creada.Content.ReadFromJsonAsync<PlantillaDto>())!;
    }

    private static async Task<int> CrearFormulacionAsync(Escenario e, int? plantillaId)
    {
        var creada = await e.CliIp.PostAsJsonAsync($"{Ruta}/formulaciones", new { tituloTentativo = (string?)null, ideaCentral = (string?)null, programaId = e.ProgramaId, convocatoriaId = (int?)null, plantillaId });
        Assert.Equal(HttpStatusCode.Created, creada.StatusCode);
        return (await creada.Content.ReadFromJsonAsync<CreadoDto>())!.Id;
    }

    private static async Task<BorradorDto> BorradorAsync(HttpClient cliente, int id) =>
        (await cliente.GetFromJsonAsync<BorradorDto>($"{Ruta}/borradores/{id}"))!;

    private static byte[] DocxConTexto(string texto)
    {
        using var memoria = new MemoryStream();
        using (var doc = WordprocessingDocument.Create(memoria, WordprocessingDocumentType.Document))
        {
            var principal = doc.AddMainDocumentPart();
            principal.Document = new Document(new Body(new Paragraph(new Run(new Text(texto)))));
        }
        return memoria.ToArray();
    }
}
