# Atlas IPCA
Quanto custaria em dezembro uma cesta de R$ 100 comprada no início do ano, se seu preço acompanhasse o IPCA? O painel explora essa pergunta com 60 observações mensais de janeiro de 2020 a dezembro de 2024.

Abra `index.html` no navegador. Escolha o ano para ver o acumulado, as taxas mensais e baixar o recorte em CSV. A escala das barras é a mesma em todos os anos. Meses de deflação aparecem à esquerda da linha de zero.

## Reprodução
Os dados acompanham o projeto e permitem consulta offline. Para baixar novamente o mesmo recorte do Banco Central, execute `python atualizar.py`. O importador verifica a presença de todos os meses antes de substituir a série local.

O fator anual é o produto de (1 + taxa mensal / 100) para os doze meses. Em 2024, o resultado arredondado foi 4,83%. A cesta representa uma simulação pelo índice agregado.

[Fonte dos dados · SGS 433, IPCA mensal](https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados?formato=json&dataInicial=01/01/2020&dataFinal=31/12/2024)

## Créditos

Projeto de [Rockstar](https://github.com/Leodoro1533).
