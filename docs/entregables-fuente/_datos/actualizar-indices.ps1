# Llena la tabla de contenido (con números de página) de los .docx generados y los guarda.
# docx-js inserta el índice como un campo vacío; sin este paso Google Drive, Word en línea y las vistas
# previas lo muestran en blanco. Requiere Microsoft Word instalado.
# Uso: .\actualizar-indices.ps1 [-Carpeta "..\..\Entregables proyecto"]
param([string] $Carpeta = (Join-Path $PSScriptRoot "..\..\Entregables proyecto"))
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
    $archivos = Get-ChildItem $Carpeta -Filter "*.docx" -Recurse |
        Where-Object { $_.FullName -notmatch "_versiones_anteriores|\\Evidencias\\" -and $_.Name -notlike "~$*" }
    foreach ($archivo in $archivos) {
        $doc = $word.Documents.Open($archivo.FullName, $false, $false)
        $total = $doc.TablesOfContents.Count
        if ($total -gt 0) {
            # Dos pasadas: la primera ubica las páginas; la segunda corrige si el índice desplazó el texto.
            $doc.Repaginate()
            foreach ($indice in $doc.TablesOfContents) { $indice.Update() }
            $doc.Repaginate()
            foreach ($indice in $doc.TablesOfContents) { $indice.UpdatePageNumbers() }
            $doc.Save()
        }
        "{0}: {1} índice(s)" -f $archivo.Name, $total
        $doc.Close([ref]0)
    }
} finally {
    $word.Quit()
}
