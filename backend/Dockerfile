# Imagen de la API .NET 10 (CI²DT²).
# Etapa 1: compila y publica con el SDK. Etapa 2: solo el runtime de ASP.NET con lo publicado.
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Primero los proyectos, para que la restauración de paquetes quede en caché entre compilaciones.
COPY src/Ci2dt2.Domain/Ci2dt2.Domain.csproj src/Ci2dt2.Domain/
COPY src/Ci2dt2.Application/Ci2dt2.Application.csproj src/Ci2dt2.Application/
COPY src/Ci2dt2.Infrastructure/Ci2dt2.Infrastructure.csproj src/Ci2dt2.Infrastructure/
COPY src/Ci2dt2.Api/Ci2dt2.Api.csproj src/Ci2dt2.Api/
RUN dotnet restore src/Ci2dt2.Api/Ci2dt2.Api.csproj

COPY src/ src/
RUN dotnet publish src/Ci2dt2.Api/Ci2dt2.Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app ./

# Documentos, adjuntos y llaves de protección de datos van en un volumen, fuera de la imagen.
ENV ASPNETCORE_HTTP_PORTS=8080 \
    Archivos__Ruta=/data/documentos \
    DataProtection__RutaLlaves=/data/llaves
RUN mkdir -p /data/documentos /data/llaves && chown -R app:app /data
VOLUME ["/data"]

USER app
EXPOSE 8080
ENTRYPOINT ["dotnet", "Ci2dt2.Api.dll"]
