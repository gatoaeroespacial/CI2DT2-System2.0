using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ci2dt2.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class FormulacionGuiada : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "TituloSeccion",
                table: "BorradorProyectoSecciones",
                type: "nvarchar(250)",
                maxLength: 250,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150);

            migrationBuilder.AddColumn<string>(
                name: "Guia",
                table: "BorradorProyectoSecciones",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Nivel",
                table: "BorradorProyectoSecciones",
                type: "int",
                nullable: false,
                defaultValue: 1);

            migrationBuilder.AddColumn<string>(
                name: "Numero",
                table: "BorradorProyectoSecciones",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ConvocatoriaId",
                table: "BorradoresProyecto",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CronogramaAplicadoEn",
                table: "BorradoresProyecto",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CronogramaPropuestoJson",
                table: "BorradoresProyecto",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "IdeaCentral",
                table: "BorradoresProyecto",
                type: "nvarchar(4000)",
                maxLength: 4000,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "PlantillaFormulacionId",
                table: "BorradoresProyecto",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ProyectoId",
                table: "BorradoresProyecto",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TextoTdr",
                table: "BorradoresProyecto",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "PlantillasFormulacion",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Nombre = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: false),
                    Descripcion = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    ConvocatoriaId = table.Column<int>(type: "int", nullable: true),
                    NombreArchivo = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: true),
                    SeccionesJson = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreadoEn = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "SYSUTCDATETIME()"),
                    CreadoPorId = table.Column<int>(type: "int", nullable: true),
                    ActualizadoEn = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Activo = table.Column<bool>(type: "bit", nullable: false, defaultValue: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PlantillasFormulacion", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PlantillasFormulacion_Convocatorias_ConvocatoriaId",
                        column: x => x.ConvocatoriaId,
                        principalTable: "Convocatorias",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_PlantillasFormulacion_Usuarios_CreadoPorId",
                        column: x => x.CreadoPorId,
                        principalTable: "Usuarios",
                        principalColumn: "Id");
                });

            migrationBuilder.InsertData(
                table: "TiposDocumento",
                columns: new[] { "Id", "Activo", "ActualizadoEn", "CreadoEn", "CreadoPorId", "Nombre" },
                values: new object[] { 16, true, null, new DateTime(2026, 10, 7, 0, 0, 0, 0, DateTimeKind.Utc), null, "Cronograma base" });

            migrationBuilder.CreateIndex(
                name: "IX_BorradoresProyecto_ConvocatoriaId",
                table: "BorradoresProyecto",
                column: "ConvocatoriaId");

            migrationBuilder.CreateIndex(
                name: "IX_BorradoresProyecto_PlantillaFormulacionId",
                table: "BorradoresProyecto",
                column: "PlantillaFormulacionId");

            migrationBuilder.CreateIndex(
                name: "IX_BorradoresProyecto_ProyectoId",
                table: "BorradoresProyecto",
                column: "ProyectoId");

            migrationBuilder.CreateIndex(
                name: "IX_PlantillasFormulacion_ConvocatoriaId",
                table: "PlantillasFormulacion",
                column: "ConvocatoriaId");

            migrationBuilder.CreateIndex(
                name: "IX_PlantillasFormulacion_CreadoPorId",
                table: "PlantillasFormulacion",
                column: "CreadoPorId");

            migrationBuilder.AddForeignKey(
                name: "FK_BorradoresProyecto_Convocatorias_ConvocatoriaId",
                table: "BorradoresProyecto",
                column: "ConvocatoriaId",
                principalTable: "Convocatorias",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_BorradoresProyecto_PlantillasFormulacion_PlantillaFormulacionId",
                table: "BorradoresProyecto",
                column: "PlantillaFormulacionId",
                principalTable: "PlantillasFormulacion",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_BorradoresProyecto_Proyectos_ProyectoId",
                table: "BorradoresProyecto",
                column: "ProyectoId",
                principalTable: "Proyectos",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_BorradoresProyecto_Convocatorias_ConvocatoriaId",
                table: "BorradoresProyecto");

            migrationBuilder.DropForeignKey(
                name: "FK_BorradoresProyecto_PlantillasFormulacion_PlantillaFormulacionId",
                table: "BorradoresProyecto");

            migrationBuilder.DropForeignKey(
                name: "FK_BorradoresProyecto_Proyectos_ProyectoId",
                table: "BorradoresProyecto");

            migrationBuilder.DropTable(
                name: "PlantillasFormulacion");

            migrationBuilder.DropIndex(
                name: "IX_BorradoresProyecto_ConvocatoriaId",
                table: "BorradoresProyecto");

            migrationBuilder.DropIndex(
                name: "IX_BorradoresProyecto_PlantillaFormulacionId",
                table: "BorradoresProyecto");

            migrationBuilder.DropIndex(
                name: "IX_BorradoresProyecto_ProyectoId",
                table: "BorradoresProyecto");

            migrationBuilder.DeleteData(
                table: "TiposDocumento",
                keyColumn: "Id",
                keyValue: 16);

            migrationBuilder.DropColumn(
                name: "Guia",
                table: "BorradorProyectoSecciones");

            migrationBuilder.DropColumn(
                name: "Nivel",
                table: "BorradorProyectoSecciones");

            migrationBuilder.DropColumn(
                name: "Numero",
                table: "BorradorProyectoSecciones");

            migrationBuilder.DropColumn(
                name: "ConvocatoriaId",
                table: "BorradoresProyecto");

            migrationBuilder.DropColumn(
                name: "CronogramaAplicadoEn",
                table: "BorradoresProyecto");

            migrationBuilder.DropColumn(
                name: "CronogramaPropuestoJson",
                table: "BorradoresProyecto");

            migrationBuilder.DropColumn(
                name: "IdeaCentral",
                table: "BorradoresProyecto");

            migrationBuilder.DropColumn(
                name: "PlantillaFormulacionId",
                table: "BorradoresProyecto");

            migrationBuilder.DropColumn(
                name: "ProyectoId",
                table: "BorradoresProyecto");

            migrationBuilder.DropColumn(
                name: "TextoTdr",
                table: "BorradoresProyecto");

            migrationBuilder.AlterColumn<string>(
                name: "TituloSeccion",
                table: "BorradorProyectoSecciones",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(250)",
                oldMaxLength: 250);
        }
    }
}
