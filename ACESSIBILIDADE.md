# Acessibilidade e UI/UX do Nautilus.math

A meta, como nos outros jogos da Code Fauna, é **avaliar a aderência à WCAG 2.2 nível AA, sem alegar conformidade antes de uma auditoria com pessoas**. Este arquivo registra o que foi conferido, o que foi corrigido e o que ainda falta. Ele não é uma declaração de conformidade.

## Auditoria automática de 13/12/2026

**Como foi feita:** axe-core 4 no Chromium (Playwright), com as regras WCAG 2.0, 2.1 e 2.2 A/AA e as boas práticas do axe, no mesmo molde da auditoria do Silk.web. Rodou em três tamanhos: computador (1280 × 900), celular emulado (iPhone 13) e tela de 320 px. Além do axe, o script confere a rolagem horizontal (reflow, 1.4.10) e os alvos de toque menores que 24 px (2.5.8). Ele está em `testes/acessibilidade.mjs` e roda no GitHub a cada envio.

**Telas auditadas (24 por tamanho):** início na primeira visita e com progresso, os dez mundos abertos, "Antes de começar", o teste "Já sei um pouco" (antes e depois de responder), as quatro telas da lição, uma etapa de cada tipo de laboratório (diagrama de Venn para classificar e para pintar, vetores, matriz para construir e em sequência, escolha e cálculo), revisão do dia, certificado, ajustes, início e missão com alto contraste e texto maior, ementa, duas páginas de aula e a página 404.

### O que foi encontrado e corrigido

| Problema | Critério | Correção |
|---|---|---|
| As grades de vetores e de matrizes eram imagens (`role="img"`) com alças focáveis dentro | 4.1.2 | Viraram grupos com nome. As figuras só de leitura continuam como imagem descrita. |
| As alças î e ĵ da matriz não tinham nome nem valor até a primeira mexida | 4.1.2 | Nome ("Ponta de î. Setas movem."), valor e texto de valor desde o início. |
| No celular, o link da marca ficava sem nome quando o texto some (jogo e ementa) | 2.4.4, 4.1.2 | `aria-label` no link. |
| O botão de idioma da ementa dizia "EN", mas o nome acessível era "Switch to English" | 2.5.3 | O nome passa a começar pelo texto visível: "EN · Switch to English". |
| Links do rodapé da ementa, da trilha das aulas e o ✕ da lição em 320 px com menos de 24 px | 2.5.8 | Altura mínima de 24 px, e o ✕ não encolhe. |
| Rolagem horizontal no celular: cartões dos mundos (320 px) e topo das aulas | 1.4.10 | A barra de progresso do mundo se ajusta à largura, e o topo das aulas quebra a linha. |
| Contraste do selo de nível (4,28:1) | 1.4.3 | Texto mais escuro (acima de 4,5:1). |

**Resultado depois das correções:** 0 problemas nas 24 telas, nos três tamanhos.

### Conferido à mão

- **Teclado:** tudo o que se arrasta também anda pelas setas (alças de vetor e matriz são `role="slider"`) ou se resolve digitando números. As fichas do diagrama de Venn têm botões de região. O primeiro Tab leva a "Pular para o conteúdo". Ao trocar de tela, o foco vai para o título.
- **Laboratório travado até o palpite:** usa `inert`, então nem o mouse nem o teclado mexem antes da previsão.
- **Movimento:** mascotes, bolhas, câmaras que pulsam e transições respeitam "reduzir movimento" do sistema e o ajuste "Animações". A ementa tem o botão de pausar.
- **Texto maior e alto contraste:** os ajustes do jogo funcionam nas telas novas (auditados acima).
- **Leitor de tela:** os resultados ("Isso!", "Quase", "Ainda não") são anunciados por regiões `aria-live`, e cada diagrama tem uma descrição em texto que muda quando você mexe.
- **Idiomas:** todos os textos novos existem em PT e EN, e o idioma vale para a Code Fauna inteira (chave `code-fauna-idioma`).

## Revisão de UI/UX (heurísticas de Nielsen e padrões da Code Fauna)

| Heurística ou regra | Como está no Nautilus.math |
|---|---|
| 1. Visibilidade do estado | Placar de dias seguidos e XP no topo, nível e barra de XP no início, barra de progresso e contador ("Etapa 2/5") na lição e na missão, câmaras da concha que acendem por mundo. |
| 2. Linguagem do mundo real | Cardumes viram conjuntos, correntes viram vetores e a concha muda de forma com matrizes. Os termos formais aparecem depois da intuição. |
| 3. Controle e liberdade | O ✕ volta ao mapa a qualquer momento e o progresso fica salvo na etapa. Os laboratórios têm "desfazer" e "recomeçar". Dá para pular a lição ("Já sei isso"). |
| 4. Consistência e padrões | Mesmo formato do Coral e do Silk: o jogo abre direto no endereço, cena viva com o mascote, "Começar a jornada", mundos com trilha, lição em tela focada com botão fixo embaixo, "< Code Fauna" no topo e links de privacidade e termos no rodapé. |
| 5. Prevenção de erros | Palpite antes de mexer, campos que aceitam vírgula, fração e raiz, e aviso quando o que foi digitado não é número. |
| 6. Reconhecer em vez de lembrar | Definições e exemplo resolvido logo antes da missão, pistas em três degraus, revisão espaçada com as perguntas já vistas. |
| 7. Flexibilidade | Teste "Já sei um pouco" para pular laboratórios, teclado ou mouse, texto maior. |
| 8. Estética e minimalismo | Uma ação principal por tela (botão dourado), paleta do GDD e mascotes em vetor. |
| 9. Ajudar a reconhecer e corrigir erros | Erros comuns diagnosticados ("você somou sem tirar a interseção") e a ordem invertida apontada nas matrizes. |
| 10. Ajuda | "Antes de começar" explica o ciclo da missão. A ementa e as aulas explicam o conteúdo fora do jogo. |
| Estados vazios e de erro | Revisão sem perguntas explica quando elas voltam. Falha ao carregar o conteúdo mostra uma mensagem. Missão bloqueada pelo endereço volta ao mapa com aviso. |

## Redesenho "o mar abstrato" (14/12/2026)
- O mapa virou a descida pela concha (câmaras, pérolas, sifão) e o placar virou instrumentos de latão. Todo desenho tem `aria-hidden`; o que ele diz está no texto ao lado (nível, XP, dias seguidos, perguntas de hoje, meta, missões e estado de cada uma). O profundímetro continua sendo uma barra de progresso para leitores de tela.
- O oceano de fundo (raios, neve marinha, náutilos distantes) é decorativo, fica parado com "Animações" desligado ou com "reduzir movimento", e some no alto contraste.
- A auditoria automática segue com 0 problemas nas 24 telas, no computador, no celular e em 320 px.

## Laboratórios dos mundos 02 e 05 a 10 e projeto final (22/12/2026)

- Tabela-verdade: tabela HTML com cabeçalhos de coluna; cada célula da fórmula é um botão que diz a linha inteira ("Linha 2: P verdadeiro, Q falso. P→Q: vazio") e anuncia o valor ao mudar.
- Grafo: os vértices alcançáveis viram botões (Tab, Enter ou espaço) e há uma lista de botões "→ B (peso 4)" ao lado; a rota e o custo ficam escritos em texto.
- Curva: o ponto é um controle deslizante (setas esquerda e direita) com campo numérico para x; valor, inclinação e taxa média aparecem em texto. A área de toque do ponto foi aumentada para passar de 24 px também em 320 px.
- Região viável: restrições listadas em texto, candidato movido por setas ou pelos campos, e a leitura diz se é viável e qual restrição fura.
- Bissecção: dois botões com o intervalo escrito; escolha errada é explicada numa mensagem de status; histórico em tabela.
- Projeto final: portas são botões com texto completo; o relatório usa rótulos e ajudas ligadas aos campos (aria-describedby) e avisa em status o que falta.
- testes/acessibilidade.mjs audita cada tipo novo de etapa e as quatro telas do projeto em computador, celular e 320 px: 0 problemas.

## O que ainda falta

1. **Leitor de tela de verdade:** NVDA, VoiceOver (macOS e iOS) e TalkBack, principalmente nos laboratórios arrastáveis e nas descrições que mudam ao vivo.
2. **Teste com pessoas**, incluindo quem usa só teclado, ampliação de tela ou leitor de tela, e revisão por professores de matemática.
3. **Celular real:** o teste foi feito com emulação. Faltam aparelhos de verdade, com zoom do navegador.
4. **Uso sem internet:** o Coral e o Silk funcionam offline (service worker). O Nautilus ainda não.

## Como rodar

```
python3 -m http.server 8000
npm i --no-save playwright axe-core
node testes/acessibilidade.mjs http://localhost:8000/
```

## Nível avançado: a parede dos amonites (25/12/2026)

- As fórmulas são MathML nativo, que o leitor de tela lê como conta. Quando uma fórmula faz parte do nome de um campo, de uma opção ou de um botão, o nome vai também por escrito.
- Todo campo tem rótulo, e o retorno de cada tentativa é anunciado. O campo errado recebe `aria-invalid` e o foco. A leitura do que foi digitado ("Li: …") fica ligada ao campo.
- Nada depende de arrastar: o escalonamento usa listas e botões, a prova se monta com botões de subir, descer e tirar, e as réguas aceitam as setas. Um exercício inteiro é resolvido só com o teclado nos testes.
- Cada figura tem uma descrição em texto e é desenhada no tamanho da tela, para os números dela não encolherem no celular. Na montagem da prova, um botão no fim leva de volta às linhas que sobraram. Os fósseis são decorativos; o estado de cada missão ("2 de 6 exercícios", "Abre quando você acender…") está escrito ao lado.
- Conta comprida quebra a linha no sinal de igual ou entre parcelas e, se ainda não couber com a fonte do aparelho, encolhe até caber. Não há rolagem lateral em 320 px.
- `testes/avancado.e2e.mjs` audita 205 telas em cada tamanho (computador, celular e 320 px): todas as páginas das 14 missões, com e sem resposta, dicas e consulta abertas, e quatro com alto contraste e texto maior. Resultado: 0 problemas. Falta, como no resto do jogo, o teste com pessoas que usam leitor de tela.
