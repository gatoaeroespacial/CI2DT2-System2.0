using System.Net;
using System.Net.Http.Json;

namespace Ci2dt2.IntegrationTests;

[Collection(ColeccionApi.Nombre)]
public class ProyectosAsistenteEvaluacionTests(ApiFactory api)
{
    [Fact]
    public async Task ListarTdrConvocatoria_RespetaLaPoliticaDeCrearPropuestas()
    {
        var investigador = await api.ClienteComoAsync("Investigador");
        var externo = await api.ClienteComoAsync("Externo");

        var autorizado = await investigador.GetAsync(
            "/api/v1/proyectos/asistente/convocatorias/999999/documentos-tdr");
        var denegado = await externo.GetAsync(
            "/api/v1/proyectos/asistente/convocatorias/999999/documentos-tdr");

        Assert.Equal(HttpStatusCode.NotFound, autorizado.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, denegado.StatusCode);
    }

    [Fact]
    public async Task EvaluarAlineacion_RechazaInsumosVaciosSinLlamarAlProveedor()
    {
        var investigador = await api.ClienteComoAsync("Investigador");
        var respuesta = await investigador.PostAsJsonAsync(
            "/api/v1/proyectos/asistente/evaluar-alineacion",
            new
            {
                textoProyecto = (string?)null,
                seccionesProyecto = (Dictionary<string, string>?)null,
                borradorId = (int?)null,
                textoTdr = (string?)null,
                convocatoriaId = (int?)null,
                documentoTdrId = (int?)null,
                nombreConvocatoria = (string?)null
            });

        Assert.Equal(HttpStatusCode.BadRequest, respuesta.StatusCode);
    }
}
