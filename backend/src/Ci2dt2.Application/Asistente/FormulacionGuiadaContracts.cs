using Ci2dt2.Application.Proyectos;

namespace Ci2dt2.Application.Asistente;

// ----- Plantillas (anexos técnicos) -----

/// <summary>Sección de una plantilla: numeración, título, nivel (1 sección, 2 subsección) y orientación.</summary>
public sealed record SeccionPlantilla(string? Numero, string Titulo, int Nivel, string? Guia);

public sealed record EstructuraPlantillaResultado(string NombreSugerido, string? Descripcion, IReadOnlyList<SeccionPlantilla> Secciones);

public sealed record PlantillaItem(
    int Id, string Nombre, string? Descripcion, int? ConvocatoriaId, string? Convocatoria, string? NombreArchivo,
    int TotalSecciones, DateTime CreadoEn);

public sealed record PlantillaDetalle(
    int Id, string Nombre, string? Descripcion, int? ConvocatoriaId, string? Convocatoria, string? NombreArchivo,
    IReadOnlyList<SeccionPlantilla> Secciones);

// ----- Formulación guiada -----

public sealed record NuevaFormulacionRequest(
    string? TituloTentativo, string? IdeaCentral, int? ProgramaId, int? ConvocatoriaId, int? PlantillaId);

public sealed record ActualizarContextoRequest(
    string? TituloTentativo, string? IdeaCentral, int? ProgramaId, int? ConvocatoriaId, bool QuitarConvocatoria = false);

public sealed record AgregarSeccionRequest(string Titulo, string? DespuesDe, string? Guia, int Nivel = 1);

public sealed record EditarSeccionRequest(string? Titulo, string? Guia);

public sealed record ReordenarSeccionesRequest(IReadOnlyList<string> Codigos);

public sealed record MensajeFormulacionRequest(string Mensaje, string? SeccionEnFoco);

/// <summary>Acción que el agente ejecuta sobre el borrador en un turno de conversación.</summary>
/// <remarks>Tipos: redactar_seccion, agregar_seccion, eliminar_seccion, renombrar_seccion.</remarks>
public sealed record AccionAgente(
    string Tipo, string? Codigo, string? Titulo, string? Contenido, string? Guia, string? DespuesDe, int? Nivel);

public sealed record RespuestaTurno(
    string Respuesta, IReadOnlyList<AccionAgente> Acciones, IReadOnlyList<string> Sugerencias,
    string? TituloProyecto, string? IdeaCentral);

public sealed record AccionAplicada(string Tipo, string Codigo, string Titulo);

public sealed record TurnoFormulacionResultado(
    BorradorMensajeDetalle MensajeUsuario, BorradorMensajeDetalle MensajeAsistente, IReadOnlyList<AccionAplicada> Acciones);

/// <summary>Contexto completo que recibe el agente en cada llamada.</summary>
public sealed record ContextoFormulacion(
    string TituloProyecto,
    string? IdeaCentral,
    string? Programa,
    string? LineaInvestigacion,
    string? Convocatoria,
    string? ConvocatoriaMetadataJson,
    string? TextoTdr,
    string? Plantilla,
    IReadOnlyList<SeccionContexto> Secciones,
    string? CronogramaPropuestoJson);

public sealed record SeccionContexto(string Codigo, string? Numero, string Titulo, int Nivel, string? Guia, string Estado, string Contenido);

public sealed record MensajeContexto(string Rol, string Texto);

public sealed record TurnoConversacionRequest(
    ContextoFormulacion Contexto, IReadOnlyList<MensajeContexto> Historial, string MensajeUsuario, string? SeccionEnFoco);

// ----- Cronograma base -----

public sealed record HitoPropuesto(string Codigo, string Nombre, string Tipo, int Mes, string? AvanceEsperado, string? Evidencia);

public sealed record ActividadPropuesta(string Codigo, string Nombre, int MesInicio, int MesFin, string? Responsable);

public sealed record FasePropuesta(
    string Codigo, string Nombre, string? Objetivo, int MesInicio, int MesFin,
    IReadOnlyList<ActividadPropuesta> Actividades, IReadOnlyList<HitoPropuesto> Hitos);

/// <summary>Cronograma base en meses relativos al inicio del proyecto.</summary>
public sealed record CronogramaPropuesto(int DuracionMeses, string? Supuestos, IReadOnlyList<FasePropuesta> Fases);

public sealed record GenerarCronogramaRequest(string? Instrucciones);

public sealed record CronogramaBaseProyecto(bool Disponible, bool Aplicado, DateTime? AplicadoEn, int? BorradorId, CronogramaPropuesto? Cronograma);

public sealed record HitosDesdeCronogramaResultado(int HitosCreados, IReadOnlyList<string> Advertencias);

// ----- Formalización -----

public sealed record FuentePropuesta(string TipoFuente, string TipoAporte, string? Entidad, decimal? Monto, string Moneda);

public sealed record DatosFormalesPropuestos(
    string Titulo, string Resumen, string? TipoProyecto, int? DuracionMeses, string Moneda, decimal? PresupuestoTotal,
    decimal? MontoSolicitado, IReadOnlyList<FuentePropuesta> Fuentes, IReadOnlyList<string> Pendientes);

public sealed record FuenteSugerida(
    string TipoFuente, string TipoAporte, string? Entidad, int? AliadoId, string? Aliado, decimal? Monto, string Moneda);

public sealed record PrevisualizacionFormalizacion(
    string Titulo, string Resumen, int? ProgramaId, int? TipoProyectoId, int? DuracionMeses, string Moneda,
    decimal? PresupuestoTotal, decimal? MontoSolicitado, int? ConvocatoriaId, string? Convocatoria,
    IReadOnlyList<FuenteSugerida> Fuentes, IReadOnlyList<string> Pendientes, bool TieneCronograma);

public sealed record FormalizarRequest(
    string Titulo,
    string? Resumen,
    int ProgramaId,
    int TipoProyectoId,
    DateOnly? FechaInicio,
    DateOnly? FechaFin,
    string? Moneda,
    decimal? PresupuestoTotal,
    decimal? TasaCambio,
    IReadOnlyList<FuenteRequest>? Fuentes,
    int? ConvocatoriaId,
    decimal? MontoSolicitado,
    bool AdjuntarDocumento = true,
    bool AdjuntarCronograma = true);

public sealed record FormalizacionResultado(int ProyectoId, string Codigo, IReadOnlyList<string> Advertencias);

/// <summary>Agente de formulación guiada: plantillas, conversación con acciones, cronograma base y datos formales.</summary>
public interface IAgenteFormulacionGuiada
{
    Task<EstructuraPlantillaResultado> ExtraerEstructuraPlantillaAsync(string texto, string? nombreArchivo, CancellationToken ct = default);
    Task<RespuestaTurno> ConversarAsync(TurnoConversacionRequest request, CancellationToken ct = default);
    Task<CronogramaPropuesto> GenerarCronogramaAsync(ContextoFormulacion contexto, string? instrucciones, CancellationToken ct = default);
    Task<DatosFormalesPropuestos> ExtraerDatosFormalesAsync(ContextoFormulacion contexto, CancellationToken ct = default);
}

/// <summary>Genera el cronograma base en Excel (.xlsx) con fases, actividades, hitos y diagrama por meses.</summary>
public interface IExportadorCronograma
{
    byte[] GenerarXlsx(string tituloProyecto, CronogramaPropuesto cronograma);
}
