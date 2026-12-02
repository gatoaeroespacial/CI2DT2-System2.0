"""Resume archivos TRX de dotnet test: total por resultado y pruebas ejecutadas por clase.

Uso: python resumen_trx.py <carpeta con .trx>
"""
import collections
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

NS = {"t": "http://microsoft.com/schemas/VisualStudio/TeamTest/2010"}

for archivo in sorted(Path(sys.argv[1]).glob("*.trx")):
    raiz = ET.parse(archivo).getroot()
    clases = {u.get("id"): u.find("t:TestMethod", NS).get("className").split(".")[-1] for u in raiz.iter(f"{{{NS['t']}}}UnitTest")}
    por_clase, resultados = collections.Counter(), collections.Counter()
    for r in raiz.iter(f"{{{NS['t']}}}UnitTestResult"):
        por_clase[clases[r.get("testId")]] += 1
        resultados[r.get("outcome")] += 1
    tiempos = raiz.find("t:Times", NS)
    print(f"{archivo.name} | {dict(resultados)} | inicio {tiempos.get('start')} | fin {tiempos.get('finish')}")
    for clase, n in sorted(por_clase.items()):
        print(f"  {clase} | {n}")
