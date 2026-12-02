using Ci2dt2.Application.Asistente;
using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Spreadsheet;

namespace Ci2dt2.Infrastructure.Asistente;

/// <summary>
/// Cronograma base en Excel: hoja "Cronograma" con fases, actividades e hitos y un diagrama de barras por mes,
/// y hoja "Hitos" con el avance esperado y la evidencia de cada hito.
/// </summary>
public sealed class ExportadorCronogramaXlsx : IExportadorCronograma
{
    // Índices de estilo (CellFormats).
    private const uint Normal = 0, Titulo = 1, Encabezado = 2, Fase = 3, BarraFase = 4, BarraActividad = 5, Hito = 6, Texto = 7, Vacio = 8;

    public byte[] GenerarXlsx(string tituloProyecto, CronogramaPropuesto cronograma)
    {
        using var memoria = new MemoryStream();
        using (var documento = SpreadsheetDocument.Create(memoria, SpreadsheetDocumentType.Workbook))
        {
            var libro = documento.AddWorkbookPart();
            libro.Workbook = new Workbook();
            var estilos = libro.AddNewPart<WorkbookStylesPart>();
            estilos.Stylesheet = Estilos();
            var hojas = libro.Workbook.AppendChild(new Sheets());

            AgregarHoja(libro, hojas, 1, "Cronograma", HojaCronograma(tituloProyecto, cronograma));
            AgregarHoja(libro, hojas, 2, "Hitos", HojaHitos(tituloProyecto, cronograma));
            libro.Workbook.Save();
        }
        return memoria.ToArray();
    }

    private static (SheetData Datos, Columns Columnas, MergeCells? Uniones) HojaCronograma(string titulo, CronogramaPropuesto c)
    {
        var datos = new SheetData();
        var meses = Math.Max(1, c.DuracionMeses);
        datos.Append(Fila(1, (0, $"Cronograma base – {titulo}", Titulo)));
        datos.Append(Fila(2, (0, $"Duración: {meses} meses (meses relativos al inicio del proyecto). Documento de referencia, no es el cronograma oficial.", Texto)));
        if (!string.IsNullOrWhiteSpace(c.Supuestos))
            datos.Append(Fila(3, (0, $"Supuestos: {c.Supuestos}", Texto)));

        uint fila = 5;
        var encabezados = new List<(int, string, uint)>
        {
            (0, "Código", Encabezado), (1, "Tipo", Encabezado), (2, "Nombre", Encabezado), (3, "Responsable", Encabezado),
            (4, "Mes inicio", Encabezado), (5, "Mes fin", Encabezado), (6, "Avance esperado / evidencia", Encabezado),
        };
        for (var m = 1; m <= meses; m++)
            encabezados.Add((6 + m, $"M{m}", Encabezado));
        datos.Append(Fila(fila++, [.. encabezados]));

        foreach (var f in c.Fases)
        {
            datos.Append(FilaConBarra(fila++, meses, f.MesInicio, f.MesFin, BarraFase,
                (0, f.Codigo, Fase), (1, "Fase", Fase), (2, f.Nombre, Fase), (3, "", Fase), (4, f.MesInicio.ToString(), Fase),
                (5, f.MesFin.ToString(), Fase), (6, f.Objetivo ?? "", Fase)));
            foreach (var a in f.Actividades)
                datos.Append(FilaConBarra(fila++, meses, a.MesInicio, a.MesFin, BarraActividad,
                    (0, a.Codigo, Normal), (1, "Actividad", Normal), (2, a.Nombre, Texto), (3, a.Responsable ?? "", Texto),
                    (4, a.MesInicio.ToString(), Normal), (5, a.MesFin.ToString(), Normal), (6, "", Normal)));
            foreach (var h in f.Hitos)
                datos.Append(FilaConBarra(fila++, meses, h.Mes, h.Mes, Hito,
                    (0, h.Codigo, Normal), (1, $"Hito ({h.Tipo})", Normal), (2, h.Nombre, Texto), (3, "", Normal),
                    (4, h.Mes.ToString(), Normal), (5, h.Mes.ToString(), Normal),
                    (6, string.Join(" · ", new[] { h.AvanceEsperado, h.Evidencia }.Where(x => !string.IsNullOrWhiteSpace(x))), Texto)));
        }

        var columnas = new Columns(
            Columna(1, 10), Columna(2, 14), Columna(3, 48), Columna(4, 22), Columna(5, 10), Columna(6, 9), Columna(7, 42));
        columnas.Append(new Column { Min = 8, Max = (uint)(7 + meses), Width = 4.2, CustomWidth = true });
        return (datos, columnas, null);
    }

    private static (SheetData Datos, Columns Columnas, MergeCells? Uniones) HojaHitos(string titulo, CronogramaPropuesto c)
    {
        var datos = new SheetData();
        datos.Append(Fila(1, (0, $"Hitos y avances esperados – {titulo}", Titulo)));
        uint fila = 3;
        datos.Append(Fila(fila++, (0, "Código", Encabezado), (1, "Hito", Encabezado), (2, "Tipo", Encabezado), (3, "Mes", Encabezado),
            (4, "Fase", Encabezado), (5, "Avance o producto esperado", Encabezado), (6, "Evidencia", Encabezado)));
        foreach (var f in c.Fases)
            foreach (var h in f.Hitos.OrderBy(h => h.Mes))
                datos.Append(Fila(fila++, (0, h.Codigo, Normal), (1, h.Nombre, Texto), (2, h.Tipo, Normal), (3, h.Mes.ToString(), Normal),
                    (4, f.Nombre, Texto), (5, h.AvanceEsperado ?? "", Texto), (6, h.Evidencia ?? "", Texto)));
        var columnas = new Columns(Columna(1, 10), Columna(2, 44), Columna(3, 13), Columna(4, 7), Columna(5, 30), Columna(6, 44), Columna(7, 40));
        return (datos, columnas, null);
    }

    private static void AgregarHoja(WorkbookPart libro, Sheets hojas, uint id, string nombre, (SheetData Datos, Columns Columnas, MergeCells? Uniones) contenido)
    {
        var parte = libro.AddNewPart<WorksheetPart>();
        var hoja = new Worksheet(
            new SheetViews(new SheetView { WorkbookViewId = 0 }),
            contenido.Columnas,
            contenido.Datos);
        parte.Worksheet = hoja;
        hojas.Append(new Sheet { Id = libro.GetIdOfPart(parte), SheetId = id, Name = nombre });
    }

    private static Row FilaConBarra(uint indice, int meses, int inicio, int fin, uint estiloBarra, params (int Col, string Valor, uint Estilo)[] celdas)
    {
        var lista = celdas.ToList();
        for (var m = 1; m <= meses; m++)
            lista.Add((6 + m, "", m >= inicio && m <= fin ? estiloBarra : Vacio));
        return Fila(indice, [.. lista]);
    }

    private static Row Fila(uint indice, params (int Col, string Valor, uint Estilo)[] celdas)
    {
        var fila = new Row { RowIndex = indice };
        foreach (var (col, valor, estilo) in celdas.OrderBy(c => c.Col))
            fila.Append(new Cell
            {
                CellReference = $"{NombreColumna(col)}{indice}",
                DataType = CellValues.InlineString,
                InlineString = new InlineString(new DocumentFormat.OpenXml.Spreadsheet.Text(valor) { Space = SpaceProcessingModeValues.Preserve }),
                StyleIndex = estilo,
            });
        return fila;
    }

    private static Column Columna(uint indice, double ancho) => new() { Min = indice, Max = indice, Width = ancho, CustomWidth = true };

    private static string NombreColumna(int indice)
    {
        var nombre = "";
        for (var n = indice + 1; n > 0; n = (n - 1) / 26)
            nombre = (char)('A' + (n - 1) % 26) + nombre;
        return nombre;
    }

    private static Stylesheet Estilos()
    {
        var fuentes = new Fonts(
            new Font(new FontSize { Val = 10 }, new FontName { Val = "Calibri" }),
            new Font(new Bold(), new FontSize { Val = 14 }, new Color { Rgb = "FF1F5C3A" }, new FontName { Val = "Calibri" }),
            new Font(new Bold(), new FontSize { Val = 10 }, new Color { Rgb = "FFFFFFFF" }, new FontName { Val = "Calibri" }),
            new Font(new Bold(), new FontSize { Val = 10 }, new FontName { Val = "Calibri" }));
        var rellenos = new Fills(
            new Fill(new PatternFill { PatternType = PatternValues.None }),
            new Fill(new PatternFill { PatternType = PatternValues.Gray125 }),
            Relleno("FF1F5C3A"), // 2 encabezado
            Relleno("FFE8F3EC"), // 3 fila de fase
            Relleno("FF3F7D58"), // 4 barra de fase
            Relleno("FF9CC5AB"), // 5 barra de actividad
            Relleno("FFD97706")); // 6 hito
        var borde = new Border(
            new LeftBorder(new Color { Rgb = "FFD1D5DB" }) { Style = BorderStyleValues.Thin },
            new RightBorder(new Color { Rgb = "FFD1D5DB" }) { Style = BorderStyleValues.Thin },
            new TopBorder(new Color { Rgb = "FFD1D5DB" }) { Style = BorderStyleValues.Thin },
            new BottomBorder(new Color { Rgb = "FFD1D5DB" }) { Style = BorderStyleValues.Thin },
            new DiagonalBorder());
        var bordes = new Borders(new Border(), borde);
        var ajuste = () => new Alignment { WrapText = true, Vertical = VerticalAlignmentValues.Top };
        var formatos = new CellFormats(
            new CellFormat { FontId = 0, FillId = 0, BorderId = 1, ApplyBorder = true, Alignment = new Alignment { Vertical = VerticalAlignmentValues.Top } }, // Normal
            new CellFormat { FontId = 1, FillId = 0, BorderId = 0, ApplyFont = true }, // Titulo
            new CellFormat { FontId = 2, FillId = 2, BorderId = 1, ApplyFont = true, ApplyFill = true, ApplyBorder = true, Alignment = new Alignment { WrapText = true, Vertical = VerticalAlignmentValues.Center } }, // Encabezado
            new CellFormat { FontId = 3, FillId = 3, BorderId = 1, ApplyFont = true, ApplyFill = true, ApplyBorder = true, Alignment = ajuste() }, // Fase
            new CellFormat { FontId = 0, FillId = 4, BorderId = 1, ApplyFill = true, ApplyBorder = true }, // BarraFase
            new CellFormat { FontId = 0, FillId = 5, BorderId = 1, ApplyFill = true, ApplyBorder = true }, // BarraActividad
            new CellFormat { FontId = 0, FillId = 6, BorderId = 1, ApplyFill = true, ApplyBorder = true }, // Hito
            new CellFormat { FontId = 0, FillId = 0, BorderId = 1, ApplyBorder = true, Alignment = ajuste() }, // Texto
            new CellFormat { FontId = 0, FillId = 0, BorderId = 1, ApplyBorder = true }); // Vacio
        return new Stylesheet(fuentes, rellenos, bordes, formatos);
    }

    private static Fill Relleno(string argb) =>
        new(new PatternFill(new ForegroundColor { Rgb = argb }, new BackgroundColor { Indexed = 64 }) { PatternType = PatternValues.Solid });
}
