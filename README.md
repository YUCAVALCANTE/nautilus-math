# Nautilus.math

**Discover the patterns of nature.**
Jogo educacional gratuito e open source da [Code Fauna](https://yucavalcante.com/code-fauna/): matemática computacional, em português e inglês.

Página: **https://yucavalcante.com/nautilus-math/** (em construção: por enquanto, a ementa)

## O jogo

Um mundo abstrato que muda de forma à medida que relações matemáticas são descobertas. O Nautilus convida a prever, o Axiom exige definições e o Delta traz casos-limite e contraexemplos. Nautilus.math formaliza; o Sepia.lab investiga e o Coral.py implementa.

| Ato | Mundos |
| --- | --- |
| I · Relações | 01 Sets, 02 Logic |
| II · Transformações | 03 Vectors, 04 Matrices, 05 Spaces |
| III · Estruturas | 06 Geometry, 07 Graphs, 08 Change |
| IV · Otimização | 09 Optimize, 10 Approximate |

Cada missão segue cinco etapas: observar, prever, manipular, comparar com a definição e justificar com um caso novo. O MVP cobre 01 Sets, 03 Vectors e 04 Matrices (transformações em 2D).

A referência oficial é o GDD v1.0 e o documento mestre v2.0, no [hub da Code Fauna](https://github.com/YUCAVALCANTE/code-fauna/tree/main/docs).

## Estrutura

```
index.html                 a ementa (CSP sem scripts nem estilos inline; JSON-LD é só dado)
404.html                   página de erro do GitHub Pages
manifest.webmanifest       nome, cores e ícones para instalar no celular
css/nautilus.css           identidade visual (azul profundo, dourado, bruma, verde-mar, marfim)
js/arte.js                 arte generativa: concha, glifos dos 10 mundos, personagens, missões
js/nautilus.js             idioma PT/EN, animações pausáveis, controle da concha, revelação ao rolar
img/icone.svg              ícone (gerado por ferramentas/gerar_icone.py)
img/*.png                  favicon, ícones do app e imagem de compartilhamento (ferramentas/gerar_imagens.js)
fontes/                    Cormorant Garamond, Manrope e JetBrains Mono (SIL OFL, servidas localmente)
testes/e2e.js              testes no Chromium: idioma, acessibilidade, celular, movimento reduzido, 404
docs/github/               ruleset sugerido para proteger a main
```

Tudo é desenhado por código, sem imagens externas, sem cookies e sem rastreamento. As animações param sozinhas com "reduzir movimento" do sistema, e o botão de pausa no topo vale para qualquer pessoa.

## Rodar localmente

```
python3 -m http.server 8000                    # abra http://localhost:8000/
node testes/e2e.js http://localhost:8000/      # precisa do Playwright
python3 ferramentas/gerar_icone.py             # depois de mudar o ícone
node ferramentas/gerar_imagens.js http://localhost:8000/   # regenera PNGs e imagem de compartilhamento
```

## Licença

Código sob [AGPL-3.0](LICENSE). Conteúdo e arte original sob [CC BY-NC-SA 4.0](LICENSE-CONTEUDO): pode usar em aulas e projetos sem fins lucrativos, citando a fonte, mas não vender. Os nomes e logos da Code Fauna seguem a [política de marca](https://github.com/YUCAVALCANTE/code-fauna/blob/main/MARCA.md). As fontes seguem a SIL Open Font License (arquivos em `fontes/`).
