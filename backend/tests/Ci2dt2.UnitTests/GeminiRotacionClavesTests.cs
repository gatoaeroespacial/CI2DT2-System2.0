using System.Net;
using System.Text;
using Ci2dt2.Infrastructure.Asistente;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

namespace Ci2dt2.UnitTests;

public class GeminiRotacionClavesTests
{
    private const string Url = "https://generativelanguage.googleapis.com/v1beta/models/m:generateContent";

    [Fact]
    public void Lee_hasta_cinco_claves_sin_repetir_ni_vacias()
    {
        var config = Config(new()
        {
            ["Gemini:ApiKey"] = "k1",
            ["Gemini:ApiKey2"] = " ",
            ["Gemini:ApiKey3"] = "k3",
            ["Gemini:ApiKeys"] = "k1, k4;k5,k6,k7",
        });

        Assert.Equal(["k1", "k3", "k4", "k5", "k6"], GeminiClaves.Leer(config));
        Assert.Throws<AsistenteNoConfiguradoException>(() => GeminiClaves.Requerir(Config(new())));
    }

    [Fact]
    public async Task Si_una_clave_falla_pasa_a_la_siguiente_y_la_recuerda()
    {
        var falso = new ServidorFalso(clave => clave switch
        {
            "k1" => HttpStatusCode.TooManyRequests,
            "k2" => HttpStatusCode.Forbidden,
            _ => HttpStatusCode.OK,
        });
        var actual = new GeminiClaveActual();
        var cliente = Cliente(falso, actual, "k1", "k2", "k3");

        var respuesta = await cliente.PostAsync(Url, new StringContent("{\"a\":1}", Encoding.UTF8, "application/json"));

        Assert.Equal(HttpStatusCode.OK, respuesta.StatusCode);
        Assert.Equal(["k1", "k2", "k3"], falso.ClavesUsadas);
        Assert.All(falso.Cuerpos, c => Assert.Equal("{\"a\":1}", c)); // el cuerpo se reenvía completo
        Assert.Equal(2, actual.Indice);

        // La siguiente petición empieza directamente con la clave que funcionó.
        falso.ClavesUsadas.Clear();
        await cliente.PostAsync(Url, new StringContent("{}"));
        Assert.Equal(["k3"], falso.ClavesUsadas);
    }

    [Fact]
    public async Task Clave_invalida_con_400_cambia_de_clave_pero_un_400_de_la_peticion_no()
    {
        var falso = new ServidorFalso(clave => clave == "k1" ? HttpStatusCode.BadRequest : HttpStatusCode.OK,
            clave => clave == "k1" ? "{\"error\":{\"status\":\"INVALID_ARGUMENT\",\"details\":[{\"reason\":\"API_KEY_INVALID\"}]}}" : "{}");
        var respuesta = await Cliente(falso, new GeminiClaveActual(), "k1", "k2").PostAsync(Url, new StringContent("{}"));
        Assert.Equal(HttpStatusCode.OK, respuesta.StatusCode);
        Assert.Equal(["k1", "k2"], falso.ClavesUsadas);

        var otro = new ServidorFalso(_ => HttpStatusCode.BadRequest, _ => "{\"error\":{\"message\":\"Invalid JSON payload\"}}");
        var r2 = await Cliente(otro, new GeminiClaveActual(), "k1", "k2").PostAsync(Url, new StringContent("{}"));
        Assert.Equal(HttpStatusCode.BadRequest, r2.StatusCode);
        Assert.Equal(["k1"], otro.ClavesUsadas);
        Assert.Contains("Invalid JSON", await r2.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task Si_todas_fallan_devuelve_el_ultimo_error()
    {
        var falso = new ServidorFalso(_ => HttpStatusCode.ServiceUnavailable);
        var respuesta = await Cliente(falso, new GeminiClaveActual(), "k1", "k2", "k3", "k4", "k5").PostAsync(Url, new StringContent("{}"));

        Assert.Equal(HttpStatusCode.ServiceUnavailable, respuesta.StatusCode);
        Assert.Equal(["k1", "k2", "k3", "k4", "k5"], falso.ClavesUsadas);
    }

    [Fact]
    public async Task Si_una_clave_no_responde_prueba_la_siguiente()
    {
        var falso = new ServidorFalso(clave => clave == "k1" ? throw new HttpRequestException("sin conexión") : HttpStatusCode.OK);
        var respuesta = await Cliente(falso, new GeminiClaveActual(), "k1", "k2").PostAsync(Url, new StringContent("{}"));
        Assert.Equal(HttpStatusCode.OK, respuesta.StatusCode);
        Assert.Equal(["k1", "k2"], falso.ClavesUsadas);
    }

    private static IConfiguration Config(Dictionary<string, string?> valores) =>
        new ConfigurationBuilder().AddInMemoryCollection(valores).Build();

    private static HttpClient Cliente(ServidorFalso falso, GeminiClaveActual actual, params string[] claves)
    {
        var valores = new Dictionary<string, string?> { ["Gemini:ApiKeys"] = string.Join(",", claves) };
        var handler = new GeminiRotacionClavesHandler(Config(valores), actual, NullLogger<GeminiRotacionClavesHandler>.Instance)
        {
            InnerHandler = falso,
        };
        return new HttpClient(handler);
    }

    private sealed class ServidorFalso(Func<string, HttpStatusCode> codigo, Func<string, string>? cuerpo = null) : HttpMessageHandler
    {
        public List<string> ClavesUsadas { get; } = [];
        public List<string> Cuerpos { get; } = [];

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
        {
            var clave = request.Headers.GetValues(GeminiClaves.Encabezado).Single();
            ClavesUsadas.Add(clave);
            Cuerpos.Add(request.Content is null ? "" : await request.Content.ReadAsStringAsync(ct));
            return new HttpResponseMessage(codigo(clave)) { Content = new StringContent(cuerpo?.Invoke(clave) ?? "{}") };
        }
    }
}
