using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ci2dt2.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class RecalcularAvancePorHitos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // El porcentaje del proyecto pasa a ser la proporción de hitos completados del cronograma.
            // Se recalcula para los proyectos que ya tienen hitos; los demás conservan su valor.
            migrationBuilder.Sql("""
                UPDATE p SET PorcentajeAvance = CAST(ROUND(100.0 * h.Completados / h.Total, 2) AS decimal(5,2))
                FROM Proyectos p
                JOIN (SELECT c.ProyectoId, COUNT(*) AS Total,
                             SUM(CASE WHEN hi.Estado = N'Completado' THEN 1 ELSE 0 END) AS Completados
                      FROM Hitos hi
                      JOIN Cronogramas c ON c.Id = hi.CronogramaId AND c.Activo = 1
                      WHERE hi.Activo = 1 AND c.ProyectoId IS NOT NULL
                      GROUP BY c.ProyectoId) h ON h.ProyectoId = p.Id;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Recalculo de datos: no tiene reverso.
        }
    }
}
