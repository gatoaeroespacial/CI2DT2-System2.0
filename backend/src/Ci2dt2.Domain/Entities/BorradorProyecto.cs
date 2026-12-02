namespace Ci2dt2.Domain.Entities;

/// <summary>
/// Sesión y estado consolidado de un proyecto en formulación asistida por IA.
/// </summary>
public class BorradorProyecto : EntidadAuditable
{
    public int Id { get; set; }
    public int UsuarioId { get; set; }
    public string TituloTentativo { get; set; } = "Proyecto sin título";
    public int? ProgramaId { get; set; }
    public string? LineaInvestigacion { get; set; }
    public string? ConvocatoriaNombre { get; set; }

    /// <summary>Resumen estructurado en JSON de la convocatoria: rubros, fechas, topes, criterios.</summary>
    public string? ConvocatoriaMetadataJson { get; set; }

    /// <summary>Documento TDR cargado en el repositorio (opcional).</summary>
    public int? DocumentoTdrId { get; set; }

    /// <summary>Ideacion | EnRedaccion | Revision | Completado | Formalizado</summary>
    public string EstadoAvance { get; set; } = "Ideacion";

    /// <summary>Idea central o enfoque acordado con el asistente (guía de coherencia para toda la redacción).</summary>
    public string? IdeaCentral { get; set; }

    /// <summary>Convocatoria del catálogo a la que apunta la formulación (opcional).</summary>
    public int? ConvocatoriaId { get; set; }

    /// <summary>Texto de los términos de referencia cargados para la formulación (opcional).</summary>
    public string? TextoTdr { get; set; }

    /// <summary>Plantilla (anexo técnico) con la que se construyó la estructura de secciones (opcional).</summary>
    public int? PlantillaFormulacionId { get; set; }

    /// <summary>
    /// Cronograma base propuesto por la IA en JSON (fases, actividades, hitos y avances esperados en meses relativos).
    /// No es el cronograma oficial: se adjunta como documento y, tras la aprobación, sirve para crear los hitos.
    /// </summary>
    public string? CronogramaPropuestoJson { get; set; }

    /// <summary>Proyecto creado al formalizar la propuesta.</summary>
    public int? ProyectoId { get; set; }

    /// <summary>Fecha (UTC) en que los hitos del cronograma base se crearon en el cronograma oficial.</summary>
    public DateTime? CronogramaAplicadoEn { get; set; }

    public Usuario? Usuario { get; set; }
    public Programa? Programa { get; set; }
    public Documento? DocumentoTdr { get; set; }
    public Convocatoria? Convocatoria { get; set; }
    public PlantillaFormulacion? PlantillaFormulacion { get; set; }
    public Proyecto? Proyecto { get; set; }
    public List<BorradorProyectoSeccion> Secciones { get; set; } = [];
    public List<BorradorProyectoMensaje> Mensajes { get; set; } = [];
}

/// <summary>
/// Apartado o sección del proyecto en el Draft Canvas (Justificación, Objetivos, Metodología, etc.).
/// </summary>
public class BorradorProyectoSeccion : EntidadAuditable
{
    public int Id { get; set; }
    public int BorradorProyectoId { get; set; }

    /// <summary>Código estable de la sección dentro del borrador (de la plantilla o creado por el usuario o la IA).</summary>
    public string CodigoSeccion { get; set; } = "";
    public string TituloSeccion { get; set; } = "";
    public string Contenido { get; set; } = "";
    public int Orden { get; set; }

    /// <summary>Numeración de la plantilla (p. ej. "5.1"); nula en secciones sin numerar.</summary>
    public string? Numero { get; set; }

    /// <summary>1 = sección, 2 = subsección.</summary>
    public int Nivel { get; set; } = 1;

    /// <summary>Orientación de la plantilla: qué debe contener la sección, campos y tablas esperadas.</summary>
    public string? Guia { get; set; }

    /// <summary>Vacio | Generado | Modificado | Aprobado</summary>
    public string Estado { get; set; } = "Vacio";

    /// <summary>Retroalimentación o recomendaciones del modelo sobre esta sección.</summary>
    public string? ObservacionesIA { get; set; }

    public BorradorProyecto? BorradorProyecto { get; set; }
}

/// <summary>
/// Mensaje en el hilo de interacción del asistente para este borrador.
/// </summary>
public class BorradorProyectoMensaje
{
    public long Id { get; set; }
    public int BorradorProyectoId { get; set; }

    /// <summary>usuario | asistente | sistema</summary>
    public string Rol { get; set; } = "";
    public string Texto { get; set; } = "";

    /// <summary>chat | analisis_tdr | propuesta_ideas | propuesta_seccion | auditoria_brechas</summary>
    public string TipoMensaje { get; set; } = "chat";

    /// <summary>Código de sección cuando el mensaje propone o impacta una sección específica.</summary>
    public string? SeccionDestino { get; set; }

    /// <summary>Datos estructurados adicionales (ej. opciones de ideas sugeridas en JSON).</summary>
    public string? MetadatosJson { get; set; }

    public DateTime FechaUtc { get; set; } = DateTime.UtcNow;

    public BorradorProyecto? BorradorProyecto { get; set; }
}


/// <summary>
/// Plantilla de formulación reutilizable (p. ej. "Anexo 2. Documento técnico" de una convocatoria):
/// estructura de secciones con su orientación, extraída por la IA del documento cargado.
/// </summary>
public class PlantillaFormulacion : EntidadAuditable
{
    public int Id { get; set; }
    public string Nombre { get; set; } = "";
    public string? Descripcion { get; set; }
    public int? ConvocatoriaId { get; set; }
    public string? NombreArchivo { get; set; }

    /// <summary>Secciones en JSON: [{ numero, titulo, nivel, guia }].</summary>
    public string SeccionesJson { get; set; } = "[]";

    public Convocatoria? Convocatoria { get; set; }
}
