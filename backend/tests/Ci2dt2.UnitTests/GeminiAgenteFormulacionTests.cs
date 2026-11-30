using System.Net;
using System.Text;
using System.Text.Json;
using Ci2dt2.Application.Asistente;
using Ci2dt2.Infrastructure.Asistente;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

namespace Ci2dt2.UnitTests;

public class GeminiAgenteFormulacionTests
{
    [Fact]
    public async Task EvaluarAlineacionAsync_ExtraeCriteriosYCompletaMatrizSinEvidencia()
    {
        var responses = new[]
        {
            """{"criterios":[{"id":"c1","requisito":"Incluye plan de sostenibilidad","tipo":"habilitante","ponderacion":null,"referenciaTdr":"página 3"}]}""",
            """{"evidencias":[{"seccion":"Metodología","contenido":"Describe el piloto","referencia":"página 8"}]}""",
            """{"nivelAlineacion":"Media","resumenEjecutivo":"Cumplimiento parcial.","nivelViabilidad":"Media","analisisCompetitividad":"Tiene brechas.","fortalezas":[],"riesgosCriticos":[],"criterios":[],"matrizCumplimiento":[],"recomendaciones":[]}"""
        };
        var handler = new RespuestasGeminiHandler(responses);
        var service = CrearServicio(handler);

        var resultado = await service.EvaluarAlineacionAsync(new EvaluarAlineacionRequest(
            "## Metodología\nDescribe el piloto.",
            "--- PÁGINA 3 ---\nCriterio: incluye plan de sostenibilidad.",
            "Convocatoria de prueba"));

        Assert.Equal("Media", resultado.NivelViabilidad);
        Assert.Single(resultado.Criterios);
        Assert.Equal("f1-1", resultado.Criterios[0].Id);
        Assert.Single(resultado.MatrizCumplimiento);
        Assert.Equal("Sin evidencia", resultado.MatrizCumplimiento[0].Estado);
        Assert.Equal(3, handler.RequestCount);
    }

    [Fact]
    public async Task EvaluarAlineacionAsync_RechazaDocumentoSobreLimiteAntesDeLlamarAlProveedor()
    {
        var handler = new RespuestasGeminiHandler([]);
        var service = CrearServicio(handler);
        var proyectoExtenso = new string('x', EvaluarAlineacionRequest.MaxCaracteresPorDocumento + 1);

        await Assert.ThrowsAsync<ArgumentException>(() => service.EvaluarAlineacionAsync(
            new EvaluarAlineacionRequest(proyectoExtenso, "TDR legible.", null)));

        Assert.Equal(0, handler.RequestCount);
    }

    private static GeminiAgenteFormulacionService CrearServicio(HttpMessageHandler handler)
    {
        var configuracion = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Gemini:ApiKey"] = "unit-test-key",
                ["Gemini:Modelo"] = "test-model"
            })
            .Build();
        return new GeminiAgenteFormulacionService(
            new HttpClient(handler),
            configuracion,
            NullLogger<GeminiAgenteFormulacionService>.Instance);
    }

    private sealed class RespuestasGeminiHandler(IReadOnlyList<string> respuestas) : HttpMessageHandler
    {
        private int _indice;
        public int RequestCount => _indice;

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            if (_indice >= respuestas.Count)
                throw new InvalidOperationException("No hay respuesta de prueba disponible.");
            var texto = respuestas[_indice++];
            var envelope = JsonSerializer.Serialize(new
            {
                candidates = new[]
                {
                    new
                    {
                        content = new
                        {
                            parts = new[] { new { text = texto } }
                        }
                    }
                }
            });
            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StringContent(envelope, Encoding.UTF8, "application/json")
            });
        }
    }
}
