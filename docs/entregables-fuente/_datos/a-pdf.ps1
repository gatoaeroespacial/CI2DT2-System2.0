# Convierte a PDF con Word (actualizando el índice) los .docx de una carpeta, para revisión visual.
# Uso: .\a-pdf.ps1 -Carpeta <carpeta con .docx> -Salida <carpeta de PDF> [-Filtro "*.docx"]
param([Parameter(Mandatory)] [string] $Carpeta, [Parameter(Mandatory)] [string] $Salida, [string] $Filtro = "*.docx")
New-Item -ItemType Directory -Force $Salida | Out-Null
$word = New-Object -ComObject Word.Application
$word.Visible = $false
try {
    foreach ($archivo in Get-ChildItem $Carpeta -Filter $Filtro -Recurse | Where-Object { $_.FullName -notmatch "_versiones_anteriores" }) {
        $doc = $word.Documents.Open($archivo.FullName, $false, $true)
        $doc.TablesOfContents | ForEach-Object { $_.Update() }
        [object] $pdf = [string](Join-Path $Salida ($archivo.BaseName + ".pdf"))
        [object] $formato = 17
        $doc.SaveAs([ref]$pdf, [ref]$formato)
        "{0}: {1} páginas" -f $archivo.Name, $doc.ComputeStatistics(2)
        $doc.Close([ref]0)
    }
} finally { $word.Quit() }
