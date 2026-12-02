---
titulo: Índice de Entregables
subtitulo: Paquete de documentos del Proyecto Integrador II — Sistema de información del CI²DT², organizado según los Lineamientos Generales PI v4
version: 2.0
indice: no
---
# 1. Cómo está organizado el paquete

Cada carpeta corresponde a un grupo de contenidos exigidos por los lineamientos. Los documentos se generan desde fuentes Markdown versionadas en `docs/entregables-fuente` (`node generar.js`) y sus cifras se tomaron del sistema real: esquema de la base, documento OpenAPI, historial de Git y resultados de las pruebas al 30 de noviembre de 2026.

| Carpeta | Contenido exigido | Documentos |
|---|---|---|
| **Raíz** | Lista de chequeo de la sección 10 de los lineamientos con el estado y la evidencia de cada ítem | `00_Lista_de_Chequeo_Entregables` |
| **01_Reto_y_Especificacion** | Especificación ejecutable v1; Product Backlog trazable al hallazgo de PI I; Sprint Backlog y DoD | `01_Project_Charter_y_Especificacion_Ejecutable` · `02_Product_Backlog` · `03_Sprint_Backlog_y_DoD` |
| **02_Arquitectura_y_Gobernanza_IA** | Documento de arquitectura (patrón, componentes, flujo de datos, despliegue, stack, justificación del motor de base de datos, flujos de automatización); Playbook; Registro de orquestación acumulativo | `01_Documento_de_Arquitectura` · `02_Playbook_Orquestacion_IA` · `03_Registro_Orquestacion_IA` |
| **03_Bitacora_Verificacion_IA** | Bitácora de verificación y evidencia de pruebas | `01_Bitacora_Verificacion_Artefactos_IA` · `02_Evidencia_Pruebas_Automatizadas` |
| **04_Validacion** | Protocolo; informe con métricas de producto y de uso; decisión y backlog reajustado; evidencias (actas, encuestas, capturas, consentimientos) | `01_Protocolo_Prueba_Usuarios_Expertos` · `02_Informe_Validacion` · `03_Decision_y_Backlog_Reajustado` · `04_Evidencias_Sesiones` · `Evidencias/Informe_funcionamiento_por_rol` |
| **05_Documentacion_Tecnica** | Modelo y diccionario de datos; guía de instalación y despliegue (variables de entorno, contenedores); documentación de la API (Swagger); notas de mantenimiento | `01_Modelo_y_Diccionario_de_Datos` · `02_Guia_Instalacion_y_Despliegue` · `03_Documentacion_API` · `04_Notas_Mantenimiento` · `Manuales_de_Usuario/` (Investigador, Coordinador, Director, Administrador, Externo y Visitante) |
| **06_Gobernanza_Etica** | Auditoría de sesgos y seguridad; protección de datos; propiedad intelectual; sostenibilidad; métricas y limitaciones del RAG | `01_Informe_Gobernanza_Etica_IA` |
| **07_Negocio** | Business case; factibilidad económica y riesgos; hoja de ruta | `01_Business_Case` · `02_Factibilidad_Economica_y_Riesgos` · `03_Hoja_de_Ruta_Escalamiento` |
| **08_Cierre** | Presentación de la demo; video; portafolio; autoevaluación y coevaluación | `01_Presentacion_Demo.pptx` · `02_Guion_Video_Demostracion` · `03_Portafolio_Evidencias_y_Decisiones` · `04_Autoevaluacion_y_Coevaluacion` |
| `_versiones_anteriores` | Versión 1 de los documentos, conservada como historial | Project charter, arquitectura, playbook, bitácora, validación, gobernanza, business case y portafolio v1 |

# 2. Cifras de referencia del sistema

| Indicador | Valor |
|---|---|
| Pruebas automáticas en verde | 266 (123 unitarias, 106 de integración, 37 del frontend) |
| Escenarios de aceptación | 21, todos verificados |
| Procesos validados por rol | 44 de 44 |
| Base de datos | 70 tablas, 770 columnas, 202 índices, 2 migraciones |
| API | 86 rutas, 109 operaciones, 17 políticas de autorización |
| Análisis estático (SonarCloud) | 0 vulnerabilidades, 0 bugs |

# 3. Información que debe completar el equipo

Los documentos marcan con **[Por completar]** lo que el sistema no puede saber:

| Pendiente | Documentos |
|---|---|
| Hallazgo de PI I (texto oficial), nombres del equipo y del enlace del CI²DT², firmas | 01, 02 (Playbook), 06, 08 |
| Sesión con usuarios y expertos (etapa B): fecha, participantes, SUS, actas y consentimientos | 04 |
| Confirmación de la decisión por el CI²DT² | 04 · Decisión |
| Texto oficial de la política de tratamiento de datos | 06 |
| Acuerdo de propiedad intelectual con el CI²DT² | 06 |
| Esfuerzo del equipo en horas (valoración del desarrollo) y costos de infraestructura institucional | 07 |
| Enlace del video y autoevaluación y coevaluación | 08 |
