using System.Net;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Ci2dt2.Infrastructure.Asistente;

/// <summary>
/// Claves de Gemini configuradas. Se admiten hasta <see cref="Maximo"/>:
/// <c>Gemini:ApiKey</c>, <c>Gemini:ApiKey2</c> … <c>Gemini:ApiKey5</c>, o una lista separada por comas en <c>Gemini:ApiKeys</c>.
/// </summary>
public static class GeminiClaves
{
    public const int Maximo = 5;
    public const string Encabezado = "x-goog-api-key";

    public static IReadOnlyList<string> Leer(IConfiguration configuracion)
    {
        var claves = new List<string>();
        void Agregar(string? valor)
        {
            var clave = valor?.Trim();
            if (!string.IsNullOrEmpty(clave) && !claves.Contains(clave) && claves.Count < Maximo)
                claves.Add(clave);
        }

        Agregar(configuracion["Gemini:ApiKey"]);
        for (var i = 2; i <= Maximo; i++)
            Agregar(configuracion[$"Gemini:ApiKey{i}"]);
        foreach (var clave in (configuracion["Gemini:ApiKeys"] ?? "").Split([',', ';'], StringSplitOptions.RemoveEmptyEntries))
            Agregar(clave);
        return claves;
    }

    /// <summary>Devuelve la primera clave o lanza <see cref="AsistenteNoConfiguradoException"/> si no hay ninguna.</summary>
    public static string Requerir(IConfiguration configuracion)
    {
        var claves = Leer(configuracion);
        return claves.Count > 0 ? claves[0] : throw new AsistenteNoConfiguradoException();
    }
}

/// <summary>Índice de la última clave que funcionó, compartido por todas las peticiones (singleton).</summary>
public sealed class GeminiClaveActual
{
    private int indice;
    public int Indice
    {
        get => Volatile.Read(ref indice);
        set => Volatile.Write(ref indice, value);
    }
}

/// <summary>
/// Envía cada petición a Gemini con una clave a la vez. Si la clave falla (inválida, sin cuota,
/// servicio caído o sin respuesta), reintenta con la siguiente; solo si todas fallan devuelve el último error.
/// La última clave que funcionó se recuerda para las siguientes peticiones.
/// </summary>
public sealed class GeminiRotacionClavesHandler(
    IConfiguration configuracion,
    GeminiClaveActual claveActual,
    ILogger<GeminiRotacionClavesHandler> logger) : DelegatingHandler
{

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage peticion, CancellationToken ct)
    {
        var claves = GeminiClaves.Leer(configuracion);
        if (claves.Count <= 1)
        {
            if (claves.Count == 1)
                PonerClave(peticion, claves[0]);
            return await base.SendAsync(peticion, ct);
        }

        // El contenido se guarda para poder reenviarlo con cada clave.
        byte[]? cuerpo = null;
        var encabezadosContenido = peticion.Content?.Headers.ToList();
        if (peticion.Content is not null)
            cuerpo = await peticion.Content.ReadAsByteArrayAsync(ct);

        var inicio = claveActual.Indice % claves.Count;
        HttpResponseMessage? ultimaRespuesta = null;
        Exception? ultimoError = null;

        for (var intento = 0; intento < claves.Count; intento++)
        {
            var indice = (inicio + intento) % claves.Count;
            var copia = Clonar(peticion, cuerpo, encabezadosContenido);
            PonerClave(copia, claves[indice]);
            try
            {
                var respuesta = await base.SendAsync(copia, ct);
                if (!await DebeProbarOtraClaveAsync(respuesta, ct))
                {
                    ultimaRespuesta?.Dispose();
                    if (indice != inicio)
                    {
                        claveActual.Indice = indice;
                        logger.LogWarning("Gemini: se pasó a la clave #{Numero} de {Total}.", indice + 1, claves.Count);
                    }
                    return respuesta;
                }

                copia.Dispose();
                logger.LogWarning("Gemini: la clave #{Numero} respondió {Codigo}; se intenta con la siguiente.",
                    indice + 1, (int)respuesta.StatusCode);
                ultimaRespuesta?.Dispose();
                ultimaRespuesta = respuesta;
                ultimoError = null;
            }
            catch (Exception ex) when (ex is HttpRequestException || (ex is TaskCanceledException && !ct.IsCancellationRequested))
            {
                copia.Dispose();
                logger.LogWarning(ex, "Gemini: la clave #{Numero} no respondió; se intenta con la siguiente.", indice + 1);
                ultimoError = ex;
            }
        }

        logger.LogError("Gemini: ninguna de las {Total} claves respondió.", claves.Count);
        if (ultimaRespuesta is not null)
            return ultimaRespuesta;
        throw ultimoError ?? new HttpRequestException("Gemini no respondió con ninguna clave.");
    }

    private static void PonerClave(HttpRequestMessage peticion, string clave)
    {
        peticion.Headers.Remove(GeminiClaves.Encabezado);
        peticion.Headers.Add(GeminiClaves.Encabezado, clave);
    }

    /// <summary>
    /// Fallas atribuibles a la clave o al servicio: clave inválida o vencida (400 API_KEY_INVALID, 401, 403),
    /// cuota agotada (429) y errores del servidor (5xx).
    /// </summary>
    private static async Task<bool> DebeProbarOtraClaveAsync(HttpResponseMessage respuesta, CancellationToken ct)
    {
        var codigo = (int)respuesta.StatusCode;
        if (respuesta.StatusCode is HttpStatusCode.Unauthorized or HttpStatusCode.Forbidden or HttpStatusCode.TooManyRequests
            || codigo >= 500)
            return true;
        if (respuesta.StatusCode != HttpStatusCode.BadRequest)
            return false;

        // Un 400 solo cambia de clave si es por la clave; el contenido se vuelve a dejar legible.
        var texto = await respuesta.Content.ReadAsStringAsync(ct);
        var porClave = texto.Contains("API_KEY", StringComparison.OrdinalIgnoreCase)
            || texto.Contains("API key", StringComparison.OrdinalIgnoreCase);
        var tipo = respuesta.Content.Headers.ContentType;
        respuesta.Content = new StringContent(texto);
        if (tipo is not null)
            respuesta.Content.Headers.ContentType = tipo;
        return porClave;
    }

    private static HttpRequestMessage Clonar(
        HttpRequestMessage original, byte[]? cuerpo, List<KeyValuePair<string, IEnumerable<string>>>? encabezadosContenido)
    {
        var copia = new HttpRequestMessage(original.Method, original.RequestUri) { Version = original.Version };
        foreach (var (nombre, valores) in original.Headers)
            copia.Headers.TryAddWithoutValidation(nombre, valores);
        foreach (var (nombre, valor) in original.Options)
            ((IDictionary<string, object?>)copia.Options)[nombre] = valor;
        if (cuerpo is not null)
        {
            copia.Content = new ByteArrayContent(cuerpo);
            foreach (var (nombre, valores) in encabezadosContenido ?? [])
                if (!nombre.Equals("Content-Length", StringComparison.OrdinalIgnoreCase))
                    copia.Content.Headers.TryAddWithoutValidation(nombre, valores);
        }
        return copia;
    }
}
