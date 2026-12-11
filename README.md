# Condomínio em Números

Site estático, sem dependências externas. Abra index.html no navegador para testar.

## GitHub Pages
1. No GitHub, clique em + > New repository. Nome sugerido: condominio-em-numeros. Escolha Public apenas se concordar que os dados financeiros agregados serão públicos.
2. Crie o repositório. Extraia o ZIP e envie os arquivos index.html, style.css, app.js, data.js e README.md para a raiz por Add file > Upload files. Não envie os PDFs originais.
3. Clique em Commit changes.
4. Em Settings > Pages, selecione Deploy from a branch, main, / (root) e Save.
5. Aguarde a publicação e abra o endereço exibido na própria página Settings > Pages.
6. Para atualizar, edite data.js e as opções do seletor em index.html; faça novo commit.

O site não possui autenticação. Não publique informações de acesso restrito. Dados derivados dos demonstrativos de agosto e setembro/2026. Alertas são triagem e não conclusões de auditoria.

## Versão 1.1
Valores negativos em vermelho, despesas destacadas nos indicadores e detalhamento expansível dos lançamentos de despesas (data, documento, descrição quando disponível e valor). Todos os lançamentos foram conciliados com as rubricas dos demonstrativos. Para atualizar a versão instalada, substitua os cinco arquivos na raiz do repositório e confirme o commit.

## Versão 1.2
Foto da entrada na página Visão geral, com layout responsivo. Envie os arquivos extraídos deste ZIP à raiz do repositório GitHub Pages.

## Versão 1.3
Foto proporcional e compacta no cabeçalho da Visão geral. URLs de CSS e JavaScript versionadas para evitar cache antigo.

## Versão 1.4
Menu reorganizado e aba Gráficos com seleção de variável, item e meses inicial/final. Zoom por botões ou roda do mouse, arraste, restauração e tabela de valores. A série usa automaticamente os meses disponíveis em data.js.

## Versão 1.5
Gráficos incorporados à página Comparativo, após as tabelas de receitas e despesas; removida a aba exclusiva.

## Versão 1.6 — regra permanente da Central de Alertas
- Não utilizar limites arbitrários de concentração, crescimento ou normalidade (por exemplo, 30% ou 20%). Só usar referências externas quando documentadas e aplicáveis.
- Destacar déficit, redução de saldo, diferenças na conciliação aritmética e crescimento das despesas totais. Mostrar todos os aumentos de rubricas comparáveis em quadro separado, sem juízo de valor.
- Não presumir zero para rubrica ausente. Calcular comparações pelo mês imediatamente anterior disponível, respeitando a ordem cronológica em data.js.
- Para comparação orçamentária, cadastrar budgetExpenses no mês SOMENTE se houver orçamento mensal aprovado, comparável e documentado. Não estimar nem inventar valores.
- Preservar a distinção entre fatos, limitações e conclusões de auditoria; não inferir irregularidade. Aplicar automaticamente os mesmos critérios aos novos meses.

## Versão 1.7
Removida a aba Obras e taxas, preservando as rubricas e os lançamentos em Receitas, Despesas e Comparativo.

## Versão 1.8
Prévia de compartilhamento configurada com metadados Open Graph e compartilhamento.jpg para https://parqueconquista.github.io/. Publicar todos os arquivos na raiz. Se o endereço mudar, atualizar og:url e og:image no index.html.
