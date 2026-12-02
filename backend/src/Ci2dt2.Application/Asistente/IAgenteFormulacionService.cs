namespace Ci2dt2.Application.Asistente;

public sealed record ResumenConvocatoria(
    string Entidad,
    string ObjetivoConvocatoria,
    string? MontoMaximo,
    IReadOnlyList<string> RubrosFinanciables,
    IReadOnlyList<string> RequisitosElegibilidad,
    IReadOnlyList<string> CriteriosEvaluacion,
    IReadOnlyList<string> EntregablesEsperados,
    string? FechaCierre);

public sealed record IdeaProyectoPropuesta(
    string Id,
    string Titulo,
    string DescripcionBreve,
    string JustificacionAlineacion,
    string ImpactoEsperado,
    IReadOnlyList<string> PalabrasClave);

public sealed record AnalisisTdrRequest(
    string TextoTdr,
    string? NombreConvocatoria,
    string LineaInvestigacionUsuario,
    string? NombrePrograma,
    string? NombreInvestigador);

public sealed record AnalisisTdrResultado(
    ResumenConvocatoria Resumen,
    IReadOnlyList<IdeaProyectoPropuesta> IdeasPropuestas);

public sealed record RedactarSeccionRequest(
    int BorradorId,
    string CodigoSeccion,
    string TituloProyecto,
    string? IdeaSeleccionada,
    string? ConvocatoriaMetadataJson,
    IReadOnlyDictionary<string, string> SeccionesExistentes,
    string? InstruccionesUsuario,
    string? TituloSeccion = null,
    string? GuiaSeccion = null,
    string? IdeaCentral = null,
    string? TextoTdr = null);

public sealed record SeccionAuditoriaItem(
    string CodigoSeccion,
    string TituloSeccion,
    string Estado, // Completa | Incompleta | Faltante
    string? ContenidoDetectado,
    string Recomendaciones);

public sealed record AuditoriaBorradorRequest(
    string TextoBorradorCompleto,
    string? ConvocatoriaMetadataJson);

public sealed record AuditoriaBorradorResultado(
    string DiagnosticoGeneral,
    IReadOnlyList<SeccionAuditoriaItem> Secciones);

public sealed record EvaluarAlineacionRequest(
    string TextoProyecto,
    string TextoTdr,
    string? NombreConvocatoria)
{
    public const int MaxCaracteresPorDocumento = 180_000;
}

public sealed record CriterioEvaluacionItem(
    string Id,
    string Requisito,
    string Tipo,
    decimal? Ponderacion,
    string? ReferenciaTdr);

public sealed record CumplimientoCriterioItem(
    string IdCriterio,
    string Estado,
    string EvidenciaProyecto,
    string? ReferenciaProyecto,
    string Brecha);

public sealed record RecomendacionAlineacionItem(
    string CodigoSeccion,
    string TituloSeccion,
    string Prioridad,
    string IdCriterio,
    string Problema,
    string AccionConcreta);

public sealed record EvaluacionAlineacionResultado(
    string NivelAlineacion,
    string ResumenEjecutivo,
    string NivelViabilidad,
    string AnalisisCompetitividad,
    IReadOnlyList<string> Fortalezas,
    IReadOnlyList<string> RiesgosCriticos,
    IReadOnlyList<CriterioEvaluacionItem> Criterios,
    IReadOnlyList<CumplimientoCriterioItem> MatrizCumplimiento,
    IReadOnlyList<RecomendacionAlineacionItem> Recomendaciones);

public sealed record AplicarRecomendacionRequest(
    string TituloProyecto,
    string CodigoSeccion,
    string ContenidoActual,
    IReadOnlyDictionary<string, string> SeccionesExistentes,
    string AccionConcreta,
    string CriterioConvocatoria,
    string? NombreConvocatoria);

public interface IAgenteFormulacionService
{
    Task<AnalisisTdrResultado> AnalizarTdrEIdearAsync(AnalisisTdrRequest request, CancellationToken ct = default);
    IAsyncEnumerable<string> RedactarSeccionStreamAsync(RedactarSeccionRequest request, CancellationToken ct = default);
    Task<AuditoriaBorradorResultado> AuditarBorradorAsync(AuditoriaBorradorRequest request, CancellationToken ct = default);
    Task<EvaluacionAlineacionResultado> EvaluarAlineacionAsync(EvaluarAlineacionRequest request, CancellationToken ct = default);
    Task<string> AplicarRecomendacionAsync(AplicarRecomendacionRequest request, CancellationToken ct = default);
}

