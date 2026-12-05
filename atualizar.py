"""Baixa a série mensal de IPCA do SGS e valida a cobertura do recorte."""
import json
from datetime import datetime
from pathlib import Path
from urllib.request import urlopen

URL = ("https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados"
       "?formato=json&dataInicial=01/01/2020&dataFinal=31/12/2024")

def main():
    with urlopen(URL, timeout=30) as response:
        rows = json.load(response)
    series = {datetime.strptime(r["data"], "%d/%m/%Y").strftime("%Y-%m"):
              float(r["valor"]) for r in rows}
    months = [f"{y}-{m:02}" for y in range(2020, 2025) for m in range(1, 13)]
    if sorted(series) != months or len(rows) != len(months):
        raise ValueError("Recorte incompleto ou com duplicatas")
    path = Path(__file__).with_name("dados.js")
    data = [[m, series[m]] for m in months]
    tmp = path.with_suffix(".tmp")
    tmp.write_text("const serie = " + json.dumps(data, allow_nan=False) + ";\n", encoding="utf-8")
    tmp.replace(path)

if __name__ == "__main__":
    main()
