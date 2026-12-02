"""Diagramas de los entregables (componentes, flujo de datos, despliegue, estados, capas y hoja de ruta).

Uso: python diagramas.py  → escribe los PNG en ./img
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch

IMG = Path(__file__).parent / "img"
IMG.mkdir(exist_ok=True)

VERDE = "#1F5C3A"
VERDE_CLARO = "#E8F3EC"
AZUL = "#1E3A5F"
AZUL_CLARO = "#E8EEF6"
GRIS = "#4B5563"
GRIS_CLARO = "#F3F4F6"
AMBAR_CLARO = "#FEF3C7"
AMBAR = "#92400E"
plt.rcParams["font.family"] = "DejaVu Sans"


def lienzo(ancho, alto):
    fig, ax = plt.subplots(figsize=(ancho, alto), dpi=160)
    ax.set_xlim(0, ancho * 10)
    ax.set_ylim(0, alto * 10)
    ax.axis("off")
    return fig, ax


def caja(ax, x, y, w, h, titulo, detalle="", fondo=VERDE_CLARO, borde=VERDE, tam=9, negrita=True):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.4,rounding_size=1.2",
                                linewidth=1.4, edgecolor=borde, facecolor=fondo))
    if detalle:
        ax.text(x + w / 2, y + h * 0.66, titulo, ha="center", va="center", fontsize=tam,
                fontweight="bold" if negrita else "normal", color="#111827")
        ax.text(x + w / 2, y + h * 0.30, detalle, ha="center", va="center", fontsize=tam - 2, color=GRIS, linespacing=1.3)
    else:
        ax.text(x + w / 2, y + h / 2, titulo, ha="center", va="center", fontsize=tam,
                fontweight="bold" if negrita else "normal", color="#111827", linespacing=1.3)


def grupo(ax, x, y, w, h, titulo, color=GRIS):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.4,rounding_size=1.5",
                                linewidth=1.2, edgecolor=color, facecolor="none", linestyle=(0, (4, 3))))
    ax.text(x + 1.2, y + h - 1.6, titulo, ha="left", va="top", fontsize=9, fontweight="bold", color=color)


def flecha(ax, x1, y1, x2, y2, texto="", color=GRIS, curva=0.0, desplazar=(0, 1.2), tam=7):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle="-|>", mutation_scale=11, linewidth=1.2,
                                 color=color, connectionstyle=f"arc3,rad={curva}"))
    if texto:
        ax.text((x1 + x2) / 2 + desplazar[0], (y1 + y2) / 2 + desplazar[1], texto, ha="center", va="center",
                fontsize=tam, color=color, bbox=dict(boxstyle="round,pad=0.2", fc="white", ec="none", alpha=0.9))


def guardar(fig, nombre):
    fig.savefig(IMG / nombre, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    print("OK", nombre)


def componentes():
    fig, ax = lienzo(13, 9.4)
    grupo(ax, 1, 50, 26, 40, "Usuarios")
    caja(ax, 4, 72, 20, 10, "Visitante", "portal público\nsin sesión", AZUL_CLARO, AZUL, tam=8)
    caja(ax, 4, 55, 20, 12, "Usuarios con rol", "Administrador · Director\nCoordinador · Investigador\nExterno", AZUL_CLARO, AZUL, tam=8)

    grupo(ax, 31, 50, 58, 40, "Frontend · Vercel (Next.js 16, React 19, TypeScript)", AZUL)
    caja(ax, 34, 70, 24, 11, "Portal público", "app/(portal)\nISR cada 10 min · SEO", AZUL_CLARO, AZUL, tam=8)
    caja(ax, 62, 70, 24, 11, "Plataforma por rol", "app/(app)\nReact Query · RHF + Zod", AZUL_CLARO, AZUL, tam=8)
    caja(ax, 62, 55, 24, 11, "Proxy /api/v1/*", "mismo origen\nrefresh token en cookie HttpOnly", AZUL_CLARO, AZUL, tam=8)
    caja(ax, 40, 55, 18, 11, "Estado de cliente", "Zustand (sesión)\nSonner (avisos)", GRIS_CLARO, GRIS, tam=8)

    grupo(ax, 31, 4, 64, 42, "Backend · MonsterASP (.NET 10, Clean Architecture)", VERDE)
    caja(ax, 34, 30, 58, 10, "Ci2dt2.Api", "Minimal APIs por módulo · JWT + RBAC · validación · manejo de excepciones\nSerilog · OpenAPI (/openapi/v1.json) · /health", tam=8)
    caja(ax, 34, 18, 58, 10, "Ci2dt2.Application", "Servicios con EF Core · consultas con Dapper · FluentValidation\nAccesoRecursos · Notificador · FechaLocal (hora de Colombia)", tam=8)
    caja(ax, 34, 6, 28, 10, "Ci2dt2.Domain", "entidades del ER v3 · roles\nsin dependencias externas", tam=8)
    caja(ax, 64, 6, 28, 10, "Ci2dt2.Infrastructure", "AppDbContext · auditoría · archivos\ncorreo · trabajos · Gemini", tam=8)

    grupo(ax, 99, 4, 30, 86, "Servicios externos y datos", GRIS)
    caja(ax, 102, 72, 24, 11, "SQL Server", "70 tablas\n2 migraciones EF Core", GRIS_CLARO, GRIS, tam=8)
    caja(ax, 102, 57, 24, 11, "Disco del sitio", "documentos (SHA-256) y llaves\nApp_Data o ruta configurada", GRIS_CLARO, GRIS, tam=8)
    caja(ax, 102, 42, 24, 11, "Google Gemini", "gemini-3.5-flash\nasistente y agente", AMBAR_CLARO, AMBAR, tam=8)
    caja(ax, 102, 27, 24, 11, "Brevo SMTP", "correo transaccional\npuerto 587 con TLS", GRIS_CLARO, GRIS, tam=8)
    caja(ax, 102, 9, 24, 13, "cron-job.org", "POST /api/v1/jobs/alertas\ndiario 06:00 (X-Api-Key)", GRIS_CLARO, GRIS, tam=8)

    flecha(ax, 24, 77, 34, 76, "", AZUL)
    flecha(ax, 24, 62, 62, 74, "", AZUL, curva=-0.15)
    flecha(ax, 74, 70, 74, 66, "", AZUL)
    flecha(ax, 74, 55, 70, 40, "HTTPS + JWT", AZUL, desplazar=(5, 0))
    flecha(ax, 36, 70, 36, 40, "API pública", AZUL, desplazar=(0, -7))
    flecha(ax, 63, 30, 63, 28)
    flecha(ax, 48, 18, 48, 16)
    flecha(ax, 78, 18, 78, 16)
    flecha(ax, 64, 11, 62, 11)
    flecha(ax, 92, 14, 102, 77, "", VERDE, curva=0.25)
    flecha(ax, 92, 13, 102, 62, "", VERDE, curva=0.2)
    flecha(ax, 92, 12, 102, 47, "", AMBAR, curva=0.15)
    flecha(ax, 92, 11, 102, 32, "", VERDE, curva=0.1)
    flecha(ax, 102, 15, 92, 34, "", GRIS, curva=0.25)
    ax.text(65, 0, "Las dependencias del código apuntan hacia el dominio (Api → Application → Domain); Infrastructure implementa las interfaces de Application.",
            ha="center", fontsize=8, color=GRIS, style="italic")
    guardar(fig, "componentes.png")


def flujo_datos():
    fig, ax = lienzo(12, 7.2)
    columnas = [("Navegador", 6, AZUL_CLARO, AZUL), ("Proxy Next.js", 28, AZUL_CLARO, AZUL), ("API .NET", 50, VERDE_CLARO, VERDE),
                ("Servicios y reglas", 72, VERDE_CLARO, VERDE), ("SQL Server / disco", 94, GRIS_CLARO, GRIS), ("Gemini / Brevo", 112, AMBAR_CLARO, AMBAR)]
    for nombre, x, fondo, borde in columnas:
        caja(ax, x - 7, 63, 14, 6, nombre, fondo=fondo, borde=borde, tam=8)
        ax.plot([x, x], [6, 63], color="#D1D5DB", linewidth=1, linestyle=(0, (3, 3)))
    pasos = [
        (6, 28, 58, "1. Credenciales / acción del usuario"), (28, 50, 54, "2. /api/v1/* + Bearer (cookie HttpOnly al renovar)"),
        (50, 72, 50, "3. Autorización por rol y recurso, validación"), (72, 94, 46, "4. EF Core (comandos) / Dapper (consultas)"),
        (94, 72, 42, "5. Datos, archivo con SHA-256"), (72, 94, 38, "6. LogActividades + Notificaciones (cola)"),
        (72, 112, 33, "7. Prompt + contexto autorizado (solo IA)"), (112, 72, 29, "8. Borrador / respuesta (revisión humana)"),
        (94, 112, 24, "9. Correos pendientes → Brevo (reintentos)"), (72, 50, 19, "10. Resultado o ErrorApi 4xx"),
        (50, 28, 15, "11. JSON"), (28, 6, 11, "12. Vista actualizada (React Query)"),
    ]
    for x1, x2, y, texto in pasos:
        color = AMBAR if "IA" in texto or "Brevo" in texto or "Borrador" in texto else (AZUL if x1 <= 28 and x2 <= 50 else VERDE)
        flecha(ax, x1, y, x2, y, "", color)
        ax.text((x1 + x2) / 2, y + 1.3, texto, ha="center", fontsize=7, color=color)
    ax.text(60, 2, "Trabajo programado: cron-job.org → POST /api/v1/jobs/alertas (X-Api-Key) → motor de alertas → notificaciones y correos.",
            ha="center", fontsize=8, color=GRIS, style="italic")
    guardar(fig, "flujo-datos.png")


def despliegue():
    fig, ax = lienzo(12, 7.4)
    grupo(ax, 1, 46, 30, 26, "Desarrollo", GRIS)
    caja(ax, 3, 58, 26, 9, "Repositorio GitHub", "ramas develop (Pruebas)\ny main (Producción)", GRIS_CLARO, GRIS)
    caja(ax, 3, 48, 26, 7, "Equipo + agentes de IA", "revisión humana de cada cambio", GRIS_CLARO, GRIS, tam=8)

    grupo(ax, 35, 40, 44, 32, "GitHub Actions (CI/CD)", VERDE)
    caja(ax, 37, 56, 40, 11, "backend.yml", "restore · build Release · dotnet format · pruebas unitarias\nintegración con SQL Server 2022 en contenedor Docker\n→ publish + Web Deploy (si las pruebas pasan)", tam=8)
    caja(ax, 37, 43, 40, 10, "frontend.yml", "npm ci --ignore-scripts · eslint · vitest · next build", tam=8)

    grupo(ax, 84, 8, 35, 64, "Ambientes en la nube", AZUL)
    caja(ax, 86, 54, 31, 14, "MonsterASP (Windows / IIS)", "API .NET 10 (ci2dt2prueba.runasp.net)\nSQL Server administrado\ndocumentos y llaves en disco\nappsettings.{Ambiente}.json desde secreto", VERDE_CLARO, VERDE, tam=8)
    caja(ax, 86, 36, 31, 12, "Vercel", "Next.js (ci-2-dt-2-system2-0.vercel.app)\nvista previa por PR · API_URL", AZUL_CLARO, AZUL, tam=8)
    caja(ax, 86, 22, 31, 9, "Brevo · Google AI Studio", "SMTP 587 · gemini-3.5-flash", AMBAR_CLARO, AMBAR, tam=8)
    caja(ax, 86, 10, 31, 8, "cron-job.org", "diario 06:00 America/Bogota", GRIS_CLARO, GRIS, tam=8)

    flecha(ax, 29, 62, 37, 62, "push / PR", GRIS)
    flecha(ax, 29, 60, 37, 48, "", GRIS)
    flecha(ax, 77, 61, 86, 61, "Web Deploy", VERDE)
    flecha(ax, 16, 58, 86, 42, "integración GitHub ↔ Vercel", AZUL, curva=0.25, desplazar=(0, -15))
    flecha(ax, 112, 48, 112, 54, "", AZUL)
    flecha(ax, 86, 58, 86, 27, "", AMBAR, curva=0.35)
    flecha(ax, 117.5, 14, 117.5, 58, "", GRIS, curva=0.25)
    ax.text(57, 20, "Secretos solo en GitHub Environments\n(APPSETTINGS_JSON, credenciales de Web Deploy)\ny variables de Vercel; nunca en el repositorio.",
            ha="center", fontsize=8, color=GRIS, style="italic")
    guardar(fig, "despliegue.png")


def estados():
    fig, ax = lienzo(14, 7.2)
    nodos = {
        "En elaboración": (10, 52), "En revisión\n(etapa Coordinador)": (38, 52), "En revisión\n(etapa Director)": (66, 52),
        "Presentado": (94, 52), "Aprobado": (122, 52), "No aprobado": (94, 66),
        "Devuelto": (38, 28), "Finalizado": (94, 28), "En ejecución": (122, 28), "Suspendido": (122, 10),
    }
    finales = {"Finalizado", "No aprobado"}
    for nombre, (x, y) in nodos.items():
        fondo, borde = (AMBAR_CLARO, AMBAR) if nombre in finales else (VERDE_CLARO, VERDE)
        caja(ax, x - 9, y - 4, 18, 8, nombre, fondo=fondo, borde=borde, tam=8)
    for a, b, t in [("En elaboración", "En revisión\n(etapa Coordinador)", "IP envía"),
                    ("En revisión\n(etapa Coordinador)", "En revisión\n(etapa Director)", "Coordinador\naprueba"),
                    ("En revisión\n(etapa Director)", "Presentado", "Director\navala"),
                    ("Presentado", "Aprobado", "aprobación\n+ acto")]:
        (x1, y1), (x2, y2) = nodos[a], nodos[b]
        flecha(ax, x1 + 9.5, y1, x2 - 9.5, y2, t, VERDE, desplazar=(0, -7))
    flecha(ax, 122, 47.5, 122, 32.5, "plan de trabajo", VERDE, desplazar=(10, 0))
    flecha(ax, 112.5, 28, 103.5, 28, "hitos y avances\ncerrados", VERDE, desplazar=(0, 8))
    flecha(ax, 94, 56.5, 94, 61.5, "no aprobado", "#B91C1C", desplazar=(9, 0))
    flecha(ax, 35, 47.5, 35, 32.5, "devuelve\n(≥ 20 caracteres)", "#B91C1C", desplazar=(-10, 0))
    flecha(ax, 41, 32.5, 41, 47.5, "reenvía", VERDE, desplazar=(6, 0))
    flecha(ax, 62, 47.5, 46, 32.5, "Director devuelve", "#B91C1C", desplazar=(9, 0))
    flecha(ax, 119, 23.5, 119, 14.5, "suspende", "#B91C1C", desplazar=(-8, 0))
    flecha(ax, 125, 14.5, 125, 23.5, "reanuda", VERDE, desplazar=(8, 0))
    ax.text(70, 1, "Estados finales en ámbar. Cada transición queda en ProyectoRevisiones y notifica a quien debe actuar.",
            ha="center", fontsize=8, color=GRIS, style="italic")
    guardar(fig, "estados.png")


def capas():
    fig, ax = lienzo(8, 6)
    anillos = [(36, "Ci2dt2.Api — HTTP, autenticación, endpoints", AZUL_CLARO, AZUL),
               (28, "Ci2dt2.Infrastructure — EF Core, SMTP, archivos, Gemini", GRIS_CLARO, GRIS),
               (20, "Ci2dt2.Application — casos de uso y reglas", VERDE_CLARO, VERDE),
               (11, "Ci2dt2.Domain", "#D1FAE5", VERDE)]
    for r, texto, fondo, borde in anillos:
        ax.add_patch(plt.Circle((40, 30), r, facecolor=fondo, edgecolor=borde, linewidth=1.5))
        ax.text(40, 30 + r - 4 if r > 11 else 30, texto, ha="center", va="center", fontsize=8.5 if r > 11 else 9,
                fontweight="bold", color="#111827")
    ax.set_xlim(0, 80)
    ax.set_ylim(-8, 68)
    ax.text(40, -6, "Regla de dependencia: cada capa solo conoce a las interiores.", ha="center", fontsize=8, color=GRIS, style="italic")
    guardar(fig, "capas.png")


def hoja_ruta():
    fig, ax = plt.subplots(figsize=(11, 3.9), dpi=160)
    tareas = [
        ("H0 · Preparación", 0, 1, GRIS),
        ("Validación con usuarios, política de datos, rotación de secretos", 0, 1, "#6B7280"),
        ("H1 · Piloto con proyectos reales", 1, 1, VERDE),
        ("Carga CSV (HU-14), capacitación por rol", 1, 1, "#3F7D58"),
        ("H2 · Producción institucional", 2, 4, AZUL),
        ("Contenedores y servidor institucional", 2, 2.5, "#3B5B85"),
        ("Gemini de pago, pruebas E2E, archivos grandes", 3, 3, "#3B5B85"),
        ("H3 · Integración y analítica", 6, 6, AMBAR),
        ("SSO institucional", 6, 2, "#B45309"),
        ("Informes para SGR / Minciencias", 7, 3, "#B45309"),
        ("Analítica histórica y RAG semántico", 8, 4, "#B45309"),
    ]
    for i, (nombre, inicio, duracion, color) in enumerate(reversed(tareas)):
        ax.barh(i, duracion, left=inicio, color=color, height=0.6)
        if len(nombre) * 0.085 + 0.25 < duracion:
            ax.text(inicio + 0.1, i, nombre, va="center", fontsize=7.5, color="white", fontweight="bold")
        else:
            ax.text(inicio + duracion + 0.1, i, nombre, va="center", fontsize=7.5, color="#1F2937", fontweight="bold")
    ax.set_yticks([])
    ax.set_xticks(range(0, 13))
    ax.set_xlabel("Mes desde el cierre del curso")
    ax.set_xlim(0, 12)
    for s in ["top", "right", "left"]:
        ax.spines[s].set_visible(False)
    ax.grid(axis="x", color="#E5E7EB")
    ax.set_axisbelow(True)
    guardar(fig, "hoja-ruta.png")


if __name__ == "__main__":
    componentes()
    flujo_datos()
    despliegue()
    estados()
    capas()
    hoja_ruta()
