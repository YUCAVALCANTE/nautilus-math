# Nautilus.math

**Discover the patterns of nature.**
Jogo educacional gratuito e open source da [Code Fauna](https://yucavalcante.com/code-fauna/): matemática computacional, em português e inglês.

Jogar: **https://yucavalcante.com/nautilus-math/** · Ementa: **https://yucavalcante.com/nautilus-math/ementa/**

## O jogo

Um mundo abstrato que muda de forma à medida que relações matemáticas são descobertas. O Nautilus convida a prever, o Axiom exige definições e o Delta traz casos-limite e contraexemplos. Nautilus.math formaliza; o Sepia.lab investiga e o Coral.py implementa.

| Ato | Mundos |
| --- | --- |
| I · Relações | 01 Sets, 02 Logic |
| II · Transformações | 03 Vectors, 04 Matrices, 05 Spaces |
| III · Estruturas | 06 Geometry, 07 Graphs, 08 Change |
| IV · Otimização | 09 Optimize, 10 Approximate |

Cada missão segue cinco etapas: observar, prever, manipular, comparar com a definição e justificar com um caso novo. Os dez mundos estão jogáveis.

## O jogo

Dez laboratórios (um por mundo), vinte missões, cada uma com lição (ideia, exemplo resolvido passo a passo e uma pergunta para conferir), etapas e uma transferência sem cópia, e um projeto final:

| Laboratório | Missões |
| --- | --- |
| 1 · Conjuntos | Cardumes que se cruzam (união, interseção, inclusão e exclusão) · Regiões da concha (diferença, complemento, De Morgan) |
| 2 · Lógica | Tabelas-verdade (conectivos, implicação, contraexemplo, equivalência) · Ordem importa? (princípio multiplicativo, arranjos, combinações) |
| 3 · Vetores | Correntes (soma, norma, desigualdade triangular) · O mapa de similaridades (distância, produto escalar, cosseno, vetor nulo) |
| 4 · Matrizes | A concha se transforma (î e ĵ, espelho, cisalhamento, giro, determinante) · A ordem importa (composição, AB ≠ BA) |
| 5 · Espaços | Outras réguas (base, coordenadas, dimensão) · Régua ou táxi? (distância euclidiana × Manhattan, 3D, vizinho mais próximo) |
| 6 · Geometria | Cabos que se cruzam (produto vetorial, orientação, interseção, casos-limite) · Entre duas antenas (mediatriz, distância ponto-reta, colineares) |
| 7 · Grafos | A rota de menor custo (pesos, menos arestas ≠ menor custo) · O método de Axiom (Dijkstra, pesos negativos, recálculo) |
| 8 · Mudança | Valor e taxa (taxa média, tangente, derivada) · Descer o vale (mínimo, f′ = 0, descida do gradiente, passo grande demais) |
| 9 · Otimização | A região viável (restrições, viabilidade, objetivo, cantos) · O canto mais barato (minimizar, ≥ em ≤, restrições ativas) |
| 10 · Aproximação | Cortar ao meio (bissecção, tolerância, critério de parada) · Quanto erramos? (erro absoluto e relativo, ponto flutuante) |

Projeto final (GDD): escolher um problema de geometria (antenas, liga com Tern.net), grafos (rotas de pacotes, Tern.net) ou otimização (plano de coleta, Sepia.lab); passar por representação formal, cálculo, visualização com hipótese, caso-limite e limitações; e escrever um relatório que fica salvo e pode ser impresso.

As escolhas de didática vêm de pesquisa: falha produtiva (prever antes de ver), integração intrínseca (a matemática é a própria mecânica), manipulação direta com alternativa numérica, exemplos resolvidos com revelação gradual, pistas em três degraus e revisão espaçada. Os laboratórios aceitam qualquer solução válida e explicam o erro mais comum de cada conta.

Tem também: conta opcional da Code Fauna (Google, GitHub ou Microsoft) com progresso na nuvem, certificado com código e QR (sigla NMT, 12 horas) para quem conclui as vinte missões e o projeto final, conquistas, meta semanal, PT/EN, texto maior, alto contraste, animações desligáveis e uma página de aula por missão para busca (`aulas/`).

A referência oficial é o GDD v1.0 e o documento mestre v2.0, no [hub da Code Fauna](https://github.com/YUCAVALCANTE/code-fauna/tree/main/docs).

## Estrutura

```
index.html                 o jogo, que abre direto no endereço como no Coral e no Silk (módulos em js/jogo/, estilo em css/jogo.css)
ementa/index.html          a ementa (CSP sem scripts nem estilos inline)
conteudo/mundos.json       os dez mundos do GDD, cada um com o seu laboratório
conteudo/projeto.json      os três problemas do projeto final e as perguntas do relatório
404.html                   página de erro do GitHub Pages
manifest.webmanifest       nome, cores e ícones para instalar no celular
css/nautilus.css           identidade visual (azul profundo, dourado, bruma, verde-mar, marfim)
js/arte.js                 arte generativa: concha, glifos dos 10 mundos, personagens, missões
js/nautilus.js             idioma PT/EN, animações pausáveis, controle da concha, revelação ao rolar
jogar/index.html           redireciona os links antigos para o jogo
js/jogo/logica.js          regras puras: conjuntos, lógica, contagem, vetores, matrizes, geometria, grafos, derivadas, otimização, bissecção
js/jogo/interativos.js     laboratórios: diagrama de Venn, grade de vetores (e pontos/segmentos), concha com matrizes e cartas
js/jogo/oficinas.js        laboratórios: tabela-verdade, grafo com pesos, curva com tangente, região viável, bissecção
js/jogo/projeto.js         projeto final: escolha do problema, etapas no motor das missões e relatório
js/jogo/motor.js           lição e fluxo da missão (palpite, manipulação, conferência, pistas, transferência)
js/jogo/                   também: mapa (app), progresso (estado), revisão, conquistas, conta, certificado, métricas
conteudo/                  laboratórios e missões em JSON, PT e EN
aulas/                     páginas de SEO geradas por ferramentas/gerar-paginas.mjs (não editar à mão)
supabase/esquema.sql       tabela progresso_math, apagar a conta e a linha do certificado
img/icone.svg              ícone (gerado por ferramentas/gerar_icone.py)
img/*.png                  favicon, ícones do app e imagem de compartilhamento (ferramentas/gerar_imagens.js)
fontes/                    Cormorant Garamond, Manrope e JetBrains Mono (SIL OFL, servidas localmente)
testes/e2e.js              testes da ementa no Chromium: idioma, acessibilidade, celular, movimento reduzido, 404
testes/jogo.e2e.cjs        joga as 20 missões e os 3 projetos finais de ponta a ponta, mais revisão, certificado, teclado, celular e axe
testes/*.test.mjs          regras de matemática e conferência do conteúdo (node --test)
docs/github/               ruleset sugerido para proteger a main
```

Tudo é desenhado por código, sem imagens externas e sem cookies. O jogo envia métricas anônimas (em que etapa as pessoas param, nunca o que digitam), que se desligam nos Ajustes e nunca saem com "Não rastrear" ligado. As animações param sozinhas com "reduzir movimento" do sistema, e o botão de pausa no topo vale para qualquer pessoa.

## Rodar localmente

```
python3 -m http.server 8000                    # abra http://localhost:8000/
node testes/e2e.js http://localhost:8000/      # precisa do Playwright
node testes/jogo.e2e.cjs http://localhost:8000/ # precisa do Playwright e do axe-core
node --test testes/logica.test.mjs testes/conteudo.test.mjs
node ferramentas/gerar-paginas.mjs             # depois de mudar uma missão
python3 ferramentas/gerar_icone.py             # depois de mudar o ícone
node ferramentas/gerar_imagens.js http://localhost:8000/   # regenera PNGs e imagem de compartilhamento
```

## Licença

Código sob [AGPL-3.0](LICENSE). Conteúdo e arte original sob [CC BY-NC-SA 4.0](LICENSE-CONTEUDO): pode usar em aulas e projetos sem fins lucrativos, citando a fonte, mas não vender. Os nomes e logos da Code Fauna seguem a [política de marca](https://github.com/YUCAVALCANTE/code-fauna/blob/main/MARCA.md). As fontes seguem a SIL Open Font License (arquivos em `fontes/`).
